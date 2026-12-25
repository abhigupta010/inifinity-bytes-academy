import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const email = "admin@infinitybytesacademy.com";

  const existingAdmin = await prisma.user.findUnique({
    where: { email },
  });

  if (existingAdmin) {
    console.log("Admin account already exists.");
    return;
  }

  const hashedPassword = await bcrypt.hash(
    "ChangeThis@123",
    12
  );

  const admin = await prisma.user.create({
    data: {
      firstName: "Academy",
      lastName: "Admin",
      email,
      password: hashedPassword,
      role: "ADMIN",
      emailVerified: true,
      approvalStatus: "APPROVED",
      isActive: true,
    },
  });

  console.log("Admin account created:", admin.email);
}

main()
  .catch((error) => {
    console.error("Admin seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });