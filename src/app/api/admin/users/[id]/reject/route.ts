import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const rejectSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const validation = rejectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid rejection reason",
        },
        { status: 400 }
      );
    }

    const result = await prisma.user.updateMany({
      where: {
        id,
        role: { in: ["STUDENT", "TEACHER"] },
        emailVerified: true,
        approvalStatus: "PENDING",
      },
      data: {
        approvalStatus: "REJECTED",
        rejectionReason: validation.data.reason,
        reviewedAt: new Date(),
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found or registration is no longer pending",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Registration rejected successfully",
    });
  } catch (error) {
    console.error("Reject user error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to reject registration" },
      { status: 500 }
    );
  }
}