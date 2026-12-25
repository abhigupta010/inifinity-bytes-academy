"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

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

      if (!response.ok) {
        setError(result.message || "OTP verification failed.");
        return;
      }

      setSuccess(result.message);

      setTimeout(() => {
        router.push("/pending-approval");
      }, 1200);
    } catch (error) {
      console.error(error);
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
              Verify your email
            </Typography>

            <Typography color="text.secondary">
              We have sent a 6-digit verification code to:
            </Typography>

            <Typography fontWeight={600}>
              {email}
            </Typography>

            {error && <Alert severity="error">{error}</Alert>}

            {success && (
              <Alert severity="success">{success}</Alert>
            )}

            <TextField
              label="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              fullWidth
              inputProps={{
                maxLength: 6,
                inputMode: "numeric",
              }}
            />

            <Button
              variant="contained"
              size="large"
              onClick={handleVerify}
              disabled={loading || otp.length !== 6 || !email}
            >
              {loading ? "Verifying..." : "Verify Email"}
            </Button>
          </Stack>
        </Paper>
      </Box>
    </Container>
  );
}