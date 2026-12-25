import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

import { prisma } from "@/lib/prisma";

function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = body.token;

    // Validate verification token
    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid verification link.",
        },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);

    // Find verification token
    const verificationRecord =
      await prisma.emailVerificationToken.findUnique({
        where: {
          tokenHash,
        },
        include: {
          user: true,
        },
      });

    if (!verificationRecord) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid verification link.",
        },
        { status: 400 }
      );
    }

    // Check whether token has already been used
    if (verificationRecord.usedAt) {
      return NextResponse.json(
        {
          success: false,
          message: "This verification link has already been used.",
        },
        { status: 409 }
      );
    }

    // Check expiration
    if (verificationRecord.expiresAt <= new Date()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Verification link has expired. Please request a new invitation.",
        },
        { status: 410 }
      );
    }

    // Ensure this is an active, approved student account
    const user = verificationRecord.user;

    if (
      user.role !== "STUDENT" ||
      user.approvalStatus !== "APPROVED" ||
      !user.isActive
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This student account is not eligible for password setup.",
        },
        { status: 403 }
      );
    }

    // Generate a secure password setup token
    const passwordSetupToken = randomBytes(32).toString("hex");
    const passwordSetupTokenHash = hashToken(passwordSetupToken);

    const now = new Date();

    // Password setup link expires after 30 minutes
    const passwordSetupExpiresAt = new Date(
      now.getTime() + 30 * 60 * 1000
    );

    // Atomically verify email and create password setup token
    const result = await prisma.$transaction(async (tx) => {
      const tokenUpdate =
        await tx.emailVerificationToken.updateMany({
          where: {
            id: verificationRecord.id,
            usedAt: null,
            expiresAt: {
              gt: now,
            },
          },
          data: {
            usedAt: now,
          },
        });

      // Prevent simultaneous or repeated token usage
      if (tokenUpdate.count !== 1) {
        return false;
      }

      // Verify email address
      await tx.user.update({
        where: {
          id: verificationRecord.userId,
        },
        data: {
          emailVerified: true,
        },
      });

      // Invalidate previous unused password setup tokens
      await tx.passwordSetupToken.updateMany({
        where: {
          userId: verificationRecord.userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      });

      // Create a new password setup token
      await tx.passwordSetupToken.create({
        data: {
          userId: verificationRecord.userId,
          tokenHash: passwordSetupTokenHash,
          expiresAt: passwordSetupExpiresAt,
        },
      });

      return true;
    });

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Verification link is invalid, expired, or already used.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your email address has been verified successfully.",
      passwordSetupToken,
    });
  } catch (error) {
    console.error("Email link verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify email address. Please try again.",
      },
      { status: 500 }
    );
  }
}