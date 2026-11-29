import { Box, Container, Typography } from "@mui/material";

import CoursesSection from "@/features/landing/components/CoursesSection";

export default function CoursesPage() {
  return (
    <>
      <Box
        sx={{
          bgcolor: "#101B3C",
          color: "white",
          py: {
            xs: 7,
            md: 10,
          },
        }}
      >
        <Container maxWidth="lg">
          <Typography
            component="h1"
            sx={{
              fontWeight: 900,
              fontSize: {
                xs: "2.5rem",
                md: "3.8rem",
              },
            }}
          >
            Explore our courses
          </Typography>

          <Typography
            sx={{
              mt: 2,
              maxWidth: 620,
              color: "rgba(255,255,255,0.72)",
              fontSize: {
                xs: "1rem",
                md: "1.15rem",
              },
              lineHeight: 1.8,
            }}
          >
            Discover practical programs designed to help you build
            real-world skills and move confidently toward your goals.
          </Typography>
        </Container>
      </Box>

      <CoursesSection />
    </>
  );
}