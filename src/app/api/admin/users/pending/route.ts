import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    // Verify admin authorization
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access",
        },
        { status: 403 }
      );
    }

    // Fetch pending registrations
    const users = await prisma.user.findMany({
      where: {
        approvalStatus: "PENDING",
        emailVerified: true,
        role: {
          in: ["STUDENT", "TEACHER"],
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        approvalStatus: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      total: users.length,
      users,
    });
  } catch (error) {
    console.error("Pending registrations error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch pending registrations",
      },
      { status: 500 }
    );
  }
}