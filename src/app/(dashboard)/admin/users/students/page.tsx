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
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import {
  CalendarDays,
  Eye,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
  IdCard,
} from "lucide-react";

interface Student {
  id: string;
  studentId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: string;
  approvalStatus: string;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

interface StudentsResponse {
  success: boolean;
  students: Student[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
}

interface AddStudentResponse {
  success: boolean;
  message?: string;
  student?: Student;
}

const initialFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);

  // Add Student states
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchStudents = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          search,
          status,
          page: String(page + 1),
          limit: String(rowsPerPage),
        });

        const response = await fetch(
          `/api/admin/students?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            signal,
          }
        );

        const data: StudentsResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to fetch students."
          );
        }

        setStudents(data.students || []);
        setTotal(data.pagination?.total || 0);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    },
    [search, status, page, rowsPerPage]
  );

  // Fetch students whenever filters or pagination change.
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchStudents(controller.signal);
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchStudents]);

  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearch(event.target.value);
    setPage(0);
  };

  const handleStatusChange = (event: any) => {
    setStatus(event.target.value);
    setPage(0);
  };

  const handleRefresh = () => {
    fetchStudents();
  };

  // Add Student form handlers
  const handleFormChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const handleOpenAddDialog = () => {
    setFormData(initialFormData);
    setFormError("");
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    if (submitting) return;

    setOpenAddDialog(false);
    setFormData(initialFormData);
    setFormError("");
  };

  const handleAddStudent = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
    };

    if (
      !payload.firstName ||
      !payload.lastName ||
      !payload.email
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (payload.firstName.length < 2) {
      setFormError(
        "First name must contain at least 2 characters."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (
      payload.phone &&
      !/^[0-9+\-\s()]{7,15}$/.test(payload.phone)
    ) {
      setFormError("Please enter a valid phone number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/admin/students", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data: AddStudentResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to create student."
        );
      }

      setOpenAddDialog(false);
      setFormData(initialFormData);

      setSuccessMessage(
        data.message ||
          "Student created successfully. Verification invitation sent."
      );

      setPage(0);
      await fetchStudents();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const getInitials = (student: Student) => {
    return `${student.firstName.charAt(0)}${student.lastName.charAt(0)}`.toUpperCase();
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
            fontWeight={800}
            color="#101B3C"
          >
            Student Management
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            Manage and monitor all registered students.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={17} />}
            onClick={handleRefresh}
            disabled={loading}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              fontWeight: 600,
            }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={handleOpenAddDialog}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              fontWeight: 600,
              bgcolor: "#2563EB",
              "&:hover": {
                bgcolor: "#1D4ED8",
              },
            }}
          >
            Add Student
          </Button>
        </Stack>
      </Stack>

      {/* Success Message */}
      {successMessage && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccessMessage("")}
        >
          {successMessage}
        </Alert>
      )}

      {/* Total Students Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          border: "1px solid #E5EAF3",
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Avatar
          sx={{
            width: 52,
            height: 52,
            bgcolor: "#EAF0FF",
            color: "#2563EB",
          }}
        >
          <Users size={25} />
        </Avatar>

        <Box>
          <Typography color="text.secondary" fontSize={14}>
            Total Approved Students
          </Typography>

          <Typography
            variant="h5"
            fontWeight={800}
            color="#101B3C"
          >
            {total}
          </Typography>
        </Box>
      </Paper>

      {/* Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 3,
          border: "1px solid #E5EAF3",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search name, email, phone or Student ID..."
            value={search}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#64748B" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl
            size="small"
            sx={{ minWidth: { xs: "100%", sm: 180 } }}
          >
            <Select
              value={status}
              onChange={handleStatusChange}
              displayEmpty
            >
              <MenuItem value="ALL">All Students</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="INACTIVE">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Students Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #E5EAF3",
          overflow: "hidden",
        }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 950 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                <TableCell sx={{ fontWeight: 700 }}>
                  Student
                </TableCell>

                <TableCell sx={{ fontWeight: 700 }}>
                  Student ID
                </TableCell>

                <TableCell sx={{ fontWeight: 700 }}>
                  Contact
                </TableCell>

                <TableCell sx={{ fontWeight: 700 }}>
                  Registration Date
                </TableCell>

                <TableCell sx={{ fontWeight: 700 }}>
                  Status
                </TableCell>

                <TableCell
                  align="center"
                  sx={{ fontWeight: 700 }}
                >
                  Action
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <CircularProgress size={28} sx={{ my: 4 }} />
                  </TableCell>
                </TableRow>
              ) : students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Box py={5}>
                      <Users size={35} color="#94A3B8" />

                      <Typography color="text.secondary" mt={1}>
                        No students found.
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                students.map((student) => (
                  <TableRow
                    key={student.id}
                    hover
                    sx={{
                      "&:last-child td": {
                        borderBottom: 0,
                      },
                    }}
                  >
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <Avatar
                          sx={{
                            bgcolor: "#EAF0FF",
                            color: "#2563EB",
                            fontWeight: 700,
                          }}
                        >
                          {getInitials(student)}
                        </Avatar>

                        <Box>
                          <Typography fontWeight={700}>
                            {student.firstName} {student.lastName}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {student.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        icon={<IdCard size={15} />}
                        label={student.studentId || "Not assigned"}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          color: student.studentId
                            ? "#1D4ED8"
                            : "#64748B",
                          bgcolor: student.studentId
                            ? "#EFF6FF"
                            : "#F1F5F9",
                          borderRadius: 1.5,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography fontSize={13}>
                        {student.email}
                      </Typography>

                      <Typography
                        fontSize={12}
                        color="text.secondary"
                        mt={0.5}
                      >
                        {student.phone || "No phone"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {formatDate(student.createdAt)}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={
                          student.isActive ? "Active" : "Inactive"
                        }
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: student.isActive
                            ? "#DCFCE7"
                            : "#FEE2E2",
                          color: student.isActive
                            ? "#15803D"
                            : "#B91C1C",
                        }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => setSelectedStudent(student)}
                        sx={{
                          color: "#2563EB",
                          bgcolor: "#EAF0FF",
                          "&:hover": {
                            bgcolor: "#DBEAFE",
                          },
                        }}
                      >
                        <Eye size={18} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider />

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>

      {/* Add Student Dialog */}
      <Dialog
        open={openAddDialog}
        onClose={handleCloseAddDialog}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleAddStudent}>
          <DialogTitle>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Add New Student
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  mt={0.5}
                >
                  Enter the student's basic information.
                </Typography>
              </Box>

              <IconButton
                onClick={handleCloseAddDialog}
                disabled={submitting}
              >
                <X size={20} />
              </IconButton>
            </Stack>
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2.5} pt={1}>
              {formError && (
                <Alert severity="error">{formError}</Alert>
              )}

              <TextField
                fullWidth
                required
                label="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleFormChange}
                disabled={submitting}
                inputProps={{ maxLength: 50 }}
              />

              <TextField
                fullWidth
                required
                label="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleFormChange}
                disabled={submitting}
                inputProps={{ maxLength: 50 }}
              />

              <TextField
                fullWidth
                required
                type="email"
                label="Email Address"
                name="email"
                value={formData.email}
                onChange={handleFormChange}
                disabled={submitting}
              />

              <TextField
                fullWidth
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleFormChange}
                disabled={submitting}
                inputProps={{ maxLength: 15 }}
              />

              <Alert severity="info">
                A verification invitation will be sent to the
                student's email address. The student can verify
                their email and set their password before logging in.
              </Alert>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
              variant="outlined"
              onClick={handleCloseAddDialog}
              disabled={submitting}
              sx={{
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              startIcon={
                submitting ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Plus size={17} />
                )
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: "#2563EB",
                "&:hover": {
                  bgcolor: "#1D4ED8",
                },
              }}
            >
              {submitting ? "Creating..." : "Create Student"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Student Details Dialog */}
      <Dialog
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        fullWidth
        maxWidth="sm"
      >
        {selectedStudent && (
          <>
            <DialogTitle>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography fontWeight={800} variant="h6">
                  Student Details
                </Typography>

                <IconButton onClick={() => setSelectedStudent(null)}>
                  <X size={20} />
                </IconButton>
              </Stack>
            </DialogTitle>

            <DialogContent>
              <Stack spacing={2.5} py={1}>
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="center"
                >
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      bgcolor: "#EAF0FF",
                      color: "#2563EB",
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {getInitials(selectedStudent)}
                  </Avatar>

                  <Box>
                    <Typography fontWeight={800} variant="h6">
                      {selectedStudent.firstName}{" "}
                      {selectedStudent.lastName}
                    </Typography>

                    <Chip
                      icon={<IdCard size={15} />}
                      label={
                        selectedStudent.studentId || "ID not assigned"
                      }
                      size="small"
                      sx={{
                        mt: 0.5,
                        fontWeight: 700,
                        color: "#1D4ED8",
                        bgcolor: "#EFF6FF",
                      }}
                    />
                  </Box>
                </Stack>

                <Divider />

                <Stack direction="row" spacing={1.5}>
                  <Mail size={19} color="#64748B" />

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Email Address
                    </Typography>

                    <Typography fontWeight={600}>
                      {selectedStudent.email}
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                  <Phone size={19} color="#64748B" />

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Phone Number
                    </Typography>

                    <Typography fontWeight={600}>
                      {selectedStudent.phone || "Not provided"}
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                  <CalendarDays size={19} color="#64748B" />

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Registration Date
                    </Typography>

                    <Typography fontWeight={600}>
                      {formatDate(selectedStudent.createdAt)}
                    </Typography>
                  </Box>
                </Stack>

                <Divider />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography color="text.secondary">
                    Email Verification
                  </Typography>

                  <Chip
                    label={
                      selectedStudent.emailVerified
                        ? "Verified"
                        : "Not Verified"
                    }
                    size="small"
                    color={
                      selectedStudent.emailVerified
                        ? "success"
                        : "warning"
                    }
                  />
                </Stack>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography color="text.secondary">
                    Account Status
                  </Typography>

                  <Chip
                    label={
                      selectedStudent.isActive ? "Active" : "Inactive"
                    }
                    size="small"
                    color={
                      selectedStudent.isActive ? "success" : "error"
                    }
                  />
                </Stack>

                <Stack direction="row" justifyContent="flex-end">
                  <Button
                    variant="contained"
                    onClick={() => setSelectedStudent(null)}
                    sx={{
                      textTransform: "none",
                      borderRadius: 2,
                    }}
                  >
                    Close
                  </Button>
                </Stack>
              </Stack>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}