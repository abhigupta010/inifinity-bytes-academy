"use client";

import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from "@mui/material";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserRoundCheck,
  BookOpen,
  Layers,
  CalendarCheck,
  Wallet,
  CreditCard,
  BarChart3,
  Settings,
  X,
  UserRound,
  ClipboardList,
  FileText,
  Bell,
  Award,
  CalendarDays,
} from "lucide-react";

import { usePathname, useRouter } from "next/navigation";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const DRAWER_WIDTH = 260;

const adminMenuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "USER MANAGEMENT",
    items: [
      {
        label: "Students",
        path: "/admin/users/students",
        icon: GraduationCap,
      },
      {
        label: "Teachers",
        path: "/admin/users/teachers",
        icon: Users,
      },
      {
        label: "Pending Approvals",
        path: "/admin/users/pending",
        icon: UserRoundCheck,
      },
    ],
  },
  {
    title: "ACADEMIC",
    items: [
      {
        label: "Courses",
        path: "/admin/courses",
        icon: BookOpen,
      },
      {
        label: "Batches",
        path: "/admin/batches",
        icon: Layers,
      },
      {
        label: "Attendance",
        path: "/admin/attendance",
        icon: CalendarCheck,
      },
    ],
  },
  {
    title: "FINANCE",
    items: [
      {
        label: "Fees",
        path: "/admin/fees",
        icon: Wallet,
      },
      {
        label: "Payments",
        path: "/admin/payments",
        icon: CreditCard,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        label: "Reports",
        path: "/admin/reports",
        icon: BarChart3,
      },
      {
        label: "Settings",
        path: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

const studentMenuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        path: "/student",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "MY ACADEMY",
    items: [
      {
        label: "My Profile",
        path: "/student/profile",
        icon: UserRound,
      },
      {
        label: "My Courses",
        path: "/student/courses",
        icon: BookOpen,
      },
      {
        label: "My Batch",
        path: "/student/batch",
        icon: Layers,
      },
    ],
  },
  {
    title: "ACADEMIC",
    items: [
      {
        label: "Attendance",
        path: "/student/attendance",
        icon: CalendarCheck,
      },
      {
        label: "Leave Requests",
        path: "/student/leaves",
        icon: ClipboardList,
      },
    ],
  },
  {
    title: "FINANCE",
    items: [
      {
        label: "Fees & Payments",
        path: "/student/fees",
        icon: Wallet,
      },
    ],
  },
  {
    title: "MORE",
    items: [
      {
        label: "Referrals",
        path: "/student/referrals",
        icon: Users,
      },
      {
        label: "Announcements",
        path: "/student/announcements",
        icon: Bell,
      },
      {
        label: "Certificates",
        path: "/student/certificates",
        icon: Award,
      },
    ],
  },
];

export default function Sidebar({
  mobileOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isStudent = pathname.startsWith("/student");

  const menuGroups = isStudent
    ? studentMenuGroups
    : adminMenuGroups;

  const panelLabel = isStudent
    ? "STUDENT PORTAL"
    : "ADMINISTRATION PANEL";

  const navigate = (path: string) => {
    router.push(path);
    onClose();
  };

  const sidebarContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#101B3C",
        color: "#FFFFFF",
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          height: 76,
          px: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Box>
          <Typography fontSize={21} fontWeight={800}>
            InfinityBytes
            <Box component="span" sx={{ color: "#38BDF8" }}>
              {" "}Academy
            </Box>
          </Typography>

          <Typography
            fontSize={11}
            color="#94A3B8"
            letterSpacing={1.2}
          >
            {panelLabel}
          </Typography>
        </Box>

        <Box
          onClick={onClose}
          sx={{
            display: { xs: "flex", md: "none" },
            cursor: "pointer",
          }}
        >
          <X size={20} />
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: "auto", py: 2 }}>
        {menuGroups.map((group) => (
          <Box key={group.title} sx={{ mb: 2 }}>
            <Typography
              sx={{
                px: 3,
                py: 1,
                fontSize: 10,
                fontWeight: 700,
                color: "#64748B",
                letterSpacing: 1.2,
              }}
            >
              {group.title}
            </Typography>

            <List disablePadding>
              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  item.path === "/admin" ||
                  item.path === "/student"
                    ? pathname === item.path
                    : pathname === item.path ||
                      pathname.startsWith(`${item.path}/`);

                return (
                  <ListItemButton
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    selected={active}
                    sx={{
                      mx: 1.5,
                      mb: 0.5,
                      borderRadius: 2,
                      minHeight: 44,
                      color: active ? "#FFFFFF" : "#A5B4CF",
                      bgcolor: active
                        ? "#2563EB !important"
                        : "transparent",
                      "&:hover": {
                        bgcolor: "rgba(255,255,255,0.08)",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 38,
                        color: "inherit",
                      }}
                    >
                      <Icon size={19} />
                    </ListItemIcon>

                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: 13,
                        fontWeight: active ? 600 : 500,
                      }}
                    />
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

      {/* Footer */}
      <Box sx={{ p: 2.5 }}>
        <Typography fontSize={12} color="#94A3B8">
          InfinityBytes Academy
        </Typography>

        <Typography fontSize={11} color="#64748B">
          {isStudent ? "Student Portal" : "Management System"} v1.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            border: "none",
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Mobile Sidebar */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            border: "none",
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    </>
  );
}