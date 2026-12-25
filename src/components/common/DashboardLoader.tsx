import { Box, Typography } from "@mui/material";

export default function DashboardLoader() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#F4F7FC",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background Decoration */}
      <Box
        sx={{
          position: "absolute",
          width: 300,
          height: 300,
          borderRadius: "50%",
          bgcolor: "#2563EB",
          opacity: 0.04,
          filter: "blur(80px)",
          top: "15%",
          left: "15%",
        }}
      />

      <Box
        sx={{
          position: "absolute",
          width: 300,
          height: 300,
          borderRadius: "50%",
          bgcolor: "#38BDF8",
          opacity: 0.05,
          filter: "blur(80px)",
          bottom: "10%",
          right: "10%",
        }}
      />

      {/* Loader Content */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Brand */}
        <Box
          sx={{
            width: 76,
            height: 76,
            borderRadius: 3,
            bgcolor: "#101B3C",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 2.5,
            boxShadow: "0 10px 30px rgba(16, 27, 60, 0.18)",
          }}
        >
          <Typography
            sx={{
              color: "#FFFFFF",
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: -1,
            }}
          >
            IB
            <Box
              component="span"
              sx={{ color: "#38BDF8" }}
            >
              A
            </Box>
          </Typography>
        </Box>

        <Typography
          variant="h5"
          fontWeight={800}
          color="#101B3C"
          letterSpacing={-0.5}
        >
          InfinityBytes Academy
        </Typography>

        <Typography
          fontSize={13}
          color="#64748B"
          mt={0.7}
        >
          Management System
        </Typography>

        {/* Animated Loader */}
        <Box
          sx={{
            position: "relative",
            width: 48,
            height: 48,
            mt: 4,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "3px solid #DBEAFE",
            }}
          />

          <Box
            sx={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "3px solid transparent",
              borderTopColor: "#2563EB",
              borderRightColor: "#38BDF8",
              animation: "loaderSpin 1s linear infinite",
              "@keyframes loaderSpin": {
                "0%": { transform: "rotate(0deg)" },
                "100%": { transform: "rotate(360deg)" },
              },
            }}
          />
        </Box>

        <Typography
          fontSize={13}
          fontWeight={600}
          color="#475569"
          mt={2.5}
        >
          Preparing your dashboard...
        </Typography>

        <Typography
          fontSize={11}
          color="#94A3B8"
          mt={0.8}
        >
          Please wait a moment
        </Typography>
      </Box>
    </Box>
  );
}