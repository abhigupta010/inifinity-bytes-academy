import { NextRequest, NextResponse } from "next/server";
import { randomInt, createHmac } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { sendVerificationEmail } from "@/lib/email";
import { z } from "zod";

const registerSchema = z.object({
  firstName: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/),
  password: z.string().min(8),
  role: z.enum(["STUDENT", "TEACHER"]).default("STUDENT"),
});

function hashOtp(otp: string) {
  const secret = process.env.OTP_SECRET;

  if (!secret) {
    throw new Error("OTP_SECRET is not configured");
  }

  return createHmac("sha256", secret)
    .update(otp)
    .digest("hex");
}

export async function POST(request: NextRequest) {
  let createdUserId: string | undefined;

  try {
    const body = await request.json();

    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration details",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      role,
    } = validation.data;

    if (!process.env.OTP_SECRET) {
      throw new Error("OTP_SECRET is not configured");
    }

    // Check duplicate email or phone
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
      select: {
        email: true,
        phone: true,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message:
            existingUser.email === email
              ? "Email already registered"
              : "Phone number already registered",
        },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate secure 6-digit OTP
    const otp = randomInt(100000, 1000000).toString();

    // Store only OTP hash
    const codeHash = hashOtp(otp);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Create user and OTP together
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          firstName,
          lastName,
          email,
          phone,
          password: hashedPassword,
          role,
          emailVerified: false,
          approvalStatus: "PENDING",
          isActive: true,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          emailVerified: true,
          approvalStatus: true,
          isActive: true,
          createdAt: true,
        },
      });

      await tx.emailOtp.create({
        data: {
          userId: newUser.id,
          codeHash,
          expiresAt,
        },
      });

      return newUser;
    });

    createdUserId = user.id;

    // Send OTP email
    try {
      await sendVerificationEmail(email, otp);
    } catch (emailError) {
      console.error("OTP email delivery failed:", emailError);

      // Remove incomplete registration if email delivery fails
      await prisma.user.delete({
        where: { id: user.id },
      });

      createdUserId = undefined;

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to send verification email. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful. Please verify your email.",
        user: {
          id: user.id,
          email: user.email,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Registration error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email or phone number already registered.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}