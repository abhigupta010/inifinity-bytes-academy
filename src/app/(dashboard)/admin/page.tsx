import {
  Box,
  Typography,
  Paper,
} from "@mui/material";

import {
  GraduationCap,
  Users,
  ClipboardCheck,
  BookOpen,
} from "lucide-react";

const dashboardCards = [
  {
    title: "Total Students",
    value: "0",
    icon: GraduationCap,
  },
  {
    title: "Total Teachers",
    value: "0",
    icon: Users,
  },
  {
    title: "Pending Approvals",
    value: "0",
    icon: ClipboardCheck,
  },
  {
    title: "Active Courses",
    value: "0",
    icon: BookOpen,
  },
];

export default function AdminDashboard() {
  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h5"
          fontWeight={800}
          color="#101B3C"
        >
          Dashboard Overview
        </Typography>

        <Typography color="#64748B" fontSize={14} mt={0.5}>
          Monitor your academy's activities and performance.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2.5,
        }}
      >
        {dashboardCards.map((card) => {
          const Icon = card.icon;

          return (
            <Paper
              key={card.title}
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid #E8EDF5",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <Typography
                  fontSize={13}
                  color="#64748B"
                  fontWeight={600}
                >
                  {card.title}
                </Typography>

                <Box
                  sx={{
                    p: 1.2,
                    borderRadius: 2,
                    bgcolor: "#EFF6FF",
                    color: "#2563EB",
                    display: "flex",
                  }}
                >
                  <Icon size={21} />
                </Box>
              </Box>

              <Typography
                variant="h4"
                fontWeight={800}
                color="#101B3C"
              >
                {card.value}
              </Typography>
            </Paper>
          );
        })}
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 3,
          p: 3,
          borderRadius: 3,
          border: "1px solid #E8EDF5",
        }}
      >
        <Typography
          fontSize={17}
          fontWeight={700}
          color="#101B3C"
        >
          Welcome to InfinityBytes Academy
        </Typography>

        <Typography
          fontSize={13}
          color="#64748B"
          mt={1}
        >
          Your academy management dashboard is ready.
          You can manage students, teachers, courses,
          attendance and payments from here.
        </Typography>
      </Paper>
    </Box>
  );
}