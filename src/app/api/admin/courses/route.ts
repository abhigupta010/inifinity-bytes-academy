import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const courseSchema = z.object({
  name: z.string().trim().min(2, "Course name is required").max(100),

  code: z
    .string()
    .trim()
    .min(2, "Course code is required")
    .max(20)
    .transform((value) => value.toUpperCase())
    .refine(
      (value) => /^[A-Z0-9-]+$/.test(value),
      "Course code can contain only letters, numbers and hyphens"
    ),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((value) => value || null),

  duration: z.coerce.number().int().min(1).max(1200),

  durationUnit: z.enum(["DAYS", "WEEKS", "MONTHS"]),

  fees: z.coerce
    .number()
    .finite()
    .min(0)
    .max(99999999.99)
    .transform((value) => Math.round(value * 100) / 100),
});

// GET: Fetch courses with search, filters and pagination
export async function GET(request: NextRequest) {
  try {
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

    const where: any = {};

    if (status === "ACTIVE") {
      where.isActive = true;
    } else if (status === "INACTIVE") {
      where.isActive = false;
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          code: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [courses, total] = await prisma.$transaction([
      prisma.course.findMany({
        where,
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.course.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,
      courses,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Fetch courses error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch courses.",
      },
      { status: 500 }
    );
  }
}

// POST: Create a new course
export async function POST(request: NextRequest) {
  try {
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

    const body = await request.json();

    const validation = courseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid course information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      name,
      code,
      description,
      duration,
      durationUnit,
      fees,
    } = validation.data;

    // Check duplicate course code
    const existingCourse = await prisma.course.findUnique({
      where: {
        code,
      },
      select: {
        id: true,
      },
    });

    if (existingCourse) {
      return NextResponse.json(
        {
          success: false,
          message: "A course with this code already exists.",
        },
        { status: 409 }
      );
    }

    const course = await prisma.course.create({
      data: {
        name,
        code,
        description,
        duration,
        durationUnit,
        fees,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Course created successfully.",
        course,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create course error:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A course with this code already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create course.",
      },
      { status: 500 }
    );
  }
}