"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Filter,
  RefreshCw,
  Save,
  Search,
  Users,
  XCircle,
  GraduationCap,
  BookOpen,
  CalendarCheck,
} from "lucide-react";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

interface Course {
  id: string;
  name: string;
  code: string;
}

interface Batch {
  id: string;
  name: string;
  code: string;
  courseId?: string;
  course?: Course;
}

interface Student {
  id: string;
  studentId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
}

interface AttendanceRecord {
  id: string;
  status: AttendanceStatus;
  remarks: string | null;
  attendanceDate: string;
  markedAt: string;
}

interface AttendanceStudent {
  enrollmentId: string;
  student: Student;
  attendance: AttendanceRecord | null;
}

interface HistoryRecord {
  id: string;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks: string | null;
  studentBatch: {
    student: Student;
  };
  markedBy?: {
    firstName: string;
    lastName: string;
  };
}

interface AttendanceHistoryResponse {
  attendance: HistoryRecord[];
  statistics: {
    total: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    attendancePercentage: number;
  };
  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  };
}

interface AttendanceFormRecord {
  enrollmentId: string;
  status: AttendanceStatus;
  remarks: string;
}

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  label: string;
}[] = [
  { value: "PRESENT", label: "Present" },
  { value: "ABSENT", label: "Absent" },
  { value: "LATE", label: "Late" },
  { value: "EXCUSED", label: "Excused" },
];

const COLORS = {
  navy: "#101B3C",
  blue: "#2563EB",
  background: "#F4F7FC",
  border: "#E7ECF4",
  muted: "#64748B",
  green: "#16A34A",
  red: "#DC2626",
  orange: "#D97706",
  cyan: "#0284C7",
};

const getToday = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getStatusColor = (status: AttendanceStatus) => {
  switch (status) {
    case "PRESENT":
      return "success";
    case "ABSENT":
      return "error";
    case "LATE":
      return "warning";
    case "EXCUSED":
      return "info";
    default:
      return "default";
  }
};

const getStatusStyles = (status: AttendanceStatus) => {
  switch (status) {
    case "PRESENT":
      return {
        color: "#15803D",
        backgroundColor: "#DCFCE7",
        borderColor: "#BBF7D0",
      };
    case "ABSENT":
      return {
        color: "#B91C1C",
        backgroundColor: "#FEE2E2",
        borderColor: "#FECACA",
      };
    case "LATE":
      return {
        color: "#B45309",
        backgroundColor: "#FEF3C7",
        borderColor: "#FDE68A",
      };
    case "EXCUSED":
      return {
        color: "#0369A1",
        backgroundColor: "#E0F2FE",
        borderColor: "#BAE6FD",
      };
  }
};

const panelSx = {
  border: `1px solid ${COLORS.border}`,
  borderRadius: "18px",
  boxShadow: "0 4px 18px rgba(15, 23, 42, 0.035)",
  backgroundColor: "#FFFFFF",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "11px",
    backgroundColor: "#FFFFFF",
  },
  "& .MuiInputLabel-root": {
    fontWeight: 500,
  },
};

const tableHeadSx = {
  backgroundColor: "#F8FAFC",
  "& .MuiTableCell-root": {
    color: "#475569",
    fontWeight: 700,
    fontSize: "0.8rem",
    whiteSpace: "nowrap",
    borderBottom: `1px solid ${COLORS.border}`,
  },
};

export default function AdminAttendancePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(getToday());

  const [students, setStudents] = useState<AttendanceStudent[]>([]);
  const [attendanceForm, setAttendanceForm] = useState<
    AttendanceFormRecord[]
  >([]);

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);

  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [historyStats, setHistoryStats] =
    useState<AttendanceHistoryResponse["statistics"] | null>(null);

  const [historyFromDate, setHistoryFromDate] = useState("");
  const [historyToDate, setHistoryToDate] = useState("");
  const [historyStatus, setHistoryStatus] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);

  const [activeTab, setActiveTab] = useState<"mark" | "history">("mark");

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const notify = (
    message: string,
    severity: "success" | "error" = "success"
  ) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const fetchCourses = useCallback(async () => {
    try {
      setLoadingCourses(true);

      const response = await fetch("/api/admin/courses?limit=100");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch courses.");
      }

      setCourses(data.courses ?? []);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Failed to fetch courses.",
        "error"
      );
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  const fetchBatches = useCallback(async () => {
    try {
      setLoadingBatches(true);

      const response = await fetch("/api/admin/batches?limit=100");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch batches.");
      }

      setBatches(data.batches ?? []);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Failed to fetch batches.",
        "error"
      );
    } finally {
      setLoadingBatches(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
    fetchBatches();
  }, [fetchCourses, fetchBatches]);

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const courseId = batch.courseId ?? batch.course?.id;
      return courseId === selectedCourse;
    });
  }, [batches, selectedCourse]);

  const fetchAttendance = useCallback(async () => {
    if (!selectedBatch || !attendanceDate) {
      setStudents([]);
      setAttendanceForm([]);
      return;
    }

    try {
      setLoadingStudents(true);

      const response = await fetch(
        `/api/admin/batches/${selectedBatch}/attendance?date=${attendanceDate}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch attendance.");
      }

      const fetchedStudents: AttendanceStudent[] = data.students ?? [];

      setStudents(fetchedStudents);

      setAttendanceForm(
        fetchedStudents.map((item) => ({
          enrollmentId: item.enrollmentId,
          status: item.attendance?.status ?? "PRESENT",
          remarks: item.attendance?.remarks ?? "",
        }))
      );
    } catch (error) {
      setStudents([]);
      setAttendanceForm([]);

      notify(
        error instanceof Error
          ? error.message
          : "Failed to fetch attendance.",
        "error"
      );
    } finally {
      setLoadingStudents(false);
    }
  }, [selectedBatch, attendanceDate]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const updateAttendance = (
    enrollmentId: string,
    field: "status" | "remarks",
    value: string
  ) => {
    setAttendanceForm((previous) =>
      previous.map((item) =>
        item.enrollmentId === enrollmentId
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  const markAll = (status: AttendanceStatus) => {
    setAttendanceForm((previous) =>
      previous.map((item) => ({
        ...item,
        status,
      }))
    );
  };

  const summary = useMemo(() => {
    return {
      total: attendanceForm.length,
      present: attendanceForm.filter(
        (item) => item.status === "PRESENT"
      ).length,
      absent: attendanceForm.filter(
        (item) => item.status === "ABSENT"
      ).length,
      late: attendanceForm.filter(
        (item) => item.status === "LATE"
      ).length,
      excused: attendanceForm.filter(
        (item) => item.status === "EXCUSED"
      ).length,
    };
  }, [attendanceForm]);

  const markedCount = students.filter(
    (item) => item.attendance !== null
  ).length;

  const fetchHistory = useCallback(async () => {
    if (!selectedBatch) {
      setHistory([]);
      setHistoryStats(null);
      return;
    }

    try {
      setHistoryLoading(true);

      const params = new URLSearchParams({
        page: String(historyPage),
        limit: "20",
      });

      if (historyFromDate) {
        params.set("fromDate", historyFromDate);
      }

      if (historyToDate) {
        params.set("toDate", historyToDate);
      }

      if (historyStatus) {
        params.set("status", historyStatus);
      }

      if (historySearch.trim()) {
        params.set("search", historySearch.trim());
      }

      const response = await fetch(
        `/api/admin/batches/${selectedBatch}/attendance/history?${params.toString()}`
      );

      const data: AttendanceHistoryResponse & {
        success: boolean;
        message?: string;
      } = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch history.");
      }

      setHistory(data.attendance ?? []);
      setHistoryStats(data.statistics ?? null);
      setHistoryTotalPages(data.pagination?.totalPages ?? 1);
    } catch (error) {
      setHistory([]);
      setHistoryStats(null);

      notify(
        error instanceof Error
          ? error.message
          : "Failed to fetch attendance history.",
        "error"
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [
    selectedBatch,
    historyPage,
    historyFromDate,
    historyToDate,
    historyStatus,
    historySearch,
  ]);

  useEffect(() => {
    if (activeTab === "history") {
      fetchHistory();
    }
  }, [activeTab, fetchHistory]);

  const saveAttendance = async () => {
    if (!selectedBatch) {
      notify("Please select a batch.", "error");
      return;
    }

    if (!attendanceForm.length) {
      notify("No enrolled students found.", "error");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `/api/admin/batches/${selectedBatch}/attendance`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            date: attendanceDate,
            records: attendanceForm.map((item) => ({
              enrollmentId: item.enrollmentId,
              status: item.status,
              remarks: item.remarks.trim() || null,
            })),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save attendance.");
      }

      notify("Attendance saved successfully.");

      await fetchAttendance();

      if (activeTab === "history") {
        await fetchHistory();
      }
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Failed to save attendance.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedBatchDetails = batches.find(
    (batch) => batch.id === selectedBatch
  );

  const formatDate = (date: string) => {
    if (!date) return "";

    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;
  };

  const summaryCards = [
    {
      label: "Total Students",
      value: summary.total,
      icon: <Users size={22} />,
      color: COLORS.blue,
      background: "#EFF6FF",
    },
    {
      label: "Present",
      value: summary.present,
      icon: <CheckCircle2 size={22} />,
      color: COLORS.green,
      background: "#F0FDF4",
    },
    {
      label: "Absent",
      value: summary.absent,
      icon: <XCircle size={22} />,
      color: COLORS.red,
      background: "#FEF2F2",
    },
    {
      label: "Late",
      value: summary.late,
      icon: <Clock size={22} />,
      color: COLORS.orange,
      background: "#FFFBEB",
    },
    {
      label: "Excused",
      value: summary.excused,
      icon: <ClipboardCheck size={22} />,
      color: COLORS.cyan,
      background: "#F0F9FF",
    },
  ];

  return (
    <Box
      sx={{
        minHeight: "100%",
        backgroundColor: COLORS.background,
        p: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      {/* Page Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1.2}>
            <Box
              sx={{
                width: 43,
                height: 43,
                borderRadius: "12px",
                backgroundColor: "#E8F0FF",
                color: COLORS.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CalendarCheck size={23} />
            </Box>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: COLORS.navy,
                fontSize: { xs: "1.55rem", sm: "2rem" },
                letterSpacing: "-0.7px",
              }}
            >
              Attendance Management
            </Typography>
          </Stack>

          <Typography
            color="text.secondary"
            sx={{ mt: 1, ml: { xs: 0, sm: 0.5 } }}
          >
            Manage daily attendance and track student participation.
          </Typography>
        </Box>

        <Chip
          icon={<ClipboardCheck size={16} />}
          label="Attendance Module"
          variant="outlined"
          sx={{
            height: 36,
            borderRadius: "10px",
            color: COLORS.blue,
            borderColor: "#BFDBFE",
            backgroundColor: "#EFF6FF",
            fontWeight: 600,
            "& .MuiChip-icon": { color: COLORS.blue },
          }}
        />
      </Stack>

      {/* Tabs */}
      <Box
        sx={{
          display: "flex",
          gap: 1,
          borderBottom: `1px solid ${COLORS.border}`,
          mb: 3,
          overflowX: "auto",
        }}
      >
        <Button
          onClick={() => setActiveTab("mark")}
          variant={activeTab === "mark" ? "contained" : "text"}
          startIcon={<ClipboardCheck size={17} />}
          sx={{
            px: 2,
            py: 1.2,
            borderRadius: "10px 10px 0 0",
            whiteSpace: "nowrap",
            fontWeight: 700,
            boxShadow: activeTab === "mark" ? "0 3px 8px #2563EB30" : "none",
          }}
        >
          Mark Attendance
        </Button>

        <Button
          onClick={() => setActiveTab("history")}
          variant={activeTab === "history" ? "contained" : "text"}
          startIcon={<CalendarDays size={17} />}
          sx={{
            px: 2,
            py: 1.2,
            borderRadius: "10px 10px 0 0",
            whiteSpace: "nowrap",
            fontWeight: 700,
            boxShadow:
              activeTab === "history" ? "0 3px 8px #2563EB30" : "none",
          }}
        >
          Attendance History
        </Button>
      </Box>

      {/* Selection Panel */}
      <Card sx={{ ...panelSx, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ mb: 2 }}
          >
            <Filter size={18} color={COLORS.blue} />
            <Typography fontWeight={750} color={COLORS.navy}>
              Attendance Selection
            </Typography>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                xl: "1.3fr 1.3fr 1fr auto",
              },
              gap: 2,
              alignItems: "center",
            }}
          >
            <FormControl fullWidth sx={inputSx}>
              <InputLabel>Course</InputLabel>

              <Select
                value={selectedCourse}
                label="Course"
                disabled={loadingCourses}
                renderValue={(value) => {
                  const course = courses.find((item) => item.id === value);
                  return course
                    ? `${course.name} (${course.code})`
                    : "";
                }}
                onChange={(event) => {
                  setSelectedCourse(event.target.value);
                  setSelectedBatch("");
                  setStudents([]);
                  setAttendanceForm([]);
                  setHistory([]);
                }}
              >
                {courses.map((course) => (
                  <MenuItem key={course.id} value={course.id}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={600}>
                        {course.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {course.code}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={inputSx}>
              <InputLabel>Batch</InputLabel>

              <Select
                value={selectedBatch}
                label="Batch"
                disabled={!selectedCourse || loadingBatches}
                renderValue={(value) => {
                  const batch = filteredBatches.find(
                    (item) => item.id === value
                  );
                  return batch ? `${batch.name} (${batch.code})` : "";
                }}
                onChange={(event) => {
                  setSelectedBatch(event.target.value);
                  setHistoryPage(1);
                  setHistory([]);
                }}
              >
                {filteredBatches.map((batch) => (
                  <MenuItem key={batch.id} value={batch.id}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={600}>
                        {batch.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {batch.code}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Attendance Date"
              type="date"
              value={attendanceDate}
              onChange={(event) => setAttendanceDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
              disabled={!selectedBatch}
              sx={inputSx}
            />

            <Button
              variant="outlined"
              startIcon={<RefreshCw size={17} />}
              onClick={() => {
                if (activeTab === "mark") {
                  fetchAttendance();
                } else {
                  fetchHistory();
                }
              }}
              disabled={!selectedBatch}
              sx={{
                minHeight: 56,
                borderRadius: "11px",
                px: 2.5,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Refresh
            </Button>
          </Box>
        </CardContent>
      </Card>

      {!selectedBatch ? (
        <Paper
          sx={{
            ...panelSx,
            py: { xs: 6, md: 9 },
            px: 2,
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: "22px",
              backgroundColor: "#EFF6FF",
              color: COLORS.blue,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 2.5,
            }}
          >
            <GraduationCap size={36} />
          </Box>

          <Typography
            variant="h6"
            fontWeight={800}
            color={COLORS.navy}
            sx={{ mb: 1 }}
          >
            Select a course and batch
          </Typography>

          <Typography color="text.secondary" variant="body2">
            Choose a course and batch above to manage student attendance.
          </Typography>
        </Paper>
      ) : activeTab === "mark" ? (
        <>
          {/* Summary Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(3, minmax(0, 1fr))",
                lg: "repeat(5, minmax(0, 1fr))",
              },
              gap: 2,
              mb: 3,
            }}
          >
            {summaryCards.map((item) => (
              <Card
                key={item.label}
                sx={{
                  ...panelSx,
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
                  },
                }}
              >
                <CardContent sx={{ p: 2.2 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={1}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={500}
                        noWrap
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        variant="h4"
                        fontWeight={800}
                        color={COLORS.navy}
                        sx={{ mt: 0.6 }}
                      >
                        {item.value}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 43,
                        height: 43,
                        minWidth: 43,
                        borderRadius: "13px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: item.color,
                        backgroundColor: item.background,
                      }}
                    >
                      {item.icon}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* Student Attendance */}
          <Card sx={panelSx}>
            <CardContent sx={{ p: { xs: 2, md: 2.8 } }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", md: "center" }}
                spacing={2}
                sx={{ mb: 2.5 }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="h6"
                    fontWeight={800}
                    color={COLORS.navy}
                  >
                    Student Attendance
                  </Typography>

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.8}
                    sx={{ mt: 0.8, flexWrap: "wrap" }}
                  >
                    <BookOpen size={15} color={COLORS.muted} />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {selectedBatchDetails?.name}
                    </Typography>

                    <Typography color="text.disabled">·</Typography>

                    <CalendarDays size={15} color={COLORS.muted} />

                    <Typography variant="body2" color="text.secondary">
                      {formatDate(attendanceDate)}
                    </Typography>
                  </Stack>

                  {!loadingStudents && (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`Previously marked: ${markedCount}/${students.length}`}
                      sx={{
                        mt: 1.2,
                        borderColor: COLORS.border,
                        color: COLORS.muted,
                        backgroundColor: "#F8FAFC",
                      }}
                    />
                  )}
                </Box>

                <Stack
                  direction="row"
                  spacing={1}
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    startIcon={<CheckCircle2 size={16} />}
                    onClick={() => markAll("PRESENT")}
                    disabled={!students.length || loadingStudents || saving}
                    sx={{
                      borderRadius: "9px",
                      fontWeight: 700,
                      px: 1.6,
                    }}
                  >
                    All Present
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<XCircle size={16} />}
                    onClick={() => markAll("ABSENT")}
                    disabled={!students.length || loadingStudents || saving}
                    sx={{
                      borderRadius: "9px",
                      fontWeight: 700,
                      px: 1.6,
                    }}
                  >
                    All Absent
                  </Button>
                </Stack>
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {loadingStudents ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    py: 8,
                    gap: 2,
                  }}
                >
                  <CircularProgress size={32} />
                  <Typography variant="body2" color="text.secondary">
                    Loading students...
                  </Typography>
                </Box>
              ) : students.length === 0 ? (
                <Box
                  sx={{
                    py: 6,
                    textAlign: "center",
                    backgroundColor: "#F8FAFC",
                    borderRadius: 3,
                  }}
                >
                  <Users size={32} color={COLORS.muted} />

                  <Typography fontWeight={700} sx={{ mt: 1.5 }}>
                    No students found
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    No active students are enrolled in this batch.
                  </Typography>
                </Box>
              ) : (
                <>
                  <TableContainer
                    sx={{
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: "12px",
                      overflowX: "auto",
                    }}
                  >
                    <Table
                      sx={{
                        minWidth: 760,
                        "& .MuiTableBody-root .MuiTableRow-root:hover": {
                          backgroundColor: "#F8FAFC",
                        },
                        "& .MuiTableCell-root": {
                          borderBottom: `1px solid ${COLORS.border}`,
                          py: 1.8,
                        },
                      }}
                    >
                      <TableHead sx={tableHeadSx}>
                        <TableRow>
                          <TableCell width={55}>#</TableCell>
                          <TableCell>Student</TableCell>
                          <TableCell>Student ID</TableCell>
                          <TableCell width={180}>Status</TableCell>
                          <TableCell width={280}>Remarks</TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {students.map((item, index) => {
                          const formItem = attendanceForm.find(
                            (record) =>
                              record.enrollmentId === item.enrollmentId
                          );

                          if (!formItem) return null;

                          return (
                            <TableRow key={item.enrollmentId}>
                              <TableCell>
                                <Typography
                                  variant="body2"
                                  fontWeight={600}
                                  color="text.secondary"
                                >
                                  {index + 1}
                                </Typography>
                              </TableCell>

                              <TableCell>
                                <Typography
                                  fontWeight={700}
                                  color={COLORS.navy}
                                >
                                  {item.student.firstName}{" "}
                                  {item.student.lastName}
                                </Typography>

                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {item.student.email}
                                </Typography>
                              </TableCell>

                              <TableCell>
                                <Chip
                                  label={item.student.studentId ?? "N/A"}
                                  size="small"
                                  variant="outlined"
                                  sx={{
                                    borderRadius: "7px",
                                    fontWeight: 600,
                                    borderColor: "#CBD5E1",
                                    backgroundColor: "#F8FAFC",
                                  }}
                                />
                              </TableCell>

                              <TableCell>
                                <FormControl fullWidth size="small">
                                  <Select
                                    value={formItem.status}
                                    onChange={(event) =>
                                      updateAttendance(
                                        item.enrollmentId,
                                        "status",
                                        event.target.value
                                      )
                                    }
                                    disabled={saving}
                                    sx={{
                                      borderRadius: "9px",
                                      fontWeight: 700,
                                      fontSize: "0.875rem",
                                      ...getStatusStyles(formItem.status),
                                      "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor:
                                          getStatusStyles(formItem.status)
                                            .borderColor,
                                      },
                                      "&:hover .MuiOutlinedInput-notchedOutline":
                                        {
                                          borderColor:
                                            getStatusStyles(formItem.status)
                                              .color,
                                        },
                                    }}
                                  >
                                    {STATUS_OPTIONS.map((option) => (
                                      <MenuItem
                                        key={option.value}
                                        value={option.value}
                                      >
                                        {option.label}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </TableCell>

                              <TableCell>
                                <TextField
                                  size="small"
                                  fullWidth
                                  placeholder="Add optional remarks..."
                                  value={formItem.remarks}
                                  disabled={saving}
                                  onChange={(event) =>
                                    updateAttendance(
                                      item.enrollmentId,
                                      "remarks",
                                      event.target.value
                                    )
                                  }
                                  inputProps={{ maxLength: 500 }}
                                  sx={inputSx}
                                />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "stretch", sm: "center" }}
                    spacing={2}
                    sx={{ mt: 2.5 }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Showing{" "}
                      <strong>{students.length}</strong> enrolled students
                    </Typography>

                    <Button
                      variant="contained"
                      size="large"
                      startIcon={
                        saving ? (
                          <CircularProgress size={17} color="inherit" />
                        ) : (
                          <Save size={18} />
                        )
                      }
                      onClick={saveAttendance}
                      disabled={saving || !students.length}
                      sx={{
                        minHeight: 46,
                        borderRadius: "10px",
                        px: 3,
                        fontWeight: 700,
                        boxShadow: "0 4px 10px rgba(37, 99, 235, 0.2)",
                      }}
                    >
                      {saving ? "Saving Attendance..." : "Save Attendance"}
                    </Button>
                  </Stack>
                </>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* History Filters */}
          <Card sx={{ ...panelSx, mb: 3 }}>
            <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2.5 }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "10px",
                    backgroundColor: "#EFF6FF",
                    color: COLORS.blue,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Filter size={18} />
                </Box>

                <Box>
                  <Typography fontWeight={800} color={COLORS.navy}>
                    Attendance History Filters
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    Filter records by date, status or student.
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                    lg: "repeat(5, minmax(0, 1fr))",
                  },
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <TextField
                  label="From Date"
                  type="date"
                  value={historyFromDate}
                  onChange={(event) => {
                    setHistoryFromDate(event.target.value);
                    setHistoryPage(1);
                  }}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  sx={inputSx}
                />

                <TextField
                  label="To Date"
                  type="date"
                  value={historyToDate}
                  onChange={(event) => {
                    setHistoryToDate(event.target.value);
                    setHistoryPage(1);
                  }}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  sx={inputSx}
                />

                <FormControl fullWidth sx={inputSx}>
                  <InputLabel>Status</InputLabel>

                  <Select
                    value={historyStatus}
                    label="Status"
                    onChange={(event) => {
                      setHistoryStatus(event.target.value);
                      setHistoryPage(1);
                    }}
                  >
                    <MenuItem value="">All Statuses</MenuItem>

                    {STATUS_OPTIONS.map((option) => (
                      <MenuItem
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Search Student"
                  placeholder="Name or Student ID"
                  value={historySearch}
                  onChange={(event) => {
                    setHistorySearch(event.target.value);
                    setHistoryPage(1);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={17} color={COLORS.muted} />
                      </InputAdornment>
                    ),
                  }}
                  fullWidth
                  sx={inputSx}
                />

                <Button
                  variant="contained"
                  startIcon={<Filter size={17} />}
                  onClick={() => {
                    setHistoryPage(1);
                    fetchHistory();
                  }}
                  sx={{
                    minHeight: 56,
                    borderRadius: "10px",
                    fontWeight: 700,
                  }}
                >
                  Apply Filters
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* History Statistics */}
          {historyStats && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, minmax(0, 1fr))",
                  sm: "repeat(3, minmax(0, 1fr))",
                  lg: "repeat(5, minmax(0, 1fr))",
                },
                gap: 2,
                mb: 3,
              }}
            >
              {[
                {
                  label: "Total Records",
                  value: historyStats.total,
                  color: COLORS.blue,
                },
                {
                  label: "Present",
                  value: historyStats.present,
                  color: COLORS.green,
                },
                {
                  label: "Absent",
                  value: historyStats.absent,
                  color: COLORS.red,
                },
                {
                  label: "Late",
                  value: historyStats.late,
                  color: COLORS.orange,
                },
                {
                  label: "Attendance %",
                  value: `${historyStats.attendancePercentage}%`,
                  color: COLORS.cyan,
                },
              ].map((item) => (
                <Card key={item.label} sx={panelSx}>
                  <CardContent sx={{ p: 2.2 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      fontWeight={500}
                    >
                      {item.label}
                    </Typography>

                    <Typography
                      variant="h4"
                      fontWeight={800}
                      sx={{ mt: 0.5, color: item.color }}
                    >
                      {item.value}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          {/* History Table */}
          <Card sx={panelSx}>
            <CardContent sx={{ p: { xs: 2, md: 2.8 } }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1}
                sx={{ mb: 2.5 }}
              >
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={800}
                    color={COLORS.navy}
                  >
                    Attendance Records
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    View and review previously marked attendance.
                  </Typography>
                </Box>

                <Chip
                  icon={<CalendarDays size={15} />}
                  label={`${history.length} records`}
                  size="small"
                  sx={{
                    backgroundColor: "#EFF6FF",
                    color: COLORS.blue,
                    fontWeight: 700,
                  }}
                />
              </Stack>

              {historyLoading ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    py: 7,
                    gap: 2,
                  }}
                >
                  <CircularProgress size={32} />
                  <Typography variant="body2" color="text.secondary">
                    Loading attendance history...
                  </Typography>
                </Box>
              ) : history.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  No attendance records found for the selected filters.
                </Alert>
              ) : (
                <TableContainer
                  sx={{
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: "12px",
                    overflowX: "auto",
                  }}
                >
                  <Table
                    sx={{
                      minWidth: 850,
                      "& .MuiTableBody-root .MuiTableRow-root:hover": {
                        backgroundColor: "#F8FAFC",
                      },
                      "& .MuiTableCell-root": {
                        borderBottom: `1px solid ${COLORS.border}`,
                        py: 1.8,
                      },
                    }}
                  >
                    <TableHead sx={tableHeadSx}>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Student</TableCell>
                        <TableCell>Student ID</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Remarks</TableCell>
                        <TableCell>Marked By</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {history.map((record) => {
                        const student = record.studentBatch.student;

                        return (
                          <TableRow key={record.id}>
                            <TableCell>
                              <Typography
                                variant="body2"
                                fontWeight={600}
                                color={COLORS.navy}
                              >
                                {new Date(
                                  record.attendanceDate
                                ).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  timeZone: "UTC",
                                })}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography fontWeight={650}>
                                {student.firstName} {student.lastName}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {student.email}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Chip
                                label={student.studentId ?? "N/A"}
                                size="small"
                                variant="outlined"
                                sx={{
                                  fontWeight: 600,
                                  borderRadius: "7px",
                                }}
                              />
                            </TableCell>

                            <TableCell>
                              <Chip
                                label={
                                  STATUS_OPTIONS.find(
                                    (option) =>
                                      option.value === record.status
                                  )?.label ?? record.status
                                }
                                color={getStatusColor(record.status)}
                                size="small"
                                sx={{ fontWeight: 700 }}
                              />
                            </TableCell>

                            <TableCell>
                              <Typography
                                variant="body2"
                                color={
                                  record.remarks
                                    ? "text.primary"
                                    : "text.disabled"
                                }
                              >
                                {record.remarks || "-"}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography variant="body2">
                                {record.markedBy
                                  ? `${record.markedBy.firstName} ${record.markedBy.lastName}`
                                  : "-"}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {historyTotalPages > 1 && (
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="flex-end"
                  alignItems="center"
                  spacing={2}
                  sx={{ mt: 3 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Page {historyPage} of {historyTotalPages}
                  </Typography>

                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="outlined"
                      disabled={historyPage <= 1 || historyLoading}
                      onClick={() => setHistoryPage((page) => page - 1)}
                      sx={{ borderRadius: "9px" }}
                    >
                      Previous
                    </Button>

                    <Button
                      variant="outlined"
                      disabled={
                        historyPage >= historyTotalPages || historyLoading
                      }
                      onClick={() => setHistoryPage((page) => page + 1)}
                      sx={{ borderRadius: "9px" }}
                    >
                      Next
                    </Button>
                  </Stack>
                </Stack>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((previous) => ({
              ...previous,
              open: false,
            }))
          }
          sx={{ borderRadius: "10px", boxShadow: 3 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
