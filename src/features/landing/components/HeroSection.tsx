"use client";
import { Box, Typography } from "@mui/material";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
  light?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  centered = true,
  light = false,
}: SectionHeadingProps) {
  return (
    <Box
      sx={{
        maxWidth: 720,
        mx: centered ? "auto" : 0,
        textAlign: centered ? "center" : "left",
        mb: {
          xs: 5,
          md: 7,
        },
      }}
    >
      <Typography
        component="p"
        sx={{
          color: light ? "secondary.main" : "primary.main",
          fontWeight: 800,
          fontSize: "0.8rem",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          mb: 1.5,
        }}
      >
        {eyebrow}
      </Typography>

      <Typography
        component="h2"
        sx={{
          color: light ? "common.white" : "text.primary",
          fontWeight: 800,
          lineHeight: 1.15,
          fontSize: {
            xs: "2rem",
            sm: "2.4rem",
            md: "3rem",
          },
        }}
      >
        {title}
      </Typography>

      <Typography
        color={light ? "rgba(255,255,255,0.72)" : "text.secondary"}
        sx={{
          mt: 2,
          fontSize: {
            xs: "1rem",
            md: "1.1rem",
          },
          lineHeight: 1.8,
        }}
      >
        {description}
      </Typography>
    </Box>
  );
}