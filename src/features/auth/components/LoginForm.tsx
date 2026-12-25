"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  loginSchema,
  type LoginFormData,
} from "../schemas/auth.schema";

export default function LoginForm() {
  const router = useRouter();

  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setErrorMessage("");

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: data.email.trim().toLowerCase(),
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Invalid email or password");
        return;
      }

      // Redirect according to user role
      if (result.user.role === "ADMIN") {
        router.replace("/admin");
      } else if (result.user.role === "TEACHER") {
        router.replace("/teacher");
      } else {
        router.replace("/student");
      }

      router.refresh();

    } catch (error) {
      console.error("Login error:", error);

      setErrorMessage("Unable to login. Please try again.");

    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2.5}>

        {errorMessage && (
          <Alert severity="error">
            {errorMessage}
          </Alert>
        )}

        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          fullWidth
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register("email")}
        />

        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          fullWidth
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          {...register("password")}
        />

        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <FormControlLabel
            control={<Checkbox size="small" />}
            label="Remember me"
          />

          <Typography
            component={Link}
            href="/forgot-password"
            variant="body2"
            sx={{
              color: "primary.main",
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            Forgot password?
          </Typography>
        </Stack>

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isSubmitting}
          sx={{
            py: 1.45,
            fontWeight: 800,
          }}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>

      </Stack>
    </Box>
  );
}