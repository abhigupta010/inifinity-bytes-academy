import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

const setPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters.")
    .max(100, "Password is too long."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = setPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            validation.error.issues[0]?.message ||
            "Invalid password details.",
        },
        { status: 400 }
      );
    }

    const { token, password } = validation.data;

    const tokenHash = hashToken(token);

    const setupRecord = await prisma.passwordSetupToken.findUnique({
      where: {
        tokenHash,
      },
      include: {
        user: true,
      },
    });

    if (!setupRecord) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid password setup link.",
        },
        { status: 400 }
      );
    }

    if (setupRecord.usedAt) {
      return NextResponse.json(
        {
          success: false,
          message: "This password setup link has already been used.",
        },
        { status: 409 }
      );
    }

    if (setupRecord.expiresAt <= new Date()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password setup link has expired. Please request a new invitation.",
        },
        { status: 410 }
      );
    }

    const user = setupRecord.user;

    if (
      user.role !== "STUDENT" ||
      !user.emailVerified ||
      user.approvalStatus !== "APPROVED" ||
      !user.isActive
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Your account is not eligible for password setup.",
        },
        { status: 403 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const tokenUpdate = await tx.passwordSetupToken.updateMany({
        where: {
          id: setupRecord.id,
          usedAt: null,
          expiresAt: {
            gt: now,
          },
        },
        data: {
          usedAt: now,
        },
      });

      if (tokenUpdate.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: {
          id: setupRecord.userId,
        },
        data: {
          password: hashedPassword,
        },
      });

      // Invalidate other password setup tokens
      await tx.passwordSetupToken.updateMany({
        where: {
          userId: setupRecord.userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      });

      // Remove existing sessions for security
      await tx.session.deleteMany({
        where: {
          userId: setupRecord.userId,
        },
      });

      return true;
    });

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password setup link is invalid, expired, or already used.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your password has been created successfully.",
    });
  } catch (error) {
    console.error("Set password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to set password. Please try again.",
      },
      { status: 500 }
    );
  }
}