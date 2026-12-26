import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const batchSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    code: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .regex(/^[A-Za-z0-9-]+$/)
      .transform((value) => value.toUpperCase()),
    description: z.string().max(1000).nullable().optional(),
    courseId: z.string().min(1),
    teacherId: z.string().nullable().optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    daysOfWeek: z
      .array(
        z.enum([
          "MONDAY",
          "TUESDAY",
          "WEDNESDAY",
          "THURSDAY",
          "FRIDAY",
          "SATURDAY",
          "SUNDAY",
        ])
      )
      .min(1, "Select at least one batch day."),
    capacity: z.coerce.number().int().min(1).max(1000),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date cannot be earlier than start date.",
    path: ["endDate"],
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be later than start time.",
    path: ["endTime"],
  });

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

// GET: List batches
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "ALL";

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("limit") || "10", 10) || 10
      )
    );

    const where: Record<string, unknown> = {};

    if (status !== "ALL") {
      if (
        !["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"].includes(status)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid batch status." },
          { status: 400 }
        );
      }

      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { code: { contains: search, mode: "insensitive" } },
        {
          course: {
            name: { contains: search, mode: "insensitive" },
          },
        },
      ];
    }

    const [batches, total] = await Promise.all([
      prisma.batch.findMany({
        where,
        include: {
          course: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: {
              enrollments: {
                where: { status: "ACTIVE" },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.batch.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      batches,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get batches error:", error);

    return NextResponse.json(
      { success: false, message: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

// POST: Create batch
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const validation = batchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Check duplicate batch code
    const existingBatch = await prisma.batch.findUnique({
      where: { code: data.code },
    });

    if (existingBatch) {
      return NextResponse.json(
        { success: false, message: "Batch code already exists." },
        { status: 409 }
      );
    }

    // Validate course
    const course = await prisma.course.findFirst({
      where: {
        id: data.courseId,
        isActive: true,
      },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, message: "Selected course is unavailable." },
        { status: 400 }
      );
    }

    // Validate teacher if assigned
    if (data.teacherId) {
      const teacher = await prisma.user.findFirst({
        where: {
          id: data.teacherId,
          role: "TEACHER",
          approvalStatus: "APPROVED",
          emailVerified: true,
          isActive: true,
        },
      });

      if (!teacher) {
        return NextResponse.json(
          { success: false, message: "Selected teacher is unavailable." },
          { status: 400 }
        );
      }
    }

    // Create batch
    const batch = await prisma.batch.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description?.trim() || null,
        courseId: data.courseId,
        teacherId: data.teacherId || null,
        startDate: data.startDate,
        endDate: data.endDate,
        startTime: data.startTime,
        endTime: data.endTime,
        daysOfWeek: data.daysOfWeek,
        capacity: data.capacity,
        status: "PLANNED",
      },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        teacher: {
          select: {
            id: true,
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
        message: "Batch created successfully.",
        batch,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create batch error:", error);

    return NextResponse.json(
      { success: false, message: getErrorMessage(error) },
      { status: 500 }
    );
  }
}