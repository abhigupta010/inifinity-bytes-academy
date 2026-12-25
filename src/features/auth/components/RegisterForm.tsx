"use client";

import {
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
  Alert,
} from "@mui/material";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  registerSchema,
  type RegisterFormData,
} from "../schemas/auth.schema";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterForm() {
  const router = useRouter();

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      role: "STUDENT",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email: data.email.trim().toLowerCase(),
          phone: data.phone.trim(),
          password: data.password,
          role: data.role,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(
          result.message ||
          result.error ||
          "Account creation failed. Please try again."
        );
        return;
      }

      setSuccessMessage(
        result.message ||
        "Registration successful! Please verify your email."
      );

      router.push(`/verify-email?email=${encodeURIComponent(data.email.trim().toLowerCase())}`);

    } catch (error) {
      console.error("Registration error:", error);

      setServerError(
        "Something went wrong. Please try again later."
      );
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2.5}>
        {serverError && (
          <Alert severity="error">
            {serverError}
          </Alert>
        )}

        {successMessage && (
          <Alert severity="success">
            {successMessage}
          </Alert>
        )}

        {/* First Name & Last Name */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },
            gap: 2,
          }}
        >
          <TextField
            label="First name"
            fullWidth
            error={Boolean(errors.firstName)}
            helperText={errors.firstName?.message}
            {...register("firstName")}
          />

          <TextField
            label="Last name"
            fullWidth
            error={Boolean(errors.lastName)}
            helperText={errors.lastName?.message}
            {...register("lastName")}
          />
        </Box>

        {/* Email */}
        <TextField
          label="Email address"
          type="email"
          fullWidth
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register("email")}
        />

        {/* Phone */}
        <TextField
          label="Phone number"
          fullWidth
          error={Boolean(errors.phone)}
          helperText={errors.phone?.message}
          {...register("phone")}
        />

        {/* Role */}
        {/* Role */}
        <TextField
          select
          label="Register as"
          fullWidth
          error={Boolean(errors.role)}
          helperText={errors.role?.message}
          {...register("role")}
          defaultValue="STUDENT"
          disabled={isSubmitting}
        >
          <MenuItem value="STUDENT">
            Student
          </MenuItem>

          <MenuItem value="TEACHER">
            Teacher
          </MenuItem>
        </TextField>

        {/* Password & Confirm Password */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },
            gap: 2,
          }}
        >
          <TextField
            label="Password"
            type="password"
            fullWidth
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            {...register("password")}
          />

          <TextField
            label="Confirm password"
            type="password"
            fullWidth
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </Box>

        {/* Submit */}
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isSubmitting}
          sx={{
            py: 1.45,
            mt: 1,
          }}
        >
          {isSubmitting
            ? "Creating account..."
            : "Create account"}
        </Button>
      </Stack>
    </Box>
  );
}