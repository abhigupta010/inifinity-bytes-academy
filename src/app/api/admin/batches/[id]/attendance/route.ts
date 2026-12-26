import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { z } from "zod";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function isValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // 1. Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // 2. Check allowed roles
    if (
      !["ADMIN", "RECEPTIONIST", "TEACHER"].includes(user.role)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to access attendance.",
        },
        { status: 403 }
      );
    }

    // 3. Get batch ID
    const { id: batchId } = await params;

    // 4. Get selected date (default: today in UTC)
    const { searchParams } = new URL(request.url);

    const date =
      searchParams.get("date") ??
      new Date().toISOString().slice(0, 10);

    if (!isValidDate(date)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid date. Expected format: YYYY-MM-DD.",
        },
        { status: 400 }
      );
    }

    const attendanceDate = new Date(`${date}T00:00:00.000Z`);

    // 5. Find batch
    const batch = await prisma.batch.findUnique({
      where: {
        id: batchId,
      },
      select: {
        id: true,
        name: true,
        code: true,
        teacherId: true,
        course: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    if (!batch) {
      return NextResponse.json(
        {
          success: false,
          message: "Batch not found.",
        },
        { status: 404 }
      );
    }

    // 6. Teachers can access only their assigned batches
    if (user.role === "TEACHER" && batch.teacherId !== user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to access this batch.",
        },
        { status: 403 }
      );
    }

    // 7. Fetch active enrolled students and their attendance
    const enrollments = await prisma.studentBatch.findMany({
      where: {
        batchId,
        status: "ACTIVE",
      },
      orderBy: {
        student: {
          firstName: "asc",
        },
      },
      select: {
        id: true,
        student: {
          select: {
            id: true,
            studentId: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        attendances: {
          where: {
            attendanceDate,
          },
          select: {
            id: true,
            status: true,
            remarks: true,
            attendanceDate: true,
            markedAt: true,
            markedById: true,
          },
          take: 1,
        },
      },
    });

    // 8. Format response
    const students = enrollments.map((enrollment) => ({
      enrollmentId: enrollment.id,
      student: enrollment.student,
      attendance: enrollment.attendances[0] ?? null,
    }));

    return NextResponse.json({
      success: true,
      message: "Attendance students fetched successfully.",
      batch,
      date,
      totalStudents: students.length,
      markedCount: students.filter(
        (item) => item.attendance !== null
      ).length,
      students,
    });
  } catch (error) {
    console.error("Get batch attendance error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while fetching attendance.",
      },
      { status: 500 }
    );
  }
}

const attendanceSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  records: z
    .array(
      z.object({
        enrollmentId: z.string().min(1),
        status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
        remarks: z.string().max(500).nullable().optional(),
      })
    )
    .min(1)
    .max(200),
});

export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // 1. Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // 2. Check allowed roles
    if (!["ADMIN", "RECEPTIONIST", "TEACHER"].includes(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to mark attendance.",
        },
        { status: 403 }
      );
    }

    // 3. Get batch ID
    const { id: batchId } = await params;

    // 4. Validate request body
    const body = await request.json();
    const validation = attendanceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid attendance data.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { date, records } = validation.data;

    // 5. Validate date
    if (!isValidDate(date)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid date. Expected format: YYYY-MM-DD.",
        },
        { status: 400 }
      );
    }

    const attendanceDate = new Date(`${date}T00:00:00.000Z`);

    // 6. Prevent duplicate enrollment IDs
    const enrollmentIds = records.map(
      (record) => record.enrollmentId
    );

    if (new Set(enrollmentIds).size !== enrollmentIds.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Duplicate student enrollment IDs are not allowed.",
        },
        { status: 400 }
      );
    }

    // 7. Find batch
    const batch = await prisma.batch.findUnique({
      where: {
        id: batchId,
      },
      select: {
        id: true,
        teacherId: true,
      },
    });

    if (!batch) {
      return NextResponse.json(
        {
          success: false,
          message: "Batch not found.",
        },
        { status: 404 }
      );
    }

    // 8. Teachers can mark attendance only for assigned batches
    if (user.role === "TEACHER" && batch.teacherId !== user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to mark attendance for this batch.",
        },
        { status: 403 }
      );
    }

    // 9. Verify all students are actively enrolled in this batch
    const enrollments = await prisma.studentBatch.findMany({
      where: {
        id: {
          in: enrollmentIds,
        },
        batchId,
        status: "ACTIVE",
      },
      select: {
        id: true,
      },
    });

    if (enrollments.length !== enrollmentIds.length) {
      return NextResponse.json(
        {
          success: false,
          message:
            "One or more students are not actively enrolled in this batch.",
        },
        { status: 400 }
      );
    }

    // 10. Save attendance using a transaction
    const savedAttendance = await prisma.$transaction(
      async (tx) => {
        const results = [];

        for (const record of records) {
          const attendance = await tx.attendance.upsert({
            where: {
              studentBatchId_attendanceDate: {
                studentBatchId: record.enrollmentId,
                attendanceDate,
              },
            },
            update: {
              status: record.status,
              remarks: record.remarks ?? null,
              markedById: user.id,
              markedAt: new Date(),
            },
            create: {
              studentBatchId: record.enrollmentId,
              attendanceDate,
              status: record.status,
              remarks: record.remarks ?? null,
              markedById: user.id,
            },
            select: {
              id: true,
              studentBatchId: true,
              attendanceDate: true,
              status: true,
              remarks: true,
              markedAt: true,
            },
          });

          results.push(attendance);
        }

        return results;
      }
    );

    // 11. Return response
    return NextResponse.json({
      success: true,
      message: "Attendance saved successfully.",
      date,
      totalStudents: savedAttendance.length,
      attendance: savedAttendance,
    });
  } catch (error) {
    console.error("Mark batch attendance error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while saving attendance.",
      },
      { status: 500 }
    );
  }
}