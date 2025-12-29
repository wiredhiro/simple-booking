import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create demo user
  const hashedPassword = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "デモユーザー",
      password: hashedPassword,
      role: "OWNER",
    },
  });

  // Create demo business
  const business = await prisma.business.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      name: "ヘアサロン デモ",
      slug: "demo",
      description: "デモ用のサロンです",
      address: "東京都渋谷区〇〇1-2-3",
      phone: "03-1234-5678",
      ownerId: user.id,
    },
  });

  // Create staff
  const staff1 = await prisma.staff.upsert({
    where: { id: "staff-1" },
    update: {},
    create: {
      id: "staff-1",
      name: "山田 太郎",
      email: "yamada@example.com",
      phone: "090-1234-5678",
      businessId: business.id,
      isActive: true,
    },
  });

  const staff2 = await prisma.staff.upsert({
    where: { id: "staff-2" },
    update: {},
    create: {
      id: "staff-2",
      name: "佐藤 花子",
      email: "sato@example.com",
      phone: "090-8765-4321",
      businessId: business.id,
      isActive: true,
    },
  });

  // Create schedules for staff
  const days = [1, 2, 3, 4, 5, 6]; // Monday to Saturday
  for (const staffMember of [staff1, staff2]) {
    for (const day of days) {
      await prisma.schedule.upsert({
        where: {
          staffId_dayOfWeek: {
            staffId: staffMember.id,
            dayOfWeek: day,
          },
        },
        update: {},
        create: {
          staffId: staffMember.id,
          dayOfWeek: day,
          startTime: "10:00",
          endTime: "19:00",
          isActive: true,
        },
      });
    }
  }

  // Create services
  await prisma.service.upsert({
    where: { id: "service-1" },
    update: {},
    create: {
      id: "service-1",
      name: "カット",
      description: "シャンプー・ブロー込み",
      duration: 60,
      price: 4500,
      businessId: business.id,
      isActive: true,
    },
  });

  await prisma.service.upsert({
    where: { id: "service-2" },
    update: {},
    create: {
      id: "service-2",
      name: "カラー",
      description: "カラー + トリートメント",
      duration: 90,
      price: 8000,
      businessId: business.id,
      isActive: true,
    },
  });

  await prisma.service.upsert({
    where: { id: "service-3" },
    update: {},
    create: {
      id: "service-3",
      name: "カット + カラー",
      description: "カット・カラー・トリートメントのフルセット",
      duration: 120,
      price: 11000,
      businessId: business.id,
      isActive: true,
    },
  });

  await prisma.service.upsert({
    where: { id: "service-4" },
    update: {},
    create: {
      id: "service-4",
      name: "パーマ",
      description: "デジタルパーマ含む",
      duration: 120,
      price: 9000,
      businessId: business.id,
      isActive: true,
    },
  });

  console.log("Seed data created successfully!");
  console.log("Demo login: demo@example.com / password123");
  console.log("Booking page: /book/demo");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
