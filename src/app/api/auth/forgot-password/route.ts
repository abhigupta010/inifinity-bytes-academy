import { NextRequest, NextResponse } from "next/server";
import { randomInt, createHmac } from "crypto";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 3 * 60 * 1000;

const requestSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address.")
        .transform((value) => value.toLowerCase()),
});

// Generate secure OTP hash
function generateOtpHash(otp: string) {
    const secret = process.env.OTP_SECRET;

    if (!secret) {
        throw new Error("OTP_SECRET is not configured.");
    }

    return createHmac("sha256", secret)
        .update(otp)
        .digest("hex");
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

        const { email } = validation.data;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        // Generic response to prevent account enumeration
        const genericResponse = {
            success: true,
            message:
                "If an eligible account exists, password reset instructions will be sent to your registered email.",
        };

        if (!user || !user.emailVerified || !user.isActive) {
            return NextResponse.json(genericResponse);
        }

        // Find latest password reset OTP
        const latestOtp = await prisma.passwordResetOtp.findFirst({
            where: {
                userId: user.id,
                usedAt: null,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        // Enforce 3-minute cooldown
        if (latestOtp) {
            const elapsedTime =
                Date.now() - latestOtp.createdAt.getTime();

            if (elapsedTime < RESEND_COOLDOWN_MS) {
                return NextResponse.json(genericResponse);
            }
        }

        // Generate 6-digit OTP
        const otp = randomInt(100000, 1000000).toString();

        const codeHash = generateOtpHash(otp);

        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

        // Store OTP in database
        const resetOtp = await prisma.passwordResetOtp.create({
            data: {
                userId: user.id,
                codeHash,
                expiresAt,
            },
        });

        try {
            // Send OTP email
            await sendVerificationEmail(email, otp);

            // Invalidate previous unused OTPs
            await prisma.passwordResetOtp.deleteMany({
                where: {
                    userId: user.id,
                    id: {
                        not: resetOtp.id,
                    },
                    usedAt: null,
                },
            });
        } catch (emailError) {
            // Remove newly generated OTP if email delivery fails
            await prisma.passwordResetOtp.delete({
                where: {
                    id: resetOtp.id,
                },
            });

            console.error("Password reset email delivery failed.");

            return NextResponse.json(
                {
                    success: false,
                    message: "Unable to send password reset email. Please try again later.",
                },
                { status: 500 }
            );
        }

        return NextResponse.json(genericResponse);
    } catch (error) {
        console.error("Forgot password API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong. Please try again.",
            },
            { status: 500 }
        );
    }
}