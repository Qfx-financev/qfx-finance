import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, KycStatus, TransactionStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getUsers(query: { page?: number; limit?: number; search?: string }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: 'insensitive' } },
        { firstName: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where, skip, take: limit,
        select: { id: true, email: true, firstName: true, lastName: true, role: true, kycStatus: true, balance: true, isActive: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { data, meta: { total, page, limit } };
  }

  async updateUserRole(userId: string, role: Role) {
    return this.prisma.user.update({ where: { id: userId }, data: { role } });
  }

  async updateKyc(userId: string, status: KycStatus, reviewNote?: string) {
    return this.prisma.user.update({ where: { id: userId }, data: { kycStatus: status } });
  }

  async getAllTransactions(query: { page?: number; limit?: number }) {
    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({
        skip, take: limit, orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, firstName: true } } },
      }),
      this.prisma.transaction.count(),
    ]);
    return { data, meta: { total, page, limit } };
  }

  /**
   * Admin records an independent payment check and confirms a pending deposit.
   * The transaction reference/hash and verification note are retained as evidence.
   * The conditional status transition and balance credit share one DB transaction,
   * so retries/concurrent admins cannot credit the same deposit twice.
   */
  async approveTransaction(txId: string, adminId: string, evidence: { transactionHash?: string; verificationNote?: string }) {
    const transactionHash = evidence.transactionHash?.trim();
    const verificationNote = evidence.verificationNote?.trim();
    if (!transactionHash || !verificationNote) {
      throw new BadRequestException('A transaction hash/reference and verification note are required');
    }

    return this.prisma.$transaction(async (p) => {
      const tx = await p.transaction.findUnique({ where: { id: txId } });
      if (!tx) throw new NotFoundException('Transaction not found');
      if (tx.status !== TransactionStatus.PENDING) {
        throw new ConflictException('Only pending transactions can be confirmed');
      }

      const duplicateReference = await p.transaction.findFirst({
        where: {
          id: { not: txId },
          metadata: {
            path: ['adminVerification', 'transactionHash'],
            equals: transactionHash,
          },
        },
        select: { id: true },
      });
      if (duplicateReference) {
        throw new ConflictException('This transaction hash/reference has already been used');
      }

      const metadata = (tx.metadata && typeof tx.metadata === 'object' && !Array.isArray(tx.metadata))
        ? tx.metadata as Record<string, any>
        : {};

      const changed = await p.transaction.updateMany({
        where: { id: txId, status: TransactionStatus.PENDING },
        data: {
          status: TransactionStatus.COMPLETED,
          approvedBy: adminId,
          metadata: {
            ...metadata,
            adminVerification: {
              transactionHash,
              verificationNote,
              verifiedBy: adminId,
              verifiedAt: new Date().toISOString(),
              method: 'ADMIN_INDEPENDENT_REVIEW',
            },
          },
        },
      });
      if (changed.count !== 1) {
        throw new ConflictException('Transaction was already processed by another administrator');
      }

      if (tx.type === 'DEPOSIT') {
        await p.user.update({
          where: { id: tx.userId },
          data: { balance: { increment: tx.amount } },
        });
      } else if (tx.type === 'WITHDRAWAL') {
        const user = await p.user.findUnique({ where: { id: tx.userId } });
        if (!user || user.balance.lessThan(tx.amount)) {
          throw new BadRequestException('Customer balance is insufficient to approve this withdrawal');
        }
        await p.user.update({
          where: { id: tx.userId },
          data: { balance: { decrement: tx.amount } },
        });
      }

      return p.transaction.findUnique({ where: { id: txId } });
    });
  }

  async getPlatformStats() {
    const [totalUsers, activeInvestments, pendingKyc, transactions] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.investment.count({ where: { isActive: true } }),
      this.prisma.user.count({ where: { kycStatus: 'PENDING' } }),
      this.prisma.transaction.aggregate({ _sum: { amount: true }, where: { status: 'COMPLETED' } }),
    ]);

    const aum = await this.prisma.investment.aggregate({
      _sum: { amount: true },
      where: { isActive: true },
    });

    return {
      totalUsers,
      activeInvestments,
      pendingKyc,
      totalVolume: transactions._sum.amount || 0,
      aum: aum._sum.amount || 0,
    };
  }

  async getPendingKycDocuments() {
    return this.prisma.kycDocument.findMany({
      where: { status: 'PENDING' },
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    return this.prisma.user.update({ where: { id: userId }, data: { isActive } });
  }
}
