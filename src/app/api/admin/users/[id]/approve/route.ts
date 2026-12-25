import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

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

    const result = await prisma.$transaction(async (tx) => {
      // Approve only verified users with pending registrations.
      const approval = await tx.user.updateMany({
        where: {
          id,
          role: { in: ["STUDENT", "TEACHER"] },
          emailVerified: true,
          approvalStatus: "PENDING",
        },
        data: {
          approvalStatus: "APPROVED",
          rejectionReason: null,
          reviewedAt: new Date(),
        },
      });

      if (approval.count === 0) {
        return null;
      }

      // Generate Student ID only for Student accounts.
      const user = await tx.user.findUnique({
        where: { id },
        select: {
          id: true,
          role: true,
          studentId: true,
        },
      });

      if (!user) {
        throw new Error("Approved user could not be found.");
      }

      let studentId: string | null = user.studentId;

      if (user.role === "STUDENT" && !studentId) {
        // Atomically reserve the next sequence number.
        const sequence = await tx.studentIdSequence.upsert({
          where: { id: 1 },
          create: {
            id: 1,
            nextValue: 1002,
          },
          update: {
            nextValue: {
              increment: 1,
            },
          },
        });

        // nextValue stores the next number to issue.
        const generatedNumber = sequence.nextValue - 1;

        studentId = `IBA-${generatedNumber}`;

        await tx.user.update({
          where: { id },
          data: {
            studentId,
          },
        });
      }

      return {
        role: user.role,
        studentId,
      };
    });

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message:
            "User not found or registration is no longer pending",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Registration approved successfully",
      studentId: result.studentId,
    });
  } catch (error) {
    console.error("Approve user error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to approve registration",
      },
      { status: 500 }
    );
  }
}