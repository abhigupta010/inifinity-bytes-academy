
"use client";
import {
  Box,
  Container,
  Paper,
  Typography,
} from "@mui/material";
import SectionHeading from "./HeroSection";
import { howItWorksSteps } from "@/features/data/landing.data";


export default function HowItWorksSection() {
  return (
    <Box
      component="section"
      sx={{
        py: {
          xs: 9,
          md: 13,
        },
        bgcolor: "#101B3C",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: 420,
          height: 420,
          borderRadius: "50%",
          bgcolor: "rgba(56,189,248,0.08)",
          top: -250,
          right: -120,
        }}
      />

      <Container maxWidth="lg" sx={{ position: "relative" }}>
        <SectionHeading
          eyebrow="Simple process"
          title="Start learning in four steps"
          description="Register, receive approval, choose the right program, and begin your learning journey through a single platform."
          light
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              lg: "repeat(4, 1fr)",
            },
            gap: 3,
          }}
        >
          {howItWorksSteps.map((step) => (
            <Paper
              key={step.number}
              elevation={0}
              sx={{
                position: "relative",
                overflow: "hidden",
                bgcolor: "rgba(255,255,255,0.075)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 4,
                color: "white",
                p: {
                  xs: 3,
                  md: 3.5,
                },
                backdropFilter: "blur(8px)",
              }}
            >
              <Typography
                sx={{
                  position: "absolute",
                  top: -7,
                  right: 12,
                  color: "rgba(255,255,255,0.055)",
                  fontSize: "5rem",
                  lineHeight: 1,
                  fontWeight: 900,
                }}
              >
                {step.number}
              </Typography>

              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "primary.main",
                  fontWeight: 800,
                  mb: 3,
                }}
              >
                {step.number}
              </Box>

              <Typography
                variant="h6"
                fontWeight={800}
              >
                {step.title}
              </Typography>

              <Typography
                sx={{
                  mt: 1.25,
                  color: "rgba(255,255,255,0.68)",
                  lineHeight: 1.75,
                }}
              >
                {step.description}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Container>
    </Box>
  );
}