import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, KycStatus, TransactionStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}


  private requireText(value: unknown, field: string): string {
    if (typeof value !== 'string' || !value.trim()) {
      throw new BadRequestException(field + ' is required');
    }
    return value.trim();
  }

  private requirePositiveNumber(value: unknown, field: string): number {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) {
      throw new BadRequestException(field + ' must be a positive number');
    }
    return number;
  }

  private requireWholePositiveNumber(value: unknown, field: string): number {
    const number = this.requirePositiveNumber(value, field);
    if (!Number.isInteger(number)) throw new BadRequestException(field + ' must be a whole number');
    return number;
  }

  async getInvestmentPlans() {
    return this.prisma.investmentProductPlan.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async createInvestmentPlan(body: any) {
    const termMonths = this.requirePositiveNumber(body.termMonths, 'termMonths');
    if (!Number.isInteger(termMonths)) throw new BadRequestException('termMonths must be a whole number');
    const minimumAmount = this.requirePositiveNumber(body.minimumAmount, 'minimumAmount');
    const maximumAmount = body.maximumAmount == null || body.maximumAmount === ''
      ? null : this.requirePositiveNumber(body.maximumAmount, 'maximumAmount');
    if (maximumAmount !== null && maximumAmount < minimumAmount) {
      throw new BadRequestException('maximumAmount cannot be lower than minimumAmount');
    }
    return this.prisma.investmentProductPlan.create({
      data: {
        name: this.requireText(body.name, 'name'),
        description: typeof body.description === 'string' ? body.description : null,
        currency: 'USD',
        minimumAmount,
        maximumAmount,
        termMonths,
        riskDisclosure: typeof body.riskDisclosure === 'string' ? body.riskDisclosure : null,
        feeDisclosure: typeof body.feeDisclosure === 'string' ? body.feeDisclosure : null,
        status: 'DRAFT',
        isCustomerPurchaseEnabled: false,
      },
    });
  }

  async updateInvestmentPlan(id: string, body: any) {
    const data: any = {};
    if (body.name !== undefined) data.name = this.requireText(body.name, 'name');
    if (body.description !== undefined) data.description = body.description;
    if (body.minimumAmount !== undefined) data.minimumAmount = this.requirePositiveNumber(body.minimumAmount, 'minimumAmount');
    if (body.maximumAmount !== undefined) data.maximumAmount = body.maximumAmount === null || body.maximumAmount === ''
      ? null : this.requirePositiveNumber(body.maximumAmount, 'maximumAmount');
    if (body.termMonths !== undefined) {
      const term = this.requirePositiveNumber(body.termMonths, 'termMonths');
      if (!Number.isInteger(term)) throw new BadRequestException('termMonths must be a whole number');
      data.termMonths = term;
    }
    if (body.riskDisclosure !== undefined) data.riskDisclosure = body.riskDisclosure;
    if (body.feeDisclosure !== undefined) data.feeDisclosure = body.feeDisclosure;
    const existing = await this.prisma.investmentProductPlan.findUnique({ where: { id }, select: { minimumAmount: true, maximumAmount: true } });
    if (!existing) throw new NotFoundException('Investment plan not found');
    const effectiveMinimum = data.minimumAmount ?? Number(existing.minimumAmount);
    const effectiveMaximum = Object.prototype.hasOwnProperty.call(data, 'maximumAmount')
      ? data.maximumAmount : (existing.maximumAmount === null ? null : Number(existing.maximumAmount));
    if (effectiveMaximum !== null && effectiveMaximum < effectiveMinimum) {
      throw new BadRequestException('maximumAmount cannot be lower than minimumAmount');
    }
    if (body.status !== undefined && !['DRAFT', 'UNDER_REVIEW', 'DISABLED'].includes(body.status)) {
      throw new BadRequestException('Unsupported investment plan status');
    }
    if (body.status !== undefined) data.status = body.status;
    // Never accept client/admin payloads that enable customer purchases here.
    data.isCustomerPurchaseEnabled = false;
    return this.prisma.investmentProductPlan.update({ where: { id }, data });
  }

  async getMiningPlans() {
    return this.prisma.miningPlan.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async createMiningPlan(body: any) {
    const minimumAmount = this.requirePositiveNumber(body.minimumAmount, 'minimumAmount');
    const maximumAmount = body.maximumAmount == null || body.maximumAmount === ''
      ? null : this.requirePositiveNumber(body.maximumAmount, 'maximumAmount');
    if (maximumAmount !== null && maximumAmount < minimumAmount) {
      throw new BadRequestException('maximumAmount cannot be lower than minimumAmount');
    }
    return this.prisma.miningPlan.create({
      data: {
        name: this.requireText(body.name, 'name'),
        description: typeof body.description === 'string' ? body.description : null,
        currency: 'USD',
        minimumAmount,
        maximumAmount,
        hashrate: body.hashrate == null || body.hashrate === '' ? null : this.requirePositiveNumber(body.hashrate, 'hashrate'),
        hashrateUnit: typeof body.hashrateUnit === 'string' ? body.hashrateUnit : null,
        contractDurationDays: body.contractDurationDays == null || body.contractDurationDays === '' ? null : this.requireWholePositiveNumber(body.contractDurationDays, 'contractDurationDays'),
        feeDisclosure: typeof body.feeDisclosure === 'string' ? body.feeDisclosure : null,
        riskDisclosure: typeof body.riskDisclosure === 'string' ? body.riskDisclosure : null,
        status: 'DRAFT',
        isCustomerPurchaseEnabled: false,
      },
    });
  }

  async updateMiningPlan(id: string, body: any) {
    const data: any = {};
    if (body.name !== undefined) data.name = this.requireText(body.name, 'name');
    if (body.description !== undefined) data.description = body.description;
    if (body.minimumAmount !== undefined) data.minimumAmount = this.requirePositiveNumber(body.minimumAmount, 'minimumAmount');
    if (body.maximumAmount !== undefined) data.maximumAmount = body.maximumAmount === null || body.maximumAmount === ''
      ? null : this.requirePositiveNumber(body.maximumAmount, 'maximumAmount');
    if (body.feeDisclosure !== undefined) data.feeDisclosure = body.feeDisclosure;
    if (body.riskDisclosure !== undefined) data.riskDisclosure = body.riskDisclosure;
    if (body.hashrate !== undefined) data.hashrate = body.hashrate === null || body.hashrate === '' ? null : this.requirePositiveNumber(body.hashrate, 'hashrate');
    if (body.hashrateUnit !== undefined) data.hashrateUnit = body.hashrateUnit;
    if (body.contractDurationDays !== undefined) {
      data.contractDurationDays = this.requireWholePositiveNumber(body.contractDurationDays, 'contractDurationDays');
    }
    const existing = await this.prisma.miningPlan.findUnique({ where: { id }, select: { minimumAmount: true, maximumAmount: true } });
    if (!existing) throw new NotFoundException('Mining plan not found');
    const effectiveMinimum = data.minimumAmount ?? Number(existing.minimumAmount);
    const effectiveMaximum = Object.prototype.hasOwnProperty.call(data, 'maximumAmount')
      ? data.maximumAmount : (existing.maximumAmount === null ? null : Number(existing.maximumAmount));
    if (effectiveMaximum !== null && effectiveMaximum < effectiveMinimum) {
      throw new BadRequestException('maximumAmount cannot be lower than minimumAmount');
    }
    if (body.status !== undefined && !['DRAFT', 'DISABLED', 'ARCHIVED'].includes(body.status)) {
      throw new BadRequestException('Mining plans cannot be activated through this endpoint');
    }
    if (body.status !== undefined) data.status = body.status;
    data.isCustomerPurchaseEnabled = false;
    return this.prisma.miningPlan.update({ where: { id }, data });
  }

  async getMiningProviders() {
    return this.prisma.miningProvider.findMany({ include: { _count: { select: { devices: true } } }, orderBy: { createdAt: 'desc' } });
  }

  async createMiningProvider(body: any) {
    return this.prisma.miningProvider.create({
      data: {
        name: this.requireText(body.name, 'name'),
        website: typeof body.website === 'string' ? body.website : null,
        country: typeof body.country === 'string' ? body.country : null,
        contactName: typeof body.contactName === 'string' ? body.contactName : null,
        contactEmail: typeof body.contactEmail === 'string' ? body.contactEmail : null,
        status: 'UNVERIFIED',
      },
    });
  }

  async updateMiningProvider(id: string, body: any) {
    const data: any = {};
    if (body.name !== undefined) data.name = this.requireText(body.name, 'name');
    for (const key of ['website', 'country', 'contactName', 'contactEmail', 'verificationNotes'] as const) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.status !== undefined && !['UNVERIFIED', 'UNDER_REVIEW', 'SUSPENDED'].includes(body.status)) {
      throw new BadRequestException('Provider verification must be completed through a separately evidenced review');
    }
    if (body.status !== undefined) data.status = body.status;
    data.verifiedAt = null;
    data.verifiedBy = null;
    return this.prisma.miningProvider.update({ where: { id }, data });
  }

  async getMiningDevices() {
    return this.prisma.miningDevice.findMany({ include: { provider: { select: { id: true, name: true, status: true } } }, orderBy: { createdAt: 'desc' } });
  }

  async createMiningDevice(body: any) {
    return this.prisma.miningDevice.create({
      data: {
        label: this.requireText(body.label, 'label'),
        location: this.requireText(body.location, 'location'),
        providerId: typeof body.providerId === 'string' && body.providerId ? body.providerId : null,
        manufacturer: typeof body.manufacturer === 'string' ? body.manufacturer : null,
        model: typeof body.model === 'string' ? body.model : null,
        serialNumber: typeof body.serialNumber === 'string' && body.serialNumber ? body.serialNumber : null,
        algorithm: typeof body.algorithm === 'string' && body.algorithm ? body.algorithm : 'SHA-256',
        hashrate: body.hashrate == null || body.hashrate === '' ? null : this.requirePositiveNumber(body.hashrate, 'hashrate'),
        hashrateUnit: typeof body.hashrateUnit === 'string' ? body.hashrateUnit : null,
        powerWatts: body.powerWatts == null || body.powerWatts === '' ? null : Math.floor(this.requirePositiveNumber(body.powerWatts, 'powerWatts')),
        evidenceUrl: typeof body.evidenceUrl === 'string' ? body.evidenceUrl : null,
        status: 'PLANNED',
      },
    });
  }

  async updateMiningDevice(id: string, body: any) {
    const data: any = {};
    for (const key of ['label', 'location'] as const) {
      if (body[key] !== undefined) data[key] = this.requireText(body[key], key);
    }
    for (const key of ['manufacturer', 'model', 'serialNumber', 'algorithm', 'evidenceUrl', 'hashrateUnit'] as const) {
      if (body[key] !== undefined) data[key] = body[key] === '' ? null : body[key];
    }
    if (body.providerId !== undefined) data.providerId = body.providerId || null;
    if (body.hashrate !== undefined) data.hashrate = body.hashrate === null || body.hashrate === '' ? null : this.requirePositiveNumber(body.hashrate, 'hashrate');
    if (body.powerWatts !== undefined) data.powerWatts = body.powerWatts === null || body.powerWatts === '' ? null : Math.floor(this.requirePositiveNumber(body.powerWatts, 'powerWatts'));
    if (body.status !== undefined && !['PLANNED', 'ORDERED', 'MAINTENANCE', 'RETIRED'].includes(body.status)) {
      throw new BadRequestException('Device deployment requires a separate verified evidence workflow');
    }
    if (body.status !== undefined) data.status = body.status;
    data.verifiedAt = null;
    return this.prisma.miningDevice.update({ where: { id }, data });
  }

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
