import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const updateBatchSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[A-Za-z0-9-]+$/)
    .transform((value) => value.toUpperCase())
    .optional(),
  description: z.string().max(1000).nullable().optional(),
  courseId: z.string().min(1).optional(),
  teacherId: z.string().nullable().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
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
    .min(1)
    .optional(),
  capacity: z.coerce.number().int().min(1).max(1000).optional(),
  status: z
    .enum(["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"])
    .optional(),
});

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

// GET: Fetch batch details
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true,
            fees: true,
            duration: true,
            durationUnit: true,
          },
        },
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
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
    });

    if (!batch) {
      return NextResponse.json(
        { success: false, message: "Batch not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      batch,
    });
  } catch (error) {
    console.error("Get batch error:", error);

    return NextResponse.json(
      { success: false, message: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

// PATCH: Update batch
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const validation = updateBatchSchema.safeParse(body);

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

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { success: false, message: "No update fields provided." },
        { status: 400 }
      );
    }

    const existingBatch = await prisma.batch.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            enrollments: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
    });

    if (!existingBatch) {
      return NextResponse.json(
        { success: false, message: "Batch not found." },
        { status: 404 }
      );
    }

    // Validate effective dates
    const effectiveStartDate = data.startDate ?? existingBatch.startDate;
    const effectiveEndDate = data.endDate ?? existingBatch.endDate;

    if (effectiveEndDate < effectiveStartDate) {
      return NextResponse.json(
        {
          success: false,
          message: "End date cannot be earlier than start date.",
        },
        { status: 400 }
      );
    }

    // Validate effective timings
    const effectiveStartTime = data.startTime ?? existingBatch.startTime;
    const effectiveEndTime = data.endTime ?? existingBatch.endTime;

    if (effectiveEndTime <= effectiveStartTime) {
      return NextResponse.json(
        {
          success: false,
          message: "End time must be later than start time.",
        },
        { status: 400 }
      );
    }

    // Validate capacity against active enrollments
    if (
      data.capacity !== undefined &&
      data.capacity < existingBatch._count.enrollments
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `Capacity cannot be less than ${existingBatch._count.enrollments} active enrolled students.`,
        },
        { status: 400 }
      );
    }

    // Validate course if changed
    if (data.courseId) {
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
    }

    // Validate teacher if assigned or changed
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

    // Check duplicate batch code
    if (data.code && data.code !== existingBatch.code) {
      const duplicate = await prisma.batch.findUnique({
        where: { code: data.code },
      });

      if (duplicate) {
        return NextResponse.json(
          { success: false, message: "Batch code already exists." },
          { status: 409 }
        );
      }
    }

    const updatedBatch = await prisma.batch.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.code !== undefined && { code: data.code }),
        ...(data.description !== undefined && {
          description: data.description?.trim() || null,
        }),
        ...(data.courseId !== undefined && { courseId: data.courseId }),
        ...(data.teacherId !== undefined && {
          teacherId: data.teacherId || null,
        }),
        ...(data.startDate !== undefined && { startDate: data.startDate }),
        ...(data.endDate !== undefined && { endDate: data.endDate }),
        ...(data.startTime !== undefined && { startTime: data.startTime }),
        ...(data.endTime !== undefined && { endTime: data.endTime }),
        ...(data.daysOfWeek !== undefined && {
          daysOfWeek: data.daysOfWeek,
        }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.status !== undefined && { status: data.status }),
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
        _count: {
          select: {
            enrollments: {
              where: { status: "ACTIVE" },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Batch updated successfully.",
      batch: updatedBatch,
    });
  } catch (error) {
    console.error("Update batch error:", error);

    return NextResponse.json(
      { success: false, message: getErrorMessage(error) },
      { status: 500 }
    );
  }
}