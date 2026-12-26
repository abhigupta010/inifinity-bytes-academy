
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  Users,
  UserRoundPlus,
  X,
} from "lucide-react";

import { z } from "zod";

type BatchStatus = "PLANNED" | "ACTIVE" | "COMPLETED" | "CANCELLED";

type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

interface Course {
  id: string;
  name: string;
  code: string;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface Batch {
  id: string;
  name: string;
  code: string;
  description: string | null;
  courseId: string;
  teacherId: string | null;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  daysOfWeek: DayOfWeek[];
  capacity: number;
  status: BatchStatus;
  course: Course;
  teacher: Teacher | null;
  _count?: {
    enrollments: number;
  };
  createdAt: string;
}

interface BatchForm {
  name: string;
  code: string;
  description: string;
  courseId: string;
  teacherId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  daysOfWeek: DayOfWeek[];
  capacity: string;
  status: BatchStatus;
}

const days: { label: string; value: DayOfWeek }[] = [
  { label: "Monday", value: "MONDAY" },
  { label: "Tuesday", value: "TUESDAY" },
  { label: "Wednesday", value: "WEDNESDAY" },
  { label: "Thursday", value: "THURSDAY" },
  { label: "Friday", value: "FRIDAY" },
  { label: "Saturday", value: "SATURDAY" },
  { label: "Sunday", value: "SUNDAY" },
];

const initialForm: BatchForm = {
  name: "",
  code: "",
  description: "",
  courseId: "",
  teacherId: "",
  startDate: "",
  endDate: "",
  startTime: "09:00",
  endTime: "11:00",
  daysOfWeek: [],
  capacity: "25",
  status: "PLANNED",
};

const batchSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    code: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .regex(/^[A-Za-z0-9-]+$/),
    description: z.string().max(1000),
    courseId: z.string().min(1, "Please select a course."),
    teacherId: z.string(),
    startDate: z.string().min(1, "Start date is required."),
    endDate: z.string().min(1, "End date is required."),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    daysOfWeek: z
      .array(
        z.enum([
          "MONDAY",
          "TUESDAY",
          "WEDNESDAY",
          "THURSDAY",
          "FRIDAY",
          "SATURDAY",
          "SUNDAY",
        ])
      )
      .min(1, "Select at least one batch day."),
    capacity: z.coerce.number().int().min(1).max(1000),
    status: z.enum(["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"]),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date cannot be earlier than start date.",
    path: ["endDate"],
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be later than start time.",
    path: ["endTime"],
  });

const statusStyles: Record<
  BatchStatus,
  { label: string; color: string; background: string }
> = {
  PLANNED: {
    label: "Planned",
    color: "#2563EB",
    background: "#EFF4FF",
  },
  ACTIVE: {
    label: "Active",
    color: "#15803D",
    background: "#EAF8EF",
  },
  COMPLETED: {
    label: "Completed",
    color: "#64748B",
    background: "#F1F5F9",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "#DC2626",
    background: "#FFF1F0",
  },
};

export default function AdminBatchesPage() {
  const router = useRouter();

  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [statistics, setStatistics] = useState({
    total: 0,
    planned: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lookupsLoading, setLookupsLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [form, setForm] = useState<BatchForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const showMessage = (
    message: string,
    severity: "success" | "error" = "success"
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPagination((previous) => ({ ...previous, page: 1 }));
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchLookups = useCallback(async () => {
    setLookupsLoading(true);

    try {
      const [courseResponse, teacherResponse] = await Promise.all([
        fetch("/api/admin/courses?status=ACTIVE&page=1&limit=100", {
          cache: "no-store",
        }),
        fetch("/api/admin/teachers?limit=100", {
          cache: "no-store",
        }),
      ]);

      const courseData = await courseResponse.json();

      if (courseResponse.ok && courseData.success) {
        setCourses(courseData.courses || []);
      } else {
        showMessage(
          courseData.message || "Unable to load courses.",
          "error"
        );
      }

      if (teacherResponse.ok) {
        const teacherData = await teacherResponse.json();

        if (teacherData.success) {
          setTeachers(
            teacherData.teachers || teacherData.users || []
          );
        }
      }
    } catch (error) {
      console.error("Batch lookup error:", error);
      showMessage("Unable to load course and teacher options.", "error");
    } finally {
      setLookupsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLookups();
  }, [fetchLookups]);

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const query = new URLSearchParams({
        search,
        status: statusFilter,
        page: String(pagination.page),
        limit: String(pagination.limit),
      });

      const statuses = ["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"];

      const requests = [
        fetch(`/api/admin/batches?${query.toString()}`, {
          cache: "no-store",
        }),
        fetch("/api/admin/batches?status=ALL&page=1&limit=1", {
          cache: "no-store",
        }),
        ...statuses.map((status) =>
          fetch(`/api/admin/batches?status=${status}&page=1&limit=1`, {
            cache: "no-store",
          })
        ),
      ];

      const responses = await Promise.all(requests);

      const results = await Promise.all(
        responses.map((response) => response.json())
      );

      if (!responses[0].ok || !results[0].success) {
        throw new Error(results[0].message || "Unable to load batches.");
      }

      setBatches(results[0].batches || []);

      setPagination((previous) => ({
        ...previous,
        ...(results[0].pagination || {}),
      }));

      setStatistics({
        total: results[1].pagination?.total ?? 0,
        planned: results[2].pagination?.total ?? 0,
        active: results[3].pagination?.total ?? 0,
        completed: results[4].pagination?.total ?? 0,
        cancelled: results[5].pagination?.total ?? 0,
      });
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to load batches.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateForm = (
    field: keyof BatchForm,
    value: string | DayOfWeek[]
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
  };

  const openAddDialog = () => {
    setSelectedBatch(null);
    setForm(initialForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEditDialog = (batch: Batch) => {
    setSelectedBatch(batch);

    setForm({
      name: batch.name,
      code: batch.code,
      description: batch.description || "",
      courseId: batch.courseId,
      teacherId: batch.teacherId || "",
      startDate: batch.startDate.slice(0, 10),
      endDate: batch.endDate.slice(0, 10),
      startTime: batch.startTime,
      endTime: batch.endTime,
      daysOfWeek: batch.daysOfWeek,
      capacity: String(batch.capacity),
      status: batch.status,
    });

    setErrors({});
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;

    setDialogOpen(false);
    setSelectedBatch(null);
    setForm(initialForm);
    setErrors({});
  };

  const toggleDay = (day: DayOfWeek) => {
    const updatedDays = form.daysOfWeek.includes(day)
      ? form.daysOfWeek.filter((item) => item !== day)
      : [...form.daysOfWeek, day];

    updateForm("daysOfWeek", updatedDays);
  };

  const handleSubmit = async () => {
    const validation = batchSchema.safeParse(form);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};

      validation.error.issues.forEach((issue) => {
        const field = String(issue.path[0]);

        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });

      setErrors(fieldErrors);
      return;
    }

    const values = validation.data;

    const payload = {
      name: values.name,
      code: values.code.toUpperCase(),
      description: values.description.trim() || null,
      courseId: values.courseId,
      teacherId: values.teacherId || null,
      startDate: values.startDate,
      endDate: values.endDate,
      startTime: values.startTime,
      endTime: values.endTime,
      daysOfWeek: values.daysOfWeek,
      capacity: values.capacity,
      ...(selectedBatch ? { status: values.status } : {}),
    };

    setSaving(true);

    try {
      const response = await fetch(
        selectedBatch
          ? `/api/admin/batches/${selectedBatch.id}`
          : "/api/admin/batches",
        {
          method: selectedBatch ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save batch.");
      }

      showMessage(
        selectedBatch
          ? "Batch updated successfully."
          : "Batch created successfully."
      );

      setDialogOpen(false);
      setSelectedBatch(null);
      setForm(initialForm);
      setErrors({});

      await fetchData();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to save batch.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatDays = (selectedDays: DayOfWeek[]) =>
    selectedDays.map((day) => day.slice(0, 3)).join(", ");

  const formatTeacher = (teacher: Teacher | null) =>
    teacher
      ? `${teacher.firstName} ${teacher.lastName}`
      : "Not assigned";

  return (
    <Box sx={{ maxWidth: 1500, mx: "auto" }}>
      {/* Page Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        mb={4}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            color="#101B3C"
            sx={{ fontSize: { xs: 25, md: 30 } }}
          >
            Batch Management
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            Create batches, assign courses and teachers, and manage schedules.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh batches">
            <IconButton
              onClick={fetchData}
              disabled={loading}
              sx={{
                border: "1px solid #DCE3EF",
                borderRadius: 2,
                bgcolor: "#FFFFFF",
              }}
            >
              <RefreshCw size={19} />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={openAddDialog}
            sx={{
              bgcolor: "#2563EB",
              borderRadius: 2,
              px: 2.5,
              py: 1.2,
              textTransform: "none",
              fontWeight: 700,
              "&:hover": { bgcolor: "#1D4ED8" },
            }}
          >
            Create Batch
          </Button>
        </Stack>
      </Stack>

      {/* Statistics */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        {[
          {
            title: "Total Batches",
            value: statistics.total,
            icon: <BookOpen size={23} />,
            color: "#2563EB",
            background: "#EAF1FF",
          },
          {
            title: "Planned",
            value: statistics.planned,
            icon: <CalendarDays size={23} />,
            color: "#2563EB",
            background: "#EFF4FF",
          },
          {
            title: "Active",
            value: statistics.active,
            icon: <CheckCircle2 size={23} />,
            color: "#16A34A",
            background: "#EAF8EF",
          },
          {
            title: "Completed",
            value: statistics.completed,
            icon: <GraduationCap size={23} />,
            color: "#64748B",
            background: "#F1F5F9",
          },
        ].map((item) => (
          <Card
            key={item.title}
            elevation={0}
            sx={{
              border: "1px solid #E8EDF5",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box>
                  <Typography color="text.secondary" fontWeight={600}>
                    {item.title}
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="#101B3C"
                    mt={1}
                  >
                    {item.value}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 2.5,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: item.background,
                    color: item.color,
                  }}
                >
                  {item.icon}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Batch Table */}
      <Card
        elevation={0}
        sx={{
          border: "1px solid #E8EDF5",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            justifyContent: "space-between",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={800} color="#101B3C">
              All Batches
            </Typography>

            <Typography variant="body2" color="text.secondary">
              View and manage your academy batches.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ minWidth: { sm: 430 } }}
          >
            <TextField
              size="small"
              fullWidth
              placeholder="Search batch, code or course..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} color="#64748B" />
                    </InputAdornment>
                  ),
                  endAdornment: searchInput ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setSearchInput("")}
                      >
                        <X size={16} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Status</InputLabel>

              <Select
                value={statusFilter}
                label="Status"
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPagination((previous) => ({
                    ...previous,
                    page: 1,
                  }));
                }}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="PLANNED">Planned</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="COMPLETED">Completed</MenuItem>
                <MenuItem value="CANCELLED">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        <Divider />

        <TableContainer sx={{ minHeight: 300 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#F8FAFD" }}>
                {[
                  "BATCH",
                  "COURSE",
                  "TEACHER",
                  "SCHEDULE",
                  "CAPACITY",
                  "STATUS",
                  "ACTIONS",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    sx={{
                      color: "#64748B",
                      fontWeight: 800,
                      fontSize: 11,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={30} />
                    <Typography color="text.secondary" mt={1}>
                      Loading batches...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : batches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <BookOpen size={35} color="#94A3B8" />

                    <Typography fontWeight={700} mt={1}>
                      No batches found
                    </Typography>

                    <Typography color="text.secondary" variant="body2">
                      Create a batch or change your search filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                batches.map((batch) => {
                  const style = statusStyles[batch.status];
                  const enrolled = batch._count?.enrollments ?? 0;

                  return (
                    <TableRow
                      key={batch.id}
                      hover
                      sx={{ "&:last-child td": { borderBottom: 0 } }}
                    >
                      <TableCell sx={{ minWidth: 200 }}>
                        <Typography fontWeight={700} color="#101B3C">
                          {batch.name}
                        </Typography>

                        <Chip
                          label={batch.code}
                          size="small"
                          sx={{
                            mt: 0.7,
                            bgcolor: "#EFF4FF",
                            color: "#2563EB",
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ minWidth: 180 }}>
                        <Typography fontWeight={600} variant="body2">
                          {batch.course?.name || "—"}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {batch.course?.code || ""}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ minWidth: 150 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {formatTeacher(batch.teacher)}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ minWidth: 190 }}>
                        <Stack
                          direction="row"
                          spacing={0.8}
                          alignItems="center"
                        >
                          <Clock3 size={15} color="#64748B" />

                          <Typography variant="body2">
                            {batch.startTime} – {batch.endTime}
                          </Typography>
                        </Stack>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          mt={0.5}
                        >
                          {formatDays(batch.daysOfWeek)}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          {formatDate(batch.startDate)} –{" "}
                          {formatDate(batch.endDate)}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ minWidth: 110 }}>
                        <Stack
                          direction="row"
                          spacing={0.7}
                          alignItems="center"
                        >
                          <Users size={15} color="#64748B" />

                          <Typography variant="body2" fontWeight={700}>
                            {enrolled}/{batch.capacity}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={style.label}
                          size="small"
                          sx={{
                            bgcolor: style.background,
                            color: style.color,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      {/* Updated Actions */}
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          alignItems="center"
                        >
                          <Tooltip title="Manage Students">
                            <IconButton
                              size="small"
                              onClick={() =>
                                router.push(
                                  `/admin/batches/${batch.id}/students`
                                )
                              }
                              sx={{ color: "#16A34A" }}
                            >
                              <UserRoundPlus size={18} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit batch">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(batch)}
                              sx={{ color: "#2563EB" }}
                            >
                              <Edit3 size={17} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider />

        <TablePagination
          component="div"
          count={pagination.total}
          page={pagination.page - 1}
          rowsPerPage={pagination.limit}
          rowsPerPageOptions={[5, 10, 25, 50]}
          onPageChange={(_, newPage) =>
            setPagination((previous) => ({
              ...previous,
              page: newPage + 1,
            }))
          }
          onRowsPerPageChange={(event) =>
            setPagination((previous) => ({
              ...previous,
              page: 1,
              limit: Number(event.target.value),
            }))
          }
        />
      </Card>

      {/* Create / Edit Batch Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 800,
            color: "#101B3C",
          }}
        >
          {selectedBatch ? "Edit Batch" : "Create New Batch"}

          <IconButton onClick={closeDialog} disabled={saving}>
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2.5}>
            <Typography fontWeight={800} color="#101B3C">
              Basic Information
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Batch Name"
                required
                fullWidth
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                error={!!errors.name}
                helperText={errors.name}
                placeholder="e.g. Full Stack Morning Batch"
              />

              <TextField
                label="Batch Code"
                required
                fullWidth
                value={form.code}
                onChange={(event) =>
                  updateForm("code", event.target.value.toUpperCase())
                }
                error={!!errors.code}
                helperText={errors.code}
                placeholder="e.g. FSWD-MOR-001"
              />
            </Box>

            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={2}
              value={form.description}
              onChange={(event) =>
                updateForm("description", event.target.value)
              }
              error={!!errors.description}
              helperText={errors.description || "Optional batch description"}
            />

            <Divider />

            <Typography fontWeight={800} color="#101B3C">
              Course & Teacher Assignment
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <FormControl fullWidth error={!!errors.courseId}>
                <InputLabel>Course *</InputLabel>

                <Select
                  value={form.courseId}
                  label="Course *"
                  onChange={(event) =>
                    updateForm("courseId", event.target.value)
                  }
                  disabled={lookupsLoading}
                >
                  {courses.map((course) => (
                    <MenuItem key={course.id} value={course.id}>
                      {course.name} ({course.code})
                    </MenuItem>
                  ))}
                </Select>

                {errors.courseId && (
                  <Typography color="error" variant="caption" mt={0.5}>
                    {errors.courseId}
                  </Typography>
                )}
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Assign Teacher</InputLabel>

                <Select
                  value={form.teacherId}
                  label="Assign Teacher"
                  onChange={(event) =>
                    updateForm("teacherId", event.target.value)
                  }
                  disabled={lookupsLoading}
                >
                  <MenuItem value="">No Teacher Assigned</MenuItem>

                  {teachers.map((teacher) => (
                    <MenuItem key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName} ({teacher.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {courses.length === 0 && !lookupsLoading && (
              <Alert severity="warning">
                No active courses found. Create an active course before
                creating a batch.
              </Alert>
            )}

            {teachers.length === 0 && !lookupsLoading && (
              <Alert severity="info">
                No teacher options are currently available. You can create the
                batch without assigning a teacher and assign one later.
              </Alert>
            )}

            <Divider />

            <Typography fontWeight={800} color="#101B3C">
              Batch Schedule
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Start Date"
                required
                type="date"
                value={form.startDate}
                onChange={(event) =>
                  updateForm("startDate", event.target.value)
                }
                error={!!errors.startDate}
                helperText={errors.startDate}
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                label="End Date"
                required
                type="date"
                value={form.endDate}
                onChange={(event) =>
                  updateForm("endDate", event.target.value)
                }
                error={!!errors.endDate}
                helperText={errors.endDate}
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                label="Start Time"
                required
                type="time"
                value={form.startTime}
                onChange={(event) =>
                  updateForm("startTime", event.target.value)
                }
                error={!!errors.startTime}
                helperText={errors.startTime}
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                label="End Time"
                required
                type="time"
                value={form.endTime}
                onChange={(event) =>
                  updateForm("endTime", event.target.value)
                }
                error={!!errors.endTime}
                helperText={errors.endTime}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>

            <Box>
              <Typography fontWeight={600} mb={1}>
                Batch Days *
              </Typography>

              <Stack direction="row" flexWrap="wrap" gap={1}>
                {days.map((day) => {
                  const selected = form.daysOfWeek.includes(day.value);

                  return (
                    <Chip
                      key={day.value}
                      label={day.label}
                      clickable
                      onClick={() => toggleDay(day.value)}
                      color={selected ? "primary" : "default"}
                      variant={selected ? "filled" : "outlined"}
                      sx={{ fontWeight: 600 }}
                    />
                  );
                })}
              </Stack>

              {errors.daysOfWeek && (
                <Typography color="error" variant="caption">
                  {errors.daysOfWeek}
                </Typography>
              )}
            </Box>

            <Divider />

            <Typography fontWeight={800} color="#101B3C">
              Capacity & Status
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Maximum Students"
                required
                type="number"
                value={form.capacity}
                onChange={(event) =>
                  updateForm("capacity", event.target.value)
                }
                error={!!errors.capacity}
                helperText={errors.capacity}
                slotProps={{
                  htmlInput: { min: 1, max: 1000 },
                }}
              />

              {selectedBatch && (
                <FormControl fullWidth>
                  <InputLabel>Batch Status</InputLabel>

                  <Select
                    value={form.status}
                    label="Batch Status"
                    onChange={(event) =>
                      updateForm("status", event.target.value)
                    }
                  >
                    <MenuItem value="PLANNED">Planned</MenuItem>
                    <MenuItem value="ACTIVE">Active</MenuItem>
                    <MenuItem value="COMPLETED">Completed</MenuItem>
                    <MenuItem value="CANCELLED">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              )}
            </Box>
          </Stack>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={closeDialog}
            disabled={saving}
            sx={{ textTransform: "none", color: "#64748B" }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={saving || lookupsLoading || courses.length === 0}
            sx={{
              bgcolor: "#2563EB",
              borderRadius: 2,
              px: 3,
              textTransform: "none",
              fontWeight: 700,
              "&:hover": { bgcolor: "#1D4ED8" },
            }}
          >
            {saving ? (
              <CircularProgress size={21} color="inherit" />
            ) : selectedBatch ? (
              "Update Batch"
            ) : (
              "Create Batch"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((previous) => ({ ...previous, open: false }))
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((previous) => ({ ...previous, open: false }))
          }
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
