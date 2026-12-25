"use client";

import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Typography,
  Button,
  TextField,
  Stack,
  Alert,
  Snackbar,
} from "@mui/material";

import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  GraduationCap,
  Pencil,
  Save,
  X,
  IdCard,
} from "lucide-react";

import { z } from "zod";

interface StudentProfile {
  id: string;
  studentId: string | null;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  emailVerified: boolean;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
}

const profileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must contain at least 2 characters")
    .max(50, "First name cannot exceed 50 characters"),

  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .max(50, "Last name cannot exceed 50 characters"),

  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")
    .or(z.literal("")),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState<ProfileForm>({
    firstName: "",
    lastName: "",
    phone: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof ProfileForm, string>>
  >({});

  const [error, setError] = useState("");

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/auth/me");

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load profile");
      }

      setProfile(result.user);

      setFormData({
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        phone: result.user.phone || "",
      });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleEdit = () => {
    if (!profile) return;

    setFormData({
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone || "",
    });

    setErrors({});
    setEditing(true);
  };

  const handleCancel = () => {
    if (!profile) return;

    setFormData({
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone || "",
    });

    setErrors({});
    setEditing(false);
  };

  const handleChange = (field: keyof ProfileForm, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));
  };

  const handleSave = async () => {
    const validation = profileSchema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors: Partial<
        Record<keyof ProfileForm, string>
      > = {};

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof ProfileForm;
        fieldErrors[field] = issue.message;
      });

      setErrors(fieldErrors);
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/auth/student/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update profile");
      }

      await fetchProfile();

      setEditing(false);
      setErrors({});

      setNotification({
        open: true,
        message: "Profile updated successfully!",
        severity: "success",
      });
    } catch (error) {
      setNotification({
        open: true,
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="50vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !profile) {
    return (
      <Typography color="error">
        {error || "Profile not found"}
      </Typography>
    );
  }

  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`;

  const formattedDate = new Date(profile.createdAt).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <Box>
      {/* Page Heading */}

      <Box
        mb={4}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} color="#101B3C">
            My Profile
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            View and manage your personal information.
          </Typography>
        </Box>

        {!editing && (
          <Button
            variant="contained"
            startIcon={<Pencil size={17} />}
            onClick={handleEdit}
            sx={{
              bgcolor: "#2563EB",
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            Edit Profile
          </Button>
        )}
      </Box>

      {/* Profile Header */}

      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #E5EAF2",
          mb: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
          <Box
            display="flex"
            alignItems="center"
            gap={2.5}
            flexWrap="wrap"
          >
            <Avatar
              sx={{
                width: 85,
                height: 85,
                bgcolor: "#2563EB",
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              {initials.toUpperCase()}
            </Avatar>

            <Box flex={1}>
              <Typography variant="h5" fontWeight={700}>
                {profile.name}
              </Typography>

              <Typography color="text.secondary" mt={0.5}>
                Student
              </Typography>

              {profile.studentId && (
                <Chip
                  icon={<IdCard size={16} />}
                  label={profile.studentId}
                  color="primary"
                  variant="outlined"
                  size="small"
                  sx={{ mt: 1 }}
                />
              )}

              <Box display="flex" gap={1} mt={1.5} flexWrap="wrap">
                <Chip
                  icon={<ShieldCheck size={15} />}
                  label="Email Verified"
                  color={profile.emailVerified ? "success" : "warning"}
                  size="small"
                  variant="outlined"
                />

                <Chip
                  label={profile.isActive ? "Active" : "Inactive"}
                  color={profile.isActive ? "success" : "default"}
                  size="small"
                />
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Personal Information */}

      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #E5EAF2",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <UserRound size={21} color="#2563EB" />

              <Typography variant="h6" fontWeight={700}>
                Personal Information
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={3}>
            {/* Student ID */}

            <Grid size={{ xs: 12, sm: 6 }}>
              <ProfileField
                icon={<IdCard size={18} />}
                label="Student ID"
                value={profile.studentId || "Not assigned yet"}
              />
            </Grid>

            {/* First Name */}

            <Grid size={{ xs: 12, sm: 6 }}>
              {editing ? (
                <TextField
                  fullWidth
                  label="First Name"
                  value={formData.firstName}
                  onChange={(e) =>
                    handleChange("firstName", e.target.value)
                  }
                  error={!!errors.firstName}
                  helperText={errors.firstName}
                />
              ) : (
                <ProfileField
                  icon={<UserRound size={18} />}
                  label="First Name"
                  value={profile.firstName}
                />
              )}
            </Grid>

            {/* Last Name */}

            <Grid size={{ xs: 12, sm: 6 }}>
              {editing ? (
                <TextField
                  fullWidth
                  label="Last Name"
                  value={formData.lastName}
                  onChange={(e) =>
                    handleChange("lastName", e.target.value)
                  }
                  error={!!errors.lastName}
                  helperText={errors.lastName}
                />
              ) : (
                <ProfileField
                  icon={<UserRound size={18} />}
                  label="Last Name"
                  value={profile.lastName}
                />
              )}
            </Grid>

            {/* Email */}

            <Grid size={{ xs: 12, sm: 6 }}>
              <ProfileField
                icon={<Mail size={18} />}
                label="Email Address"
                value={profile.email}
              />
            </Grid>

            {/* Phone */}

            <Grid size={{ xs: 12, sm: 6 }}>
              {editing ? (
                <TextField
                  fullWidth
                  label="Mobile Number"
                  value={formData.phone}
                  onChange={(e) =>
                    handleChange("phone", e.target.value)
                  }
                  error={!!errors.phone}
                  helperText={
                    errors.phone || "Enter 10-digit mobile number"
                  }
                  inputProps={{ maxLength: 10 }}
                />
              ) : (
                <ProfileField
                  icon={<Phone size={18} />}
                  label="Mobile Number"
                  value={profile.phone || "Not provided"}
                />
              )}
            </Grid>

            {/* Account Role */}

            <Grid size={{ xs: 12, sm: 6 }}>
              <ProfileField
                icon={<GraduationCap size={18} />}
                label="Account Role"
                value={profile.role}
              />
            </Grid>

            {/* Registration Date */}

            <Grid size={{ xs: 12, sm: 6 }}>
              <ProfileField
                icon={<CalendarDays size={18} />}
                label="Registration Date"
                value={formattedDate}
              />
            </Grid>
          </Grid>

          {/* Edit Actions */}

          {editing && (
            <Stack
              direction="row"
              spacing={2}
              justifyContent="flex-end"
              mt={4}
            >
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<X size={17} />}
                onClick={handleCancel}
                disabled={saving}
                sx={{ textTransform: "none" }}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                startIcon={
                  saving ? (
                    <CircularProgress size={17} color="inherit" />
                  ) : (
                    <Save size={17} />
                  )
                }
                onClick={handleSave}
                disabled={saving}
                sx={{
                  bgcolor: "#2563EB",
                  textTransform: "none",
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Account Information */}

      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #E5EAF2",
          mt: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Account Information
          </Typography>

          <Box display="flex" justifyContent="space-between" mb={2}>
            <Typography color="text.secondary">
              Approval Status
            </Typography>

            <Chip
              label={profile.approvalStatus}
              color={
                profile.approvalStatus === "APPROVED"
                  ? "success"
                  : "warning"
              }
              size="small"
            />
          </Box>

          <Box display="flex" justifyContent="space-between">
            <Typography color="text.secondary">
              Account Status
            </Typography>

            <Chip
              label={profile.isActive ? "Active" : "Inactive"}
              color={profile.isActive ? "success" : "default"}
              size="small"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Notifications */}

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() =>
          setNotification((prev) => ({ ...prev, open: false }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() =>
            setNotification((prev) => ({ ...prev, open: false }))
          }
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function ProfileField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Box>
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Box color="#2563EB">{icon}</Box>

        <Typography fontSize={13} color="text.secondary">
          {label}
        </Typography>
      </Box>

      <Typography fontWeight={600} color="#101B3C">
        {value}
      </Typography>
    </Box>
  );
}