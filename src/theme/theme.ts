"use client";

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#2563EB",
      dark: "#101B3C",
    },
    secondary: {
      main: "#38BDF8",
    },
    background: {
      default: "#F4F7FC",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#101B3C",
      secondary: "#64748B",
    },
  },

  typography: {
    fontFamily: "Inter, Arial, sans-serif",
  },

  shape: {
    borderRadius: 10,
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
  },
});

export default theme;