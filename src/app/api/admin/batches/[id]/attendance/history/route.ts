import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES = ["PRESENT", "ABSENT", "LATE", "EXCUSED"] as const;

function isValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Role authorization
    if (!["ADMIN", "RECEPTIONIST", "TEACHER"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "You are not authorized." },
        { status: 403 }
      );
    }

    const { id: batchId } = await params;
    const { searchParams } = new URL(request.url);

    // 3. Query parameters
    const fromDate = searchParams.get("fromDate");
    const toDate = searchParams.get("toDate");
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.trim() ?? "";

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20
      )
    );

    // 4. Validate filters
    if (fromDate && !isValidDate(fromDate)) {
      return NextResponse.json(
        { success: false, message: "Invalid fromDate. Use YYYY-MM-DD." },
        { status: 400 }
      );
    }

    if (toDate && !isValidDate(toDate)) {
      return NextResponse.json(
        { success: false, message: "Invalid toDate. Use YYYY-MM-DD." },
        { status: 400 }
      );
    }

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        { success: false, message: "fromDate cannot be after toDate." },
        { status: 400 }
      );
    }

    if (
      status &&
      !VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid attendance status." },
        { status: 400 }
      );
    }

    // 5. Find batch
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        name: true,
        code: true,
        teacherId: true,
      },
    });

    if (!batch) {
      return NextResponse.json(
        { success: false, message: "Batch not found." },
        { status: 404 }
      );
    }

    // 6. Teacher can access only assigned batches
    if (user.role === "TEACHER" && batch.teacherId !== user.id) {
      return NextResponse.json(
        { success: false, message: "You are not authorized for this batch." },
        { status: 403 }
      );
    }

    // 7. Attendance filters
    const attendanceWhere = {
      studentBatch: {
        batchId,
        ...(search
          ? {
              student: {
                OR: [
                  { studentId: { contains: search, mode: "insensitive" as const } },
                  { firstName: { contains: search, mode: "insensitive" as const } },
                  { lastName: { contains: search, mode: "insensitive" as const } },
                  { email: { contains: search, mode: "insensitive" as const } },
                ],
              },
            }
          : {}),
      },
      ...(fromDate || toDate
        ? {
            attendanceDate: {
              ...(fromDate
                ? { gte: new Date(`${fromDate}T00:00:00.000Z`) }
                : {}),
              ...(toDate
                ? { lte: new Date(`${toDate}T00:00:00.000Z`) }
                : {}),
            },
          }
        : {}),
      ...(status ? { status: status as (typeof VALID_STATUSES)[number] } : {}),
    };

    // 8. Fetch attendance records
    const [records, totalRecords, groupedCounts] = await Promise.all([
      prisma.attendance.findMany({
        where: attendanceWhere,
        include: {
          studentBatch: {
            select: {
              id: true,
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
          },
          markedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: [
          { attendanceDate: "desc" },
          { createdAt: "desc" },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.attendance.count({
        where: attendanceWhere,
      }),

      prisma.attendance.groupBy({
        by: ["status"],
        where: {
          studentBatch: { batchId },
          ...(fromDate || toDate
            ? {
                attendanceDate: {
                  ...(fromDate
                    ? { gte: new Date(`${fromDate}T00:00:00.000Z`) }
                    : {}),
                  ...(toDate
                    ? { lte: new Date(`${toDate}T00:00:00.000Z`) }
                    : {}),
                },
              }
            : {}),
        },
        _count: { _all: true },
      }),
    ]);

    // 9. Calculate overall statistics
    const statistics = {
      total: groupedCounts.reduce((sum, item) => sum + item._count._all, 0),
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
    };

    groupedCounts.forEach((item) => {
      if (item.status === "PRESENT") statistics.present = item._count._all;
      if (item.status === "ABSENT") statistics.absent = item._count._all;
      if (item.status === "LATE") statistics.late = item._count._all;
      if (item.status === "EXCUSED") statistics.excused = item._count._all;
    });

    const attendancePercentage =
      statistics.total > 0
        ? Number(
            (((statistics.present + statistics.late) / statistics.total) *
              100).toFixed(2)
          )
        : 0;

    // 10. Student-wise statistics for the current filtered records
    const studentStatistics = new Map<
      string,
      {
        student: {
          id: string;
          studentId: string | null;
          firstName: string;
          lastName: string;
          email: string;
        };
        total: number;
        present: number;
        absent: number;
        late: number;
        excused: number;
      }
    >();

    records.forEach((record) => {
      const student = record.studentBatch.student;
      const existing = studentStatistics.get(student.id);

      const item = existing ?? {
        student,
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
      };

      item.total += 1;

      if (record.status === "PRESENT") item.present += 1;
      if (record.status === "ABSENT") item.absent += 1;
      if (record.status === "LATE") item.late += 1;
      if (record.status === "EXCUSED") item.excused += 1;

      studentStatistics.set(student.id, item);
    });

    const students = Array.from(studentStatistics.values()).map((item) => ({
      ...item,
      attendancePercentage:
        item.total > 0
          ? Number(
              (((item.present + item.late) / item.total) * 100).toFixed(2)
            )
          : 0,
    }));

    return NextResponse.json({
      success: true,
      message: "Attendance history fetched successfully.",
      batch,
      filters: {
        fromDate,
        toDate,
        status,
        search,
      },
      statistics: {
        ...statistics,
        attendancePercentage,
      },
      pagination: {
        page,
        limit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limit),
      },
      studentStatistics: students,
      attendance: records,
    });
  } catch (error) {
    console.error("Get attendance history error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while fetching attendance history.",
      },
      { status: 500 }
    );
  }
}
