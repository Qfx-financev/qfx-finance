import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding QFX administrative account...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@qfx-finance.com';
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 16) {
    throw new Error('Set a unique ADMIN_PASSWORD of at least 16 characters before running the seed.');
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      firstName: 'Platform',
      lastName: 'Administrator',
      role: Role.SUPER_ADMIN,
      kycStatus: 'APPROVED',
    },
  });

  // Do not seed example wallet addresses or return-bearing investment plans.
  // Production wallet destinations and product configurations must be entered
  // and verified by authorised administrators after operational review.
  console.log('Administrative account seed completed for:', adminEmail);
}

main()
  .catch((error) => {
    console.error('QFX seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
