import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const updateCourseSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),

    code: z
      .string()
      .trim()
      .min(2)
      .max(20)
      .transform((value) => value.toUpperCase())
      .refine(
        (value) => /^[A-Z0-9-]+$/.test(value),
        "Course code can contain only letters, numbers and hyphens"
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000)
      .nullable()
      .optional()
      .transform((value) =>
        value === "" ? null : value
      ),

    duration: z.coerce.number().int().min(1).max(1200).optional(),

    durationUnit: z.enum(["DAYS", "WEEKS", "MONTHS"]).optional(),

    fees: z.coerce
      .number()
      .finite()
      .min(0)
      .max(99999999.99)
      .transform((value) => Math.round(value * 100) / 100)
      .optional(),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required."
  );

// GET: Fetch individual course
export async function GET(
  request: NextRequest,
  { params }: RouteContext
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

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      course,
    });
  } catch (error) {
    console.error("Fetch course error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch course." },
      { status: 500 }
    );
  }
}

// PATCH: Update course details or status
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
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

    const existingCourse = await prisma.course.findUnique({
      where: { id },
    });

    if (!existingCourse) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    const body = await request.json();

    const validation = updateCourseSchema.safeParse(body);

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

    const data = validation.data;

    // Check duplicate course code
    if (data.code && data.code !== existingCourse.code) {
      const duplicateCourse = await prisma.course.findUnique({
        where: { code: data.code },
        select: { id: true },
      });

      if (duplicateCourse) {
        return NextResponse.json(
          {
            success: false,
            message: "A course with this code already exists.",
          },
          { status: 409 }
        );
      }
    }

    const updatedCourse = await prisma.course.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Course updated successfully.",
      course: updatedCourse,
    });
  } catch (error) {
    console.error("Update course error:", error);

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
      { success: false, message: "Unable to update course." },
      { status: 500 }
    );
  }
}