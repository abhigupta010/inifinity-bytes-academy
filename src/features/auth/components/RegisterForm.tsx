"use client";

import {
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  registerSchema,
  type RegisterFormData,
} from "../schemas/auth.schema";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@mui/material";

import { authClient } from "@/lib/auth-client";

export default function RegisterForm() {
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
  const router = useRouter();

  const [serverError, setServerError] =
    useState<string | null>(null);

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);

    const result = await authClient.signUp.email({
      name: `${data.firstName} ${data.lastName}`.trim(),
      email: data.email,
      password: data.password,
      phone: data.phone,
      role: data.role,
    });

    if (result.error) {
      setServerError(
        result.error.message ??
        "Account creation failed. Please try again."
      );

      return;
    }

    router.push("/pending-approval");
  };
  return (

    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
    >
      {serverError && (
        <Alert severity="error">
          {serverError}
        </Alert>
      )}
      <Stack spacing={2.5}>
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
            error={Boolean(errors.firstName)}
            helperText={errors.firstName?.message}
            {...register("firstName")}
          />

          <TextField
            label="Last name"
            error={Boolean(errors.lastName)}
            helperText={errors.lastName?.message}
            {...register("lastName")}
          />
        </Box>

        <TextField
          label="Email address"
          type="email"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register("email")}
        />

        <TextField
          label="Phone number"
          error={Boolean(errors.phone)}
          helperText={errors.phone?.message}
          {...register("phone")}
        />

        <TextField
          select
          label="Register as"
          defaultValue="STUDENT"
          error={Boolean(errors.role)}
          helperText={errors.role?.message}
          {...register("role")}
        >
          <MenuItem value="STUDENT">
            Student
          </MenuItem>

          <MenuItem value="TEACHER">
            Teacher
          </MenuItem>
        </TextField>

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
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            {...register("password")}
          />

          <TextField
            label="Confirm password"
            type="password"
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </Box>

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