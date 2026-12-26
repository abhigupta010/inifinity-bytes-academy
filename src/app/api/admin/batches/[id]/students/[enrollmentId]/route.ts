import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

interface RouteContext {
  params: Promise<{
    id: string;
    enrollmentId: string;
  }>;
}

export async function PATCH(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id, enrollmentId } = await params;

    const enrollment = await prisma.studentBatch.findFirst({
      where: {
        id: enrollmentId,
        batchId: id,
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { success: false, message: "Enrollment not found." },
        { status: 404 }
      );
    }

    if (enrollment.status === "WITHDRAWN") {
      return NextResponse.json(
        {
          success: false,
          message: "Student is already withdrawn from this batch.",
        },
        { status: 400 }
      );
    }

    const updatedEnrollment = await prisma.studentBatch.update({
      where: { id: enrollmentId },
      data: {
        status: "WITHDRAWN",
        completedAt: null,
      },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Student withdrawn from batch successfully.",
      enrollment: updatedEnrollment,
    });
  } catch (error) {
    console.error("Withdraw student enrollment error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to withdraw student enrollment.",
      },
      { status: 500 }
    );
  }
}
