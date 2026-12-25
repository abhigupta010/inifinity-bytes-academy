"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
} from "@mui/material";

import {
  Menu as MenuIcon,
  Bell,
  LogOut,
  UserRound,
} from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
}

interface UserProfile {
  firstName: string;
  lastName: string;
  name: string;
  role: string;
  studentId: string | null;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [user, setUser] = useState<UserProfile | null>(null);

  const menuOpen = Boolean(anchorEl);

  const isStudent = pathname.startsWith("/student");

  const dashboardTitle = isStudent
    ? "Student Dashboard"
    : "Admin Dashboard";

  const profileName = isStudent
    ? user?.name || "Student"
    : "Academy Admin";

  const profileRole = isStudent
    ? "Student"
    : "Administrator";

  const profileInitials = isStudent
    ? user
      ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
      : "ST"
    : "AA";

  // Fetch logged-in user details
  useEffect(() => {
    if (!isStudent) return;

    const fetchUser = async () => {
      try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
          throw new Error("Unable to fetch user details");
        }

        const result = await response.json();

        if (result.success && result.user) {
          setUser({
            firstName: result.user.firstName,
            lastName: result.user.lastName,
            name:
              result.user.name ||
              `${result.user.firstName} ${result.user.lastName}`,
            role: result.user.role,
            studentId: result.user.studentId ?? null,
          });
        }
      } catch (error) {
        console.error("Header user fetch error:", error);
      }
    };

    fetchUser();
  }, [isStudent]);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleProfile = () => {
    setAnchorEl(null);

    router.push(
      isStudent ? "/student/profile" : "/admin/profile"
    );
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "#FFFFFF",
        color: "#101B3C",
        borderBottom: "1px solid #E5EAF2",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "76px !important",
          px: { xs: 2, md: 3 },
        }}
      >
        {/* Mobile Menu */}
        <IconButton
          onClick={onMenuClick}
          sx={{
            display: { xs: "flex", md: "none" },
            mr: 1.5,
            color: "#101B3C",
          }}
        >
          <MenuIcon size={22} />
        </IconButton>

        {/* Page Title */}
        <Box sx={{ flex: 1 }}>
          <Typography
            fontSize={{ xs: 17, md: 20 }}
            fontWeight={700}
          >
            {dashboardTitle}
          </Typography>

          <Typography
            fontSize={12}
            color="#64748B"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            Welcome to InfinityBytes Academy Management System
          </Typography>
        </Box>

        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton sx={{ mr: 1, color: "#64748B" }}>
            <Bell size={20} />
          </IconButton>
        </Tooltip>

        {/* Profile */}
        <Box
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.2,
            cursor: "pointer",
            borderRadius: 2,
            p: 0.8,
            "&:hover": {
              bgcolor: "#F4F7FC",
            },
          }}
        >
          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "#2563EB",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {profileInitials}
          </Avatar>

          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography fontSize={13} fontWeight={700}>
              {profileName}
            </Typography>

            {isStudent && user?.studentId && (
              <Typography
                fontSize={10}
                fontWeight={600}
                color="#2563EB"
              >
                {user.studentId}
              </Typography>
            )}

            <Typography fontSize={11} color="#64748B">
              {profileRole}
            </Typography>
          </Box>
        </Box>

        {/* Profile Menu */}
        <Menu
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
        >
          <MenuItem onClick={handleProfile}>
            <UserRound size={17} style={{ marginRight: 10 }} />
            My Profile
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              handleLogout();
            }}
            sx={{ color: "#DC2626" }}
          >
            <LogOut size={17} style={{ marginRight: 10 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}