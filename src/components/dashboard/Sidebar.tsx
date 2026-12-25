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
  Bell,
  Award,
  GraduationCap as AcademyIcon,
  Sparkles,
} from "lucide-react";

import { usePathname, useRouter } from "next/navigation";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const DRAWER_WIDTH = 270;

const adminMenuGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    title: "USER MANAGEMENT",
    items: [
      { label: "Students", path: "/admin/users/students", icon: GraduationCap },
      { label: "Teachers", path: "/admin/users/teachers", icon: Users },
      { label: "Pending Approvals", path: "/admin/users/pending", icon: UserRoundCheck },
    ],
  },
  {
    title: "ACADEMIC",
    items: [
      { label: "Courses", path: "/admin/courses", icon: BookOpen },
      { label: "Batches", path: "/admin/batches", icon: Layers },
      { label: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
    ],
  },
  {
    title: "FINANCE",
    items: [
      { label: "Fees", path: "/admin/fees", icon: Wallet },
      { label: "Payments", path: "/admin/payments", icon: CreditCard },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Reports", path: "/admin/reports", icon: BarChart3 },
      { label: "Settings", path: "/admin/settings", icon: Settings },
    ],
  },
];

const studentMenuGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/student", icon: LayoutDashboard },
    ],
  },
  {
    title: "MY ACADEMY",
    items: [
      { label: "My Profile", path: "/student/profile", icon: UserRound },
      { label: "My Courses", path: "/student/courses", icon: BookOpen },
      { label: "My Batch", path: "/student/batch", icon: Layers },
    ],
  },
  {
    title: "ACADEMIC",
    items: [
      { label: "Attendance", path: "/student/attendance", icon: CalendarCheck },
      { label: "Leave Requests", path: "/student/leaves", icon: ClipboardList },
    ],
  },
  {
    title: "FINANCE",
    items: [
      { label: "Fees & Payments", path: "/student/fees", icon: Wallet },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Referrals", path: "/student/referrals", icon: Users },
      { label: "Announcements", path: "/student/announcements", icon: Bell },
      { label: "Certificates", path: "/student/certificates", icon: Award },
    ],
  },
];

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isStudent = pathname.startsWith("/student");

  const menuGroups = isStudent ? studentMenuGroups : adminMenuGroups;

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
        color: "#FFFFFF",
        background: "linear-gradient(180deg, #101B3C 0%, #111F43 55%, #0D1835 100%)",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          width: 220,
          height: 220,
          borderRadius: "50%",
          background: "rgba(37, 99, 235, 0.10)",
          filter: "blur(55px)",
          top: -100,
          right: -100,
          pointerEvents: "none",
        },
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          px: 2.5,
          py: 2.5,
          minHeight: 88,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 43,
              height: 43,
              borderRadius: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #2563EB, #38BDF8)",
              boxShadow: "0 5px 18px rgba(37,99,235,0.35)",
            }}
          >
            <AcademyIcon size={24} color="#FFFFFF" strokeWidth={2.2} />
          </Box>

          <Box>
            <Typography
              sx={{
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: -0.5,
                lineHeight: 1.3,
              }}
            >
              InfinityBytes
              <Box component="span" sx={{ color: "#38BDF8" }}>
                {" "}Academy
              </Box>
            </Typography>

            <Typography
              sx={{
                mt: 0.4,
                fontSize: 9,
                fontWeight: 700,
                color: "#94A3B8",
                letterSpacing: 1.5,
              }}
            >
              {panelLabel}
            </Typography>
          </Box>
        </Box>

        <Box
          onClick={onClose}
          sx={{
            display: { xs: "flex", md: "none" },
            alignItems: "center",
            justifyContent: "center",
            width: 32,
            height: 32,
            borderRadius: "9px",
            cursor: "pointer",
            color: "#94A3B8",
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: "rgba(255,255,255,0.1)",
              color: "#FFFFFF",
            },
          }}
        >
          <X size={19} />
        </Box>
      </Box>

      {/* Navigation */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          py: 2.5,
          px: 1.5,
          position: "relative",
          zIndex: 1,
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(148,163,184,0.25) transparent",
          "&::-webkit-scrollbar": {
            width: 5,
          },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(148,163,184,0.25)",
            borderRadius: 10,
          },
        }}
      >
        {menuGroups.map((group) => (
          <Box key={group.title} sx={{ mb: 2.8 }}>
            <Typography
              sx={{
                px: 1.5,
                mb: 1,
                fontSize: 10,
                fontWeight: 800,
                color: "#7183A5",
                letterSpacing: 1.5,
              }}
            >
              {group.title}
            </Typography>

            <List disablePadding>
              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  item.path === "/admin" || item.path === "/student"
                    ? pathname === item.path
                    : pathname === item.path ||
                      pathname.startsWith(`${item.path}/`);

                return (
                  <ListItemButton
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    selected={active}
                    sx={{
                      position: "relative",
                      minHeight: 46,
                      px: 1.5,
                      mb: 0.6,
                      borderRadius: "11px",
                      overflow: "hidden",
                      color: active ? "#FFFFFF" : "#A9B7D0",
                      background: active
                        ? "linear-gradient(100deg, #2563EB 0%, #3478F6 100%)"
                        : "transparent",
                      boxShadow: active
                        ? "0 5px 15px rgba(37,99,235,0.25)"
                        : "none",
                      transition: "all 0.22s ease",

                      "&.Mui-selected": {
                        background:
                          "linear-gradient(100deg, #2563EB 0%, #3478F6 100%)",
                        color: "#FFFFFF",
                      },

                      "&.Mui-selected:hover": {
                        background:
                          "linear-gradient(100deg, #3478F6 0%, #4387FF 100%)",
                      },

                      "&:hover": {
                        background: active
                          ? undefined
                          : "rgba(255,255,255,0.075)",
                        color: "#FFFFFF",
                        transform: "translateX(3px)",
                      },

                      "&::before": active
                        ? {
                            content: '""',
                            position: "absolute",
                            left: 0,
                            top: "25%",
                            height: "50%",
                            width: 3,
                            borderRadius: "0 5px 5px 0",
                            background: "#7DD3FC",
                          }
                        : {},
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 37,
                        color: "inherit",
                        "& svg": {
                          width: 19,
                          height: 19,
                          strokeWidth: active ? 2.3 : 1.9,
                        },
                      }}
                    >
                      <Icon />
                    </ListItemIcon>

                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: 13,
                        fontWeight: active ? 700 : 500,
                        letterSpacing: 0.1,
                      }}
                    />

                    {active && (
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          bgcolor: "#BAE6FD",
                          boxShadow: "0 0 8px rgba(186,230,253,0.8)",
                        }}
                      />
                    )}
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Footer */}
      <Box sx={{ position: "relative", zIndex: 1 }}>
        <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

        <Box sx={{ p: 2 }}>
          <Box
            sx={{
              p: 1.6,
              borderRadius: "13px",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.045)",
              display: "flex",
              alignItems: "center",
              gap: 1.3,
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                flexShrink: 0,
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "rgba(56,189,248,0.12)",
                color: "#38BDF8",
              }}
            >
              <Sparkles size={17} />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#E2E8F0",
                }}
              >
                InfinityBytes Academy
              </Typography>

              <Typography
                sx={{
                  mt: 0.3,
                  fontSize: 10,
                  color: "#8293B2",
                }}
              >
                Management System · v1.0
              </Typography>
            </Box>
          </Box>
        </Box>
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
            overflow: "hidden",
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
            overflow: "hidden",
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    </>
  );
}