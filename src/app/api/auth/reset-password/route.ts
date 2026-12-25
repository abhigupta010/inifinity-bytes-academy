import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const requestSchema = z.object({
    email: z.string().trim().email().transform((value) => value.toLowerCase()),
    otp: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits."),
    newPassword: z
        .string()
        .min(8, "Password must contain at least 8 characters.")
        .max(100, "Password is too long."),
});

function generateOtpHash(otp: string) {
    const secret = process.env.OTP_SECRET;

    if (!secret) {
        throw new Error("OTP_SECRET is not configured.");
    }

    return createHmac("sha256", secret)
        .update(otp)
        .digest("hex");
}

function compareOtpHash(storedHash: string, candidateHash: string) {
    const storedBuffer = Buffer.from(storedHash, "hex");
    const candidateBuffer = Buffer.from(candidateHash, "hex");

    if (
        storedBuffer.length !== 32 ||
        candidateBuffer.length !== 32
    ) {
        return false;
    }

    return timingSafeEqual(storedBuffer, candidateBuffer);
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const validation = requestSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: validation.error.issues[0].message,
                },
                { status: 400 }
            );
        }

        const { email, otp, newPassword } = validation.data;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.emailVerified || !user.isActive) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired password reset OTP.",
                },
                { status: 400 }
            );
        }

        // Find latest unused OTP
        const resetOtp = await prisma.passwordResetOtp.findFirst({
            where: {
                userId: user.id,
                usedAt: null,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        if (!resetOtp) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired password reset OTP.",
                },
                { status: 400 }
            );
        }

        // Check expiry
        const now = new Date();

        if (resetOtp.expiresAt <= now) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your OTP has expired. Please request a new one.",
                },
                { status: 400 }
            );
        }

        // Check maximum attempts
        if (resetOtp.attempts >= 5) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Maximum OTP attempts exceeded. Please request a new OTP.",
                },
                { status: 400 }
            );
        }

        // Verify OTP
        const candidateHash = generateOtpHash(otp);

        const isOtpValid = compareOtpHash(
            resetOtp.codeHash,
            candidateHash
        );

        if (!isOtpValid) {
            await prisma.passwordResetOtp.updateMany({
                where: {
                    id: resetOtp.id,
                    usedAt: null,
                    attempts: {
                        lt: 5,
                    },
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

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Atomically consume OTP, update password and revoke sessions
        const updated = await prisma.$transaction(async (tx) => {
            const claimedOtp = await tx.passwordResetOtp.updateMany({
                where: {
                    id: resetOtp.id,
                    userId: user.id,
                    codeHash: candidateHash,
                    usedAt: null,
                    expiresAt: {
                        gt: new Date(),
                    },
                    attempts: {
                        lt: 5,
                    },
                },
                data: {
                    usedAt: new Date(),
                },
            });

            if (claimedOtp.count !== 1) {
                return false;
            }

            await tx.user.update({
                where: {
                    id: user.id,
                },
                data: {
                    password: hashedPassword,
                },
            });

            // Revoke all existing sessions
            await tx.session.deleteMany({
                where: {
                    userId: user.id,
                },
            });

            return true;
        });

        if (!updated) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired password reset OTP.",
                },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Password reset successfully. Please login with your new password.",
        });

    } catch (error) {
        console.error("Reset password API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong. Please try again.",
            },
            { status: 500 }
        );
    }
}