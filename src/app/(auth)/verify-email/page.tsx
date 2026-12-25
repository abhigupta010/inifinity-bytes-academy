"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

const RESEND_COOLDOWN_SECONDS = 180;

export default function VerifyEmailPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const email = searchParams.get("email") || "";
    const token = searchParams.get("token") || "";

    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [verified, setVerified] = useState(false);

    const [countdown, setCountdown] = useState(
        RESEND_COOLDOWN_SECONDS
    );

    const tokenVerificationStarted = useRef(false);

    // Automatically verify email when invitation token is present
    useEffect(() => {
        if (!token || tokenVerificationStarted.current) {
            return;
        }

        tokenVerificationStarted.current = true;

        const verifyEmailLink = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    "/api/auth/verify-email-link",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ token }),
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    setError(
                        result.message || "Email verification failed."
                    );
                    return;
                }

                if (!result.passwordSetupToken) {
                    setError(
                        "Email verified, but password setup could not be started. Please contact the administrator."
                    );
                    return;
                }

                setVerified(true);

                setSuccess(
                    result.message ||
                    "Your email address has been verified successfully."
                );

                // Redirect to password setup page
                router.replace(
                    `/set-password?token=${encodeURIComponent(
                        result.passwordSetupToken
                    )}`
                );
            } catch (error) {
                console.error("Email link verification error:", error);

                setError(
                    "Unable to verify your email. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        verifyEmailLink();
    }, [token, router]);

    // OTP countdown
    useEffect(() => {
        if (countdown <= 0 || token) return;

        const timer = setTimeout(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown, token]);

    // Format countdown
    const formatCountdown = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
            .toString()
            .padStart(2, "0")}`;
    };

    // Verify OTP for normal registration
    const handleVerify = async () => {
        setError("");
        setSuccess("");

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/auth/verify-email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    otp,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(result.message || "OTP verification failed.");
                return;
            }

            setSuccess(
                result.message || "Email verified successfully."
            );

            setTimeout(() => {
                router.replace("/pending-approval");
                router.refresh();
            }, 1200);
        } catch (error) {
            console.error("OTP verification error:", error);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP for normal registration
    const handleResendOtp = async () => {
        setError("");
        setSuccess("");

        if (!email) {
            setError("Email address is missing.");
            return;
        }

        if (countdown > 0 || resendLoading) {
            return;
        }

        try {
            setResendLoading(true);

            const response = await fetch("/api/auth/resend-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(result.message || "Unable to resend OTP.");
                return;
            }

            setOtp("");

            setSuccess(
                result.message || "A new OTP has been sent to your email."
            );

            setCountdown(RESEND_COOLDOWN_SECONDS);
        } catch (error) {
            console.error("Resend OTP error:", error);
            setError("Unable to resend OTP. Please try again.");
        } finally {
            setResendLoading(false);
        }
    };

    // Invalid URL: neither token nor email
    if (!token && !email) {
        return (
            <Container maxWidth="sm">
                <Box
                    sx={{
                        minHeight: "100vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <Paper sx={{ width: "100%", p: 4, borderRadius: 3 }}>
                        <Stack spacing={2}>
                            <Typography variant="h5" fontWeight={700}>
                                Verification link invalid
                            </Typography>

                            <Alert severity="error">
                                Verification information is missing.
                                Please use the link from your email.
                            </Alert>

                            <Button
                                variant="contained"
                                onClick={() => router.replace("/login")}
                            >
                                Go to Login
                            </Button>
                        </Stack>
                    </Paper>
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="sm">
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Paper
                    elevation={3}
                    sx={{
                        width: "100%",
                        p: 4,
                        borderRadius: 3,
                    }}
                >
                    <Stack spacing={3}>
                        <Typography variant="h4" fontWeight={700}>
                            {token
                                ? "Email Verification"
                                : "Verify your email"}
                        </Typography>

                        {/* Link-based verification */}
                        {token ? (
                            <>
                                {loading && (
                                    <Stack
                                        alignItems="center"
                                        spacing={2}
                                        sx={{ py: 3 }}
                                    >
                                        <CircularProgress />

                                        <Typography color="text.secondary">
                                            Verifying your email address...
                                        </Typography>
                                    </Stack>
                                )}

                                {error && (
                                    <Alert severity="error">
                                        {error}
                                    </Alert>
                                )}

                                {verified && (
                                    <Alert severity="success">
                                        {success}
                                    </Alert>
                                )}

                                {verified && (
                                    <Typography color="text.secondary">
                                        Redirecting you to password setup...
                                    </Typography>
                                )}

                                {!loading && error && (
                                    <Button
                                        variant="contained"
                                        onClick={() => router.replace("/login")}
                                    >
                                        Go to Login
                                    </Button>
                                )}
                            </>
                        ) : (
                            /* OTP-based verification */
                            <>
                                <Typography color="text.secondary">
                                    We have sent a 6-digit verification code to:
                                </Typography>

                                <Typography fontWeight={600}>
                                    {email}
                                </Typography>

                                {error && (
                                    <Alert severity="error">
                                        {error}
                                    </Alert>
                                )}

                                {success && (
                                    <Alert severity="success">
                                        {success}
                                    </Alert>
                                )}

                                <TextField
                                    label="Enter 6-digit OTP"
                                    value={otp}
                                    onChange={(e) =>
                                        setOtp(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                    fullWidth
                                    disabled={loading}
                                    inputProps={{
                                        maxLength: 6,
                                        inputMode: "numeric",
                                        autoComplete: "one-time-code",
                                    }}
                                />

                                <Button
                                    variant="contained"
                                    size="large"
                                    onClick={handleVerify}
                                    disabled={
                                        loading ||
                                        resendLoading ||
                                        otp.length !== 6
                                    }
                                >
                                    {loading
                                        ? "Verifying..."
                                        : "Verify Email"}
                                </Button>

                                <Box textAlign="center">
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mb={1}
                                    >
                                        Didn't receive the verification code?
                                    </Typography>

                                    {countdown > 0 ? (
                                        <Typography
                                            variant="body2"
                                            color="primary"
                                            fontWeight={600}
                                        >
                                            Resend OTP available in{" "}
                                            {formatCountdown(countdown)}
                                        </Typography>
                                    ) : (
                                        <Button
                                            variant="text"
                                            onClick={handleResendOtp}
                                            disabled={
                                                resendLoading || loading
                                            }
                                        >
                                            {resendLoading
                                                ? "Sending OTP..."
                                                : "Resend OTP"}
                                        </Button>
                                    )}
                                </Box>
                            </>
                        )}
                    </Stack>
                </Paper>
            </Box>
        </Container>
    );
}