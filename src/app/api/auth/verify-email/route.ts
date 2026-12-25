import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const verifySchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  otp: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),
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

function compareHashes(a: string, b: string) {
  const first = Buffer.from(a, "hex");
  const second = Buffer.from(b, "hex");

  return (
    first.length === second.length &&
    timingSafeEqual(first, second)
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = verifySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or OTP",
        },
        { status: 400 }
      );
    }

    const { email, otp } = validation.data;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        emailVerified: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid verification request",
        },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json({
        success: true,
        message: "Email is already verified.",
      });
    }

    const otpRecord = await prisma.emailOtp.findFirst({
      where: {
        userId: user.id,
        verifiedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!otpRecord) {
      return NextResponse.json(
        {
          success: false,
          message: "OTP not found. Please request a new OTP.",
        },
        { status: 400 }
      );
    }

    if (otpRecord.expiresAt < new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "OTP has expired. Please request a new OTP.",
        },
        { status: 400 }
      );
    }

    if (otpRecord.attempts >= 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Maximum OTP attempts exceeded. Request a new OTP.",
        },
        { status: 429 }
      );
    }

    const hashedOtp = hashOtp(otp);
    const isValid = compareHashes(otpRecord.codeHash, hashedOtp);

    if (!isValid) {
      await prisma.emailOtp.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      return NextResponse.json(
        {
          success: false,
          message: "Incorrect OTP. Please try again.",
        },
        { status: 400 }
      );
    }

    // Mark OTP as verified and update user atomically
    await prisma.$transaction([
      prisma.emailOtp.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          verifiedAt: new Date(),
        },
      }),

      prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          emailVerified: true,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Email verified successfully. Waiting for admin approval.",
    });
  } catch (error) {
    console.error("Email verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}