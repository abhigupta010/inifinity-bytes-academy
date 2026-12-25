"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
    Alert,
    Box,
    Button,
    Container,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { Mail, ArrowLeft, KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        setError("");
        setSuccess("");

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            setError("Please enter your email address.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError("Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: normalizedEmail,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(result.message || "Unable to process your request.");
                return;
            }

            setSuccess(
                "If an eligible account exists, password reset instructions will be sent to your email."
            );

            // Navigate to reset password page
            setTimeout(() => {
                router.push(
                    `/reset-password?email=${encodeURIComponent(normalizedEmail)}`
                );
            }, 1200);

        } catch (error) {
            console.error("Forgot password error:", error);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="sm">
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    py: 4,
                }}
            >
                <Paper
                    elevation={3}
                    sx={{
                        width: "100%",
                        p: { xs: 3, sm: 4 },
                        borderRadius: 3,
                    }}
                >
                    <Stack spacing={3}>
                        <Box
                            sx={{
                                width: 60,
                                height: 60,
                                borderRadius: 2,
                                backgroundColor: "#E8EEFF",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <KeyRound size={30} color="#2563EB" />
                        </Box>

                        <Box>
                            <Typography variant="h4" fontWeight={700} gutterBottom>
                                Forgot Password?
                            </Typography>

                            <Typography color="text.secondary">
                                Don't worry! Enter your registered email address.
                                We'll send you instructions to reset your password.
                            </Typography>
                        </Box>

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
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            fullWidth
                            autoComplete="email"
                            disabled={loading}
                            InputProps={{
                                startAdornment: (
                                    <Mail
                                        size={19}
                                        style={{
                                            marginRight: 10,
                                            color: "#64748b",
                                        }}
                                    />
                                ),
                            }}
                        />

                        <Button
                            variant="contained"
                            size="large"
                            fullWidth
                            onClick={handleSubmit}
                            disabled={loading}
                            sx={{
                                py: 1.4,
                                backgroundColor: "#2563EB",
                                fontWeight: 600,
                                "&:hover": {
                                    backgroundColor: "#1D4ED8",
                                },
                            }}
                        >
                            {loading ? "Sending..." : "Send Reset OTP"}
                        </Button>

                        <Button
                            component={Link}
                            href="/login"
                            startIcon={<ArrowLeft size={18} />}
                            sx={{
                                textTransform: "none",
                            }}
                        >
                            Back to Login
                        </Button>
                    </Stack>
                </Paper>
            </Box>
        </Container>
    );
}