import {
  Box,
  Container,
  Paper,
  Typography,
} from "@mui/material";

const values = [
  {
    title: "Practical learning",
    description:
      "Courses focus on applying concepts through guided exercises and practical projects.",
  },
  {
    title: "Structured growth",
    description:
      "Clear learning paths help students progress from fundamentals to advanced skills.",
  },
  {
    title: "Student progress",
    description:
      "The academy platform connects learning, attendance, resources, and progress tracking.",
  },
];

export default function AboutPage() {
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
            color="secondary.main"
            fontWeight={800}
            sx={{
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            About us
          </Typography>

          <Typography
            component="h1"
            sx={{
              mt: 2,
              fontWeight: 900,
              maxWidth: 800,
              lineHeight: 1.1,
              fontSize: {
                xs: "2.5rem",
                md: "3.8rem",
              },
            }}
          >
            Learning built around practical progress.
          </Typography>

          <Typography
            sx={{
              mt: 3,
              maxWidth: 720,
              color: "rgba(255,255,255,0.72)",
              lineHeight: 1.8,
              fontSize: {
                xs: "1rem",
                md: "1.15rem",
              },
            }}
          >
            InfinityBytes Academy brings structured courses,
            learning resources, instructors, and student progress
            together through one connected academy platform.
          </Typography>
        </Container>
      </Box>

      <Box
        component="section"
        sx={{
          py: {
            xs: 8,
            md: 12,
          },
        }}
      >
        <Container maxWidth="lg">
          <Typography
            component="h2"
            sx={{
              textAlign: "center",
              fontWeight: 900,
              fontSize: {
                xs: "2rem",
                md: "3rem",
              },
            }}
          >
            What we believe
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
              mt: 6,
            }}
          >
            {values.map((value) => (
              <Paper
                key={value.title}
                elevation={0}
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 4,
                  p: {
                    xs: 3,
                    md: 4,
                  },
                }}
              >
                <Typography
                  variant="h5"
                  fontWeight={800}
                >
                  {value.title}
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{
                    mt: 1.5,
                    lineHeight: 1.8,
                  }}
                >
                  {value.description}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Container>
      </Box>
    </>
  );
}