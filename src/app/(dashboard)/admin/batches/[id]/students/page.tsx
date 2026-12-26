"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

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
  InputAdornment,
  Paper,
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
  ArrowLeft,
  UserPlus,
  Search,
  RefreshCw,
  Users,
  UserMinus,
  Mail,
  GraduationCap,
} from "lucide-react";

interface Student {
  id: string;
  studentId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
}

interface Enrollment {
  id: string;
  studentId: string;
  batchId: string;
  status: "ACTIVE" | "COMPLETED" | "WITHDRAWN";
  enrolledAt: string;
  student: Student;
}

interface Batch {
  id: string;
  name: string;
  code: string;
  capacity: number;
  course?: {
    name: string;
    code: string;
  };
}

export default function BatchStudentsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const batchId = params.id;

  const [batch, setBatch] = useState<Batch | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [enrollingId, setEnrollingId] = useState("");
  const [withdrawingId, setWithdrawingId] = useState("");

  const [message, setMessage] = useState("");

  const activeEnrollments = enrollments.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const fetchBatch = useCallback(async () => {
    const response = await fetch(`/api/admin/batches/${batchId}`);

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch batch.");
    }

    setBatch(data.batch);
  }, [batchId]);

  const fetchEnrollments = useCallback(async () => {
    const response = await fetch(
      `/api/admin/batches/${batchId}/students`
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch students.");
    }

    setEnrollments(data.enrollments || []);
  }, [batchId]);

  const loadPage = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([fetchBatch(), fetchEnrollments()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchBatch, fetchEnrollments]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const fetchAvailableStudents = useCallback(async () => {
    try {
      setStudentsLoading(true);

      const query = new URLSearchParams({
        search: studentSearch,
        page: "1",
        limit: "100",
      });

      const response = await fetch(
        `/api/admin/batches/${batchId}/available-students?${query}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch students.");
      }

      setAvailableStudents(data.students || []);
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Failed to fetch students."
      );
    } finally {
      setStudentsLoading(false);
    }
  }, [batchId, studentSearch]);

  useEffect(() => {
    if (!dialogOpen) return;

    const timer = setTimeout(() => {
      fetchAvailableStudents();
    }, 300);

    return () => clearTimeout(timer);
  }, [dialogOpen, fetchAvailableStudents]);

  const handleEnroll = async (student: Student) => {
    try {
      setEnrollingId(student.id);
      setMessage("");

      const response = await fetch(
        `/api/admin/batches/${batchId}/students`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            studentId: student.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Enrollment failed.");
      }

      setMessage("Student enrolled successfully.");

      await fetchEnrollments();
      await fetchAvailableStudents();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Enrollment failed."
      );
    } finally {
      setEnrollingId("");
    }
  };

  const handleWithdraw = async (enrollment: Enrollment) => {
    const confirmed = window.confirm(
      `Withdraw ${enrollment.student.firstName} ${enrollment.student.lastName} from this batch?`
    );

    if (!confirmed) return;

    try {
      setWithdrawingId(enrollment.id);
      setMessage("");

      const response = await fetch(
        `/api/admin/batches/${batchId}/students/${enrollment.id}`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Withdrawal failed.");
      }

      setMessage("Student withdrawn successfully.");

      await fetchEnrollments();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Withdrawal failed."
      );
    } finally {
      setWithdrawingId("");
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !batch) {
    return (
      <Box p={3}>
        <Alert severity="error">
          {error || "Batch not found."}
        </Alert>

        <Button
          sx={{ mt: 2 }}
          onClick={() => router.push("/admin/batches")}
        >
          Back to Batches
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Button
            startIcon={<ArrowLeft size={18} />}
            onClick={() => router.push("/admin/batches")}
            sx={{ mb: 1, color: "#64748b" }}
          >
            Back to Batches
          </Button>

          <Typography variant="h5" fontWeight={700} color="#101B3C">
            Batch Students
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            {batch.name} · {batch.code}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={17} />}
            onClick={loadPage}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<UserPlus size={18} />}
            onClick={() => {
              setStudentSearch("");
              setMessage("");
              setDialogOpen(true);
            }}
            sx={{
              backgroundColor: "#2563EB",
              "&:hover": { backgroundColor: "#1D4ED8" },
            }}
          >
            Enroll Student
          </Button>
        </Stack>
      </Stack>

      {message && (
        <Alert
          severity={
            message.toLowerCase().includes("success")
              ? "success"
              : "error"
          }
          onClose={() => setMessage("")}
          sx={{ mb: 2 }}
        >
          {message}
        </Alert>
      )}

      {/* Statistics */}
      <Box
        display="grid"
        gridTemplateColumns={{
          xs: "1fr",
          sm: "repeat(3, 1fr)",
        }}
        gap={2}
        mb={3}
      >
        <StatCard
          title="Batch Capacity"
          value={batch.capacity}
          icon={<GraduationCap size={22} />}
        />

        <StatCard
          title="Enrolled Students"
          value={activeEnrollments}
          icon={<Users size={22} />}
        />

        <StatCard
          title="Available Seats"
          value={Math.max(0, batch.capacity - activeEnrollments)}
          icon={<UserPlus size={22} />}
        />
      </Box>

      {/* Enrolled Students */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E5EAF2",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box p={2.5}>
          <Typography variant="h6" fontWeight={700}>
            Enrolled Students
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Manage students assigned to this batch.
          </Typography>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ backgroundColor: "#F8FAFC" }}>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Student ID</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Enrollment Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {enrollments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Box py={5}>
                      <Users
                        size={36}
                        color="#94A3B8"
                      />

                      <Typography mt={1} color="text.secondary">
                        No students enrolled in this batch.
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                enrollments.map((enrollment) => (
                  <TableRow key={enrollment.id} hover>
                    <TableCell>
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1.5}
                      >
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            backgroundColor: "#DBEAFE",
                            color: "#1D4ED8",
                            fontSize: 14,
                          }}
                        >
                          {enrollment.student.firstName
                            .charAt(0)
                            .toUpperCase()}
                        </Avatar>

                        <Box>
                          <Typography fontWeight={600} fontSize={14}>
                            {enrollment.student.firstName}{" "}
                            {enrollment.student.lastName}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      {enrollment.student.studentId || "-"}
                    </TableCell>

                    <TableCell>
                      {enrollment.student.email}
                    </TableCell>

                    <TableCell>
                      {new Date(
                        enrollment.enrolledAt
                      ).toLocaleDateString("en-IN")}
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={enrollment.status}
                        color={
                          enrollment.status === "ACTIVE"
                            ? "success"
                            : enrollment.status === "COMPLETED"
                              ? "info"
                              : "default"
                        }
                      />
                    </TableCell>

                    <TableCell align="right">
                      {enrollment.status === "ACTIVE" && (
                        <IconButton
                          color="error"
                          title="Withdraw student"
                          disabled={withdrawingId === enrollment.id}
                          onClick={() => handleWithdraw(enrollment)}
                        >
                          {withdrawingId === enrollment.id ? (
                            <CircularProgress size={19} />
                          ) : (
                            <UserMinus size={19} />
                          )}
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Enrollment Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle fontWeight={700}>
          Enroll Student
        </DialogTitle>

        <DialogContent dividers>
          <TextField
            fullWidth
            placeholder="Search by student ID, name or email..."
            value={studentSearch}
            onChange={(event) => setStudentSearch(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={19} />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          {studentsLoading ? (
            <Box display="flex" justifyContent="center" py={5}>
              <CircularProgress />
            </Box>
          ) : availableStudents.length === 0 ? (
            <Alert severity="info">
              No eligible students available for enrollment.
            </Alert>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead sx={{ backgroundColor: "#F8FAFC" }}>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Student ID</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {availableStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                        >
                          <Avatar
                            sx={{
                              width: 32,
                              height: 32,
                              backgroundColor: "#DBEAFE",
                              color: "#1D4ED8",
                              fontSize: 13,
                            }}
                          >
                            {student.firstName.charAt(0)}
                          </Avatar>

                          <Typography fontSize={14} fontWeight={600}>
                            {student.firstName} {student.lastName}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        {student.studentId || "-"}
                      </TableCell>

                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                        >
                          <Mail size={15} />
                          <Typography fontSize={13}>
                            {student.email}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="contained"
                          disabled={enrollingId === student.id}
                          onClick={() => handleEnroll(student)}
                        >
                          {enrollingId === student.id ? (
                            <CircularProgress size={18} color="inherit" />
                          ) : (
                            "Enroll"
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: "1px solid #E5EAF2",
        borderRadius: 3,
      }}
    >
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography color="text.secondary" fontSize={13}>
            {title}
          </Typography>

          <Typography
            variant="h4"
            fontWeight={700}
            color="#101B3C"
            mt={1}
          >
            {value}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            backgroundColor: "#EFF6FF",
            color: "#2563EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}