// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      displayName: 'Alice',
      passwordHash: 'hash',
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      displayName: 'Bob',
      passwordHash: 'hash',
    },
  });

  const acme = await prisma.tenant.create({ data: { name: 'Acme Co' } });

  await prisma.membership.createMany({
    data: [
      { userId: alice.id, tenantId: acme.id, role: 'OWNER' }, // ← 문자열 리터럴
      { userId: bob.id,   tenantId: acme.id, role: 'STAFF'  }, // ← 문자열 리터럴
    ],
  });

  const room = await prisma.resource.create({
    data: { tenantId: acme.id, name: 'Room A', timezone: 'Asia/Seoul' },
  });

  await prisma.booking.create({
    data: {
      tenantId: acme.id,
      resourceId: room.id,
      userId: alice.id,
      title: 'Kickoff',
      startsAt: new Date(Date.now() + 3600_000),
      endsAt:   new Date(Date.now() + 7200_000),
      status: 'CONFIRMED', // ← 문자열 리터럴
    },
  });

  console.log('Seeded:', { acme: acme.id, alice: alice.id, bob: bob.id, room: room.id });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
