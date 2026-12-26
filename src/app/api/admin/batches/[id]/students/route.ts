
// src/app/api/admin/batches/[id]/students/route.ts

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const enrollStudentSchema = z.object({
  studentId: z.string().min(1, "Student ID is required."),
});

export async function GET(
  _request: NextRequest,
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

    const { id } = await params;

    const batch = await prisma.batch.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!batch) {
      return NextResponse.json(
        { success: false, message: "Batch not found." },
        { status: 404 }
      );
    }

    const enrollments = await prisma.studentBatch.findMany({
      where: { batchId: id },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            isActive: true,
            approvalStatus: true,
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      enrollments,
      total: enrollments.length,
    });
  } catch (error) {
    console.error("Get batch enrollments error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch batch enrollments." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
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

    const { id } = await params;
    const body = await request.json();

    const validation = enrollStudentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0]?.message ?? "Invalid input.",
        },
        { status: 400 }
      );
    }

    const { studentId } = validation.data;

    const batch = await prisma.batch.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        capacity: true,
        status: true,
        _count: {
          select: {
            enrollments: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
    });

    if (!batch) {
      return NextResponse.json(
        { success: false, message: "Batch not found." },
        { status: 404 }
      );
    }

    if (batch.status === "COMPLETED" || batch.status === "CANCELLED") {
      return NextResponse.json(
        {
          success: false,
          message: "Students cannot be enrolled in a completed or cancelled batch.",
        },
        { status: 400 }
      );
    }

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        studentId: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        approvalStatus: true,
        isActive: true,
      },
    });

    if (!student || student.role !== "STUDENT") {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    if (
      !student.isActive ||
      !student.emailVerified ||
      student.approvalStatus !== "APPROVED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Only active, verified, and approved students can be enrolled.",
        },
        { status: 400 }
      );
    }

    const existingEnrollment = await prisma.studentBatch.findUnique({
      where: {
        studentId_batchId: {
          studentId,
          batchId: id,
        },
      },
    });

    if (existingEnrollment?.status === "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "Student is already enrolled in this batch.",
        },
        { status: 409 }
      );
    }

    if (batch._count.enrollments >= batch.capacity) {
      return NextResponse.json(
        {
          success: false,
          message: "Batch capacity is full.",
        },
        { status: 400 }
      );
    }

    const enrollment = existingEnrollment
      ? await prisma.studentBatch.update({
          where: { id: existingEnrollment.id },
          data: {
            status: "ACTIVE",
            enrolledAt: new Date(),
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
        })
      : await prisma.studentBatch.create({
          data: {
            studentId,
            batchId: id,
            status: "ACTIVE",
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

    return NextResponse.json(
      {
        success: true,
        message: "Student enrolled successfully.",
        enrollment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enroll student error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to enroll student." },
      { status: 500 }
    );
  }
}
