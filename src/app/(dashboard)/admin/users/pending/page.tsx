"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import {
  Check,
  Clock3,
  GraduationCap,
  Mail,
  Phone,
  RefreshCw,
  UserRound,
  Users,
  X,
} from "lucide-react";

interface PendingUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: "STUDENT" | "TEACHER";
  approvalStatus: string;
  createdAt: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  total?: number;
  users?: PendingUser[];
}

export default function PendingApprovalsPage() {
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<PendingUser | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // Fetch pending registrations
  const fetchPendingUsers = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      const response = await fetch("/api/admin/users/pending", {
        method: "GET",
        credentials: "include",
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch pending registrations");
      }

      setUsers(data.users || []);
    } catch (error) {
      console.error("Fetch pending users error:", error);

      setSnackbar({
        open: true,
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingUsers();
  }, [fetchPendingUsers]);

  // Approve registration
  const handleApprove = async (user: PendingUser) => {
    try {
      setActionLoadingId(user.id);

      const response = await fetch(
        `/api/admin/users/${user.id}/approve`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to approve registration");
      }

      setSnackbar({
        open: true,
        message: `${user.firstName} ${user.lastName} approved successfully`,
        severity: "success",
      });

      await fetchPendingUsers(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message:
          error instanceof Error
            ? error.message
            : "Unable to approve registration",
        severity: "error",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // Open rejection dialog
  const openRejectDialog = (user: PendingUser) => {
    setSelectedUser(user);
    setRejectionReason("");
    setRejectDialogOpen(true);
  };

  // Reject registration
  const handleReject = async () => {
    if (!selectedUser) return;

    if (rejectionReason.trim().length < 3) {
      setSnackbar({
        open: true,
        message: "Please enter a valid rejection reason",
        severity: "error",
      });
      return;
    }

    try {
      setActionLoadingId(selectedUser.id);

      const response = await fetch(
        `/api/admin/users/${selectedUser.id}/reject`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            reason: rejectionReason.trim(),
          }),
        }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to reject registration");
      }

      setSnackbar({
        open: true,
        message: `${selectedUser.firstName} ${selectedUser.lastName} rejected successfully`,
        severity: "success",
      });

      setRejectDialogOpen(false);
      setSelectedUser(null);
      setRejectionReason("");

      await fetchPendingUsers(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message:
          error instanceof Error
            ? error.message
            : "Unable to reject registration",
        severity: "error",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  return (
    <Box>
      {/* Page Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography
            variant="h5"
            fontWeight={700}
            color="#101B3C"
          >
            Pending Approvals
          </Typography>

          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Review and manage student and teacher registrations.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshCw size={17} />}
          onClick={() => fetchPendingUsers()}
          disabled={loading}
        >
          Refresh
        </Button>
      </Stack>

      {/* Statistics */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          border: "1px solid #E5EAF2",
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Avatar
          sx={{
            bgcolor: "#EFF6FF",
            color: "#2563EB",
            width: 48,
            height: 48,
          }}
        >
          <Users size={23} />
        </Avatar>

        <Box>
          <Typography variant="body2" color="text.secondary">
            Total Pending Registrations
          </Typography>

          <Typography variant="h5" fontWeight={700} color="#101B3C">
            {users.length}
          </Typography>
        </Box>
      </Paper>

      {/* Pending Users Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #E5EAF2",
          overflow: "hidden",
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" fontWeight={700} color="#101B3C">
            Registration Requests
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Verified users waiting for admin approval.
          </Typography>
        </Box>

        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            py={8}
          >
            <CircularProgress />
          </Box>
        ) : users.length === 0 ? (
          <Box textAlign="center" py={8} px={2}>
            <Avatar
              sx={{
                bgcolor: "#F0FDF4",
                color: "#16A34A",
                width: 60,
                height: 60,
                mx: "auto",
                mb: 2,
              }}
            >
              <Check size={28} />
            </Avatar>

            <Typography variant="h6" fontWeight={600}>
              All caught up!
            </Typography>

            <Typography variant="body2" color="text.secondary" mt={1}>
              There are no pending registration requests.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Contact</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Registered On</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={user.id}
                    hover
                    sx={{
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    {/* User */}
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Avatar
                          sx={{
                            bgcolor: "#E0E7FF",
                            color: "#3730A3",
                            fontWeight: 600,
                          }}
                        >
                          {user.firstName.charAt(0).toUpperCase()}
                        </Avatar>

                        <Box>
                          <Typography fontWeight={600} variant="body2">
                            {user.firstName} {user.lastName}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            ID: {user.id.slice(-8)}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* Contact */}
                    <TableCell>
                      <Stack spacing={0.7}>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                        >
                          <Mail size={14} color="#64748B" />
                          <Typography variant="body2">
                            {user.email}
                          </Typography>
                        </Stack>

                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                        >
                          <Phone size={14} color="#64748B" />
                          <Typography variant="body2" color="text.secondary">
                            {user.phone || "Not provided"}
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>

                    {/* Role */}
                    <TableCell>
                      <Chip
                        size="small"
                        icon={
                          user.role === "STUDENT" ? (
                            <GraduationCap size={15} />
                          ) : (
                            <UserRound size={15} />
                          )
                        }
                        label={user.role}
                        sx={{
                          bgcolor:
                            user.role === "STUDENT" ? "#EFF6FF" : "#F5F3FF",
                          color:
                            user.role === "STUDENT" ? "#2563EB" : "#7C3AED",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    {/* Registration Date */}
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(user.createdAt)}
                      </Typography>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip
                        size="small"
                        icon={<Clock3 size={14} />}
                        label="Pending"
                        sx={{
                          bgcolor: "#FFF7ED",
                          color: "#C2410C",
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <Stack
                        direction="row"
                        justifyContent="center"
                        spacing={1}
                      >
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<Check size={15} />}
                          disabled={actionLoadingId === user.id}
                          onClick={() => handleApprove(user)}
                        >
                          Approve
                        </Button>

                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<X size={15} />}
                          disabled={actionLoadingId === user.id}
                          onClick={() => openRejectDialog(user)}
                        >
                          Reject
                        </Button>
                      </Stack>

                      {actionLoadingId === user.id && (
                        <Box display="flex" justifyContent="center" mt={1}>
                          <CircularProgress size={16} />
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Reject Confirmation Dialog */}
      <Dialog
        open={rejectDialogOpen}
        onClose={() => {
          if (!actionLoadingId) setRejectDialogOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={700}>
          Reject Registration
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            You are rejecting the registration of{" "}
            <strong>
              {selectedUser?.firstName} {selectedUser?.lastName}
            </strong>
            . Please provide a reason.
          </Typography>

          <TextField
            fullWidth
            multiline
            minRows={3}
            maxRows={5}
            label="Rejection Reason"
            placeholder="Enter the reason for rejection..."
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            inputProps={{ maxLength: 500 }}
            helperText={`${rejectionReason.length}/500 characters`}
          />
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={() => setRejectDialogOpen(false)}
            disabled={!!actionLoadingId}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleReject}
            disabled={
              rejectionReason.trim().length < 3 ||
              !!actionLoadingId
            }
          >
            {actionLoadingId === selectedUser?.id ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Confirm Rejection"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}