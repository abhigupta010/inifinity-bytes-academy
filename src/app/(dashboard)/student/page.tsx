import { Box, Typography, Paper } from "@mui/material";

export default function StudentDashboardPage() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={1}>
        Student Dashboard
      </Typography>

      <Typography color="text.secondary" mb={4}>
        Welcome to InfinityBytes Academy.
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          border: "1px solid #E5EAF2",
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          Welcome!
        </Typography>

        <Typography color="text.secondary" mt={1}>
          Your student dashboard is ready. Your courses, attendance,
          fees, and other details will appear here.
        </Typography>
      </Paper>
    </Box>
  );
}