"use client";

import { useCallback, useEffect, useState } from "react";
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
  Switch,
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
  CheckCircle2,
  Clock3,
  Edit3,
  IndianRupee,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { z } from "zod";

type DurationUnit = "DAYS" | "WEEKS" | "MONTHS";

interface Course {
  id: string;
  name: string;
  code: string;
  description: string | null;
  duration: number;
  durationUnit: DurationUnit;
  fees: string | number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CourseForm {
  name: string;
  code: string;
  description: string;
  duration: string;
  durationUnit: DurationUnit;
  fees: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const initialForm: CourseForm = {
  name: "",
  code: "",
  description: "",
  duration: "",
  durationUnit: "MONTHS",
  fees: "",
};

const courseSchema = z.object({
  name: z.string().trim().min(2, "Course name must have at least 2 characters.").max(100),
  code: z
    .string()
    .trim()
    .min(2, "Course code is required.")
    .max(20)
    .regex(/^[A-Za-z0-9-]+$/, "Only letters, numbers and hyphens are allowed."),
  description: z.string().max(1000, "Description cannot exceed 1000 characters."),
  duration: z.coerce.number().int().min(1, "Duration must be at least 1.").max(1200),
  durationUnit: z.enum(["DAYS", "WEEKS", "MONTHS"]),
  fees: z.coerce.number().finite().min(0, "Fees cannot be negative.").max(99999999.99),
});

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [totalCourses, setTotalCourses] = useState(0);
  const [activeCourses, setActiveCourses] = useState(0);
  const [inactiveCourses, setInactiveCourses] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseForm>(initialForm);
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

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const query = new URLSearchParams({
        search,
        status,
        page: String(pagination.page),
        limit: String(pagination.limit),
      });

      const [listResponse, totalResponse, activeResponse, inactiveResponse] =
        await Promise.all([
          fetch(`/api/admin/courses?${query.toString()}`, {
            cache: "no-store",
          }),
          fetch("/api/admin/courses?status=ALL&page=1&limit=1", {
            cache: "no-store",
          }),
          fetch("/api/admin/courses?status=ACTIVE&page=1&limit=1", {
            cache: "no-store",
          }),
          fetch("/api/admin/courses?status=INACTIVE&page=1&limit=1", {
            cache: "no-store",
          }),
        ]);

      const [listData, totalData, activeData, inactiveData] =
        await Promise.all([
          listResponse.json(),
          totalResponse.json(),
          activeResponse.json(),
          inactiveResponse.json(),
        ]);

      if (!listResponse.ok || !listData.success) {
        throw new Error(listData.message || "Unable to load courses.");
      }

      setCourses(listData.courses || []);
      setPagination((previous) => ({
        ...previous,
        ...(listData.pagination || {}),
      }));

      setTotalCourses(totalData.pagination?.total ?? 0);
      setActiveCourses(activeData.pagination?.total ?? 0);
      setInactiveCourses(inactiveData.pagination?.total ?? 0);
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to load courses.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAddDialog = () => {
    setSelectedCourse(null);
    setForm(initialForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEditDialog = (course: Course) => {
    setSelectedCourse(course);
    setForm({
      name: course.name,
      code: course.code,
      description: course.description || "",
      duration: String(course.duration),
      durationUnit: course.durationUnit,
      fees: String(course.fees),
    });
    setErrors({});
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setDialogOpen(false);
    setSelectedCourse(null);
    setForm(initialForm);
    setErrors({});
  };

  const handleFormChange = (field: keyof CourseForm, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
  };

  const handleSubmit = async () => {
    const validation = courseSchema.safeParse(form);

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
      duration: values.duration,
      durationUnit: values.durationUnit,
      fees: values.fees,
    };

    setSaving(true);

    try {
      const response = await fetch(
        selectedCourse
          ? `/api/admin/courses/${selectedCourse.id}`
          : "/api/admin/courses",
        {
          method: selectedCourse ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save course.");
      }

      showMessage(
        selectedCourse
          ? "Course updated successfully."
          : "Course created successfully."
      );

      setDialogOpen(false);
      setSelectedCourse(null);
      setForm(initialForm);
      setErrors({});

      await fetchData();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Unable to save course.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (course: Course) => {
    try {
      const response = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !course.isActive }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update course status.");
      }

      showMessage(
        course.isActive
          ? "Course deactivated successfully."
          : "Course activated successfully."
      );

      await fetchData();
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Unable to update course status.",
        "error"
      );
    }
  };

  const formatDuration = (course: Course) => {
    const unit = course.durationUnit.toLowerCase();
    return `${course.duration} ${unit}`;
  };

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
            Course Management
          </Typography>
          <Typography color="text.secondary" mt={0.5}>
            Create, manage and monitor your academy courses.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh courses">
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
            Add Course
          </Button>
        </Stack>
      </Stack>

      {/* Statistics */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, 1fr)",
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        {[
          {
            title: "Total Courses",
            value: totalCourses,
            icon: <BookOpen size={23} />,
            color: "#2563EB",
            background: "#EAF1FF",
          },
          {
            title: "Active Courses",
            value: activeCourses,
            icon: <CheckCircle2 size={23} />,
            color: "#16A34A",
            background: "#EAF8EF",
          },
          {
            title: "Inactive Courses",
            value: inactiveCourses,
            icon: <PauseCircle size={23} />,
            color: "#D97706",
            background: "#FFF5E7",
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

      {/* Course Table */}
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
            alignItems: { xs: "stretch", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={800} color="#101B3C">
              All Courses
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your academy course catalogue.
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
              placeholder="Search course or code..."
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

            <FormControl size="small" sx={{ minWidth: 135 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={status}
                label="Status"
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPagination((previous) => ({
                    ...previous,
                    page: 1,
                  }));
                }}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="INACTIVE">Inactive</MenuItem>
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
                  "COURSE",
                  "CODE",
                  "DURATION",
                  "FEES",
                  "STATUS",
                  "CREATED",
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
                      Loading courses...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : courses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <BookOpen size={35} color="#94A3B8" />
                    <Typography fontWeight={700} mt={1}>
                      No courses found
                    </Typography>
                    <Typography color="text.secondary" variant="body2">
                      Add a course or change your search filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                courses.map((course) => (
                  <TableRow
                    key={course.id}
                    hover
                    sx={{ "&:last-child td": { borderBottom: 0 } }}
                  >
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography fontWeight={700} color="#101B3C">
                        {course.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: "block",
                          maxWidth: 250,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {course.description || "No description"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={course.code}
                        size="small"
                        sx={{
                          bgcolor: "#EFF4FF",
                          color: "#2563EB",
                          fontWeight: 700,
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      <Stack direction="row" alignItems="center" spacing={0.8}>
                        <Clock3 size={15} color="#64748B" />
                        <Typography variant="body2">
                          {formatDuration(course)}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                      {currencyFormatter.format(Number(course.fees))}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={course.isActive ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: course.isActive ? "#EAF8EF" : "#FFF1F0",
                          color: course.isActive ? "#15803D" : "#DC2626",
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {new Date(course.createdAt).toLocaleDateString("en-IN")}
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <Tooltip title="Edit course">
                          <IconButton
                            size="small"
                            onClick={() => openEditDialog(course)}
                            sx={{ color: "#2563EB" }}
                          >
                            <Edit3 size={17} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip
                          title={
                            course.isActive
                              ? "Deactivate course"
                              : "Activate course"
                          }
                        >
                          <Switch
                            size="small"
                            checked={course.isActive}
                            onChange={() => handleStatusChange(course)}
                            inputProps={{
                              "aria-label": `Change status for ${course.name}`,
                            }}
                          />
                        </Tooltip>
                      </Stack>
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
            setPagination({
              ...pagination,
              page: 1,
              limit: Number(event.target.value),
            })
          }
        />
      </Card>

      {/* Add / Edit Course Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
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
          {selectedCourse ? "Edit Course" : "Add New Course"}

          <IconButton onClick={closeDialog} disabled={saving}>
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2.5}>
            <TextField
              label="Course Name"
              required
              fullWidth
              value={form.name}
              onChange={(event) =>
                handleFormChange("name", event.target.value)
              }
              error={!!errors.name}
              helperText={errors.name}
              placeholder="e.g. Full Stack Web Development"
            />

            <TextField
              label="Course Code"
              required
              fullWidth
              value={form.code}
              onChange={(event) =>
                handleFormChange("code", event.target.value.toUpperCase())
              }
              error={!!errors.code}
              helperText={errors.code}
              placeholder="e.g. FSWD-001"
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={3}
              value={form.description}
              onChange={(event) =>
                handleFormChange("description", event.target.value)
              }
              error={!!errors.description}
              helperText={errors.description || "Optional course description"}
            />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              <TextField
                label="Duration"
                required
                type="number"
                value={form.duration}
                onChange={(event) =>
                  handleFormChange("duration", event.target.value)
                }
                error={!!errors.duration}
                helperText={errors.duration}
                slotProps={{
                  htmlInput: { min: 1, max: 1200 },
                }}
              />

              <FormControl fullWidth>
                <InputLabel>Duration Unit</InputLabel>
                <Select
                  value={form.durationUnit}
                  label="Duration Unit"
                  onChange={(event) =>
                    handleFormChange(
                      "durationUnit",
                      event.target.value as DurationUnit
                    )
                  }
                >
                  <MenuItem value="DAYS">Days</MenuItem>
                  <MenuItem value="WEEKS">Weeks</MenuItem>
                  <MenuItem value="MONTHS">Months</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TextField
              label="Course Fees (INR)"
              required
              type="number"
              fullWidth
              value={form.fees}
              onChange={(event) =>
                handleFormChange("fees", event.target.value)
              }
              error={!!errors.fees}
              helperText={errors.fees}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <IndianRupee size={17} />
                    </InputAdornment>
                  ),
                },
                htmlInput: { min: 0, step: "0.01" },
              }}
            />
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
            disabled={saving}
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
            ) : selectedCourse ? (
              "Update Course"
            ) : (
              "Create Course"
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