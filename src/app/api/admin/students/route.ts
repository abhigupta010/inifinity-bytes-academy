import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendStudentInvitationEmail } from "@/lib/email";

const studentSchema = z.object({
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  phone: z.string().trim().optional().or(z.literal("")),
});

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// GET: Fetch students with search, filter and pagination
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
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

    const where: any = {
      role: "STUDENT",
      approvalStatus: "APPROVED",
      emailVerified: true,
    };

    if (status === "ACTIVE") {
      where.isActive = true;
    } else if (status === "INACTIVE") {
      where.isActive = false;
    }

    if (search) {
      where.OR = [
        {
          studentId: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          firstName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          lastName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          phone: {
            contains: search,
          },
        },
      ];
    }

    const [students, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          studentId: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          approvalStatus: true,
          emailVerified: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.user.count({
        where,
      }),
    ]);

    return NextResponse.json({
      success: true,
      students,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Fetch students error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch students.",
      },
      { status: 500 }
    );
  }
}

// POST: Create student and send verification link
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = studentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid student information",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { firstName, lastName, email, phone } = validation.data;

    const normalizedPhone = phone || null;

    // Check duplicate email or phone
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
        ],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message:
            existingUser.email === email
              ? "Email address is already registered"
              : "Phone number is already registered",
        },
        { status: 409 }
      );
    }

    // Generate random temporary password
    const temporaryPassword = randomBytes(32).toString("hex");
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    // Generate secure verification token
    const verificationToken = randomBytes(32).toString("hex");
    const tokenHash = hashToken(verificationToken);

    // Verification link expires in 30 minutes
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    // Create approved but unverified student.
    // Student ID is assigned through the approval workflow.
    const student = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phone: normalizedPhone,
        password: hashedPassword,
        role: "STUDENT",
        emailVerified: false,
        approvalStatus: "APPROVED",
        isActive: true,

        emailVerificationTokens: {
          create: {
            tokenHash,
            expiresAt,
          },
        },
      },
      select: {
        id: true,
        studentId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        approvalStatus: true,
        emailVerified: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Build verification URL
    const appUrl = process.env.APP_URL;

    if (!appUrl) {
      throw new Error("APP_URL environment variable is missing");
    }

    const verificationUrl = new URL("/verify-email", appUrl);
    verificationUrl.searchParams.set("token", verificationToken);

    try {
      await sendStudentInvitationEmail(
        email,
        verificationUrl.toString()
      );
    } catch (emailError) {
      await prisma.user.delete({
        where: { id: student.id },
      });

      console.error("Student invitation email error:", emailError);

      return NextResponse.json(
        {
          success: false,
          message:
            "Student account could not be created because email delivery failed.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Student created successfully. Verification invitation sent to their email.",
        student,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create student error:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email or phone number is already registered.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create student.",
      },
      { status: 500 }
    );
  }
}