import { NextRequest, NextResponse } from "next/server";
import { randomInt, createHmac } from "crypto";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

const resendOtpSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
});

const OTP_EXPIRY = 5 * 60 * 1000;
const RESEND_COOLDOWN = 60 * 1000;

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
  try {
    const body = await request.json();
    const validation = resendOtpSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid email address",
        },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        emailVerified: true,
      },
    });

    // Do not disclose whether an email is registered.
    if (!user || user.emailVerified) {
      return NextResponse.json({
        success: true,
        message: "If your account requires verification, an OTP will be sent.",
      });
    }

    // Check resend cooldown.
    const latestOtp = await prisma.emailOtp.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    if (
      latestOtp &&
      Date.now() - latestOtp.createdAt.getTime() < RESEND_COOLDOWN
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please wait 60 seconds before requesting another OTP.",
        },
        { status: 429 }
      );
    }

    // Generate new OTP.
    const otp = randomInt(100000, 1000000).toString();

    const codeHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY);

    // Save new OTP.
    const newOtp = await prisma.emailOtp.create({
      data: {
        userId: user.id,
        codeHash,
        expiresAt,
      },
    });

    try {
      // Send verification email.
      await sendVerificationEmail(user.email, otp);

      // Invalidate previous unused OTPs after successful delivery.
      await prisma.emailOtp.deleteMany({
        where: {
          userId: user.id,
          id: { not: newOtp.id },
          verifiedAt: null,
        },
      });
    } catch (emailError) {
      // Remove the newly created OTP if email delivery fails.
      await prisma.emailOtp.delete({
        where: { id: newOtp.id },
      });

      throw emailError;
    }

    return NextResponse.json({
      success: true,
      message: "A new verification OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to resend OTP. Please try again later.",
      },
      { status: 500 }
    );
  }
}