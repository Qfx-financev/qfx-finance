import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { InvestmentPlan, TransactionType, TransactionStatus } from '@prisma/client';

@Injectable()
export class InvestmentsService {
  private readonly logger = new Logger(InvestmentsService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  async activate(userId: string, plan: InvestmentPlan, amount: number) {
    if (this.config.get<string>('INVESTMENT_PRODUCTS_ENABLED') !== 'true') {
      throw new BadRequestException('Investment subscriptions are not currently available');
    }

    const config = await this.prisma.investmentPlanConfig.findUnique({ where: { plan } });
    if (!config) throw new BadRequestException('Invalid plan');
    if (!config.isActive) throw new BadRequestException('Plan not available');
    if (amount < Number(config.minAmount)) {
      throw new BadRequestException(`Minimum investment is $${config.minAmount}`);
    }
    if (config.maxAmount && amount > Number(config.maxAmount)) {
      throw new BadRequestException(`Maximum investment is $${config.maxAmount}`);
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || Number(user.balance) < amount) throw new BadRequestException('Insufficient balance');

    const investment = await this.prisma.$transaction(async (p) => {
      const debit = await p.user.updateMany({
        where: { id: userId, balance: { gte: amount } },
        data: { balance: { decrement: amount } },
      });
      if (debit.count !== 1) throw new BadRequestException('Insufficient balance');

      await p.transaction.create({
        data: {
          userId, type: TransactionType.INVESTMENT,
          status: TransactionStatus.COMPLETED,
          amount, description: `${plan} Plan Activation`,
        },
      });
      return p.investment.create({
        data: {
          userId, plan, amount,
          dailyReturn: config.dailyReturn,
          endDate: new Date(Date.now() + config.durationDays * 86400000),
        },
      });
    });

    return investment;
  }

  async getMyInvestments(userId: string) {
    return this.prisma.investment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPlans() {
    if (this.config.get<string>('INVESTMENT_PRODUCTS_ENABLED') !== 'true') return [];
    return this.prisma.investmentPlanConfig.findMany({ where: { isActive: true } });
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async distributeROI() {
    // Legacy daily ROI is disabled by default. Re-enable only after a documented
    // review of existing customer contracts, accrued obligations and legal basis.
    if (this.config.get<string>('LEGACY_DAILY_ROI_ENABLED') !== 'true') {
      this.logger.warn('Legacy daily ROI job is disabled; no automatic credits were posted.');
      return;
    }

    this.logger.warn('Legacy daily ROI distribution explicitly enabled.');
    const activeInvestments = await this.prisma.investment.findMany({
      where: { isActive: true },
      include: { user: true },
    });

    let distributed = 0;
    for (const inv of activeInvestments) {
      const profit = Number(inv.amount) * Number(inv.dailyReturn);
      if (!Number.isFinite(profit) || profit <= 0) {
        this.logger.error(`Skipped invalid legacy return for investment ${inv.id}`);
        continue;
      }

      await this.prisma.$transaction(async (p) => {
        await p.user.update({
          where: { id: inv.userId },
          data: { balance: { increment: profit } },
        });
        await p.investment.update({
          where: { id: inv.id },
          data: { totalEarned: { increment: profit } },
        });
        await p.transaction.create({
          data: {
            userId: inv.userId,
            type: TransactionType.PROFIT_DISTRIBUTION,
            status: TransactionStatus.COMPLETED,
            amount: profit,
            description: `Legacy distribution - ${inv.plan} Plan`,
            metadata: { investmentId: inv.id, legacyRate: Number(inv.dailyReturn) },
          },
        });
      });

      if (inv.endDate && new Date() >= inv.endDate) {
        await this.prisma.investment.update({
          where: { id: inv.id },
          data: { isActive: false },
        });
      }
      distributed++;
    }

    this.logger.log(`Legacy distribution completed for ${distributed} investments`);
  }
}
