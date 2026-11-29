
"use client";
import { landingStats } from "@/features/data/landing.data";
import {
  Box,
  Container,
  Divider,
  Typography,
} from "@mui/material";


export default function StatsSection() {
  return (
    <Box
      component="section"
      sx={{
        bgcolor: "#101B3C",
        color: "white",
        py: {
          xs: 5,
          md: 6,
        },
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr 1fr",
              md: "repeat(4, 1fr)",
            },
            gap: {
              xs: 4,
              md: 0,
            },
          }}
        >
          {landingStats.map((stat, index) => (
            <Box
              key={stat.label}
              sx={{
                position: "relative",
                textAlign: "center",
                px: {
                  xs: 1,
                  md: 3,
                },
              }}
            >
              {index > 0 && (
                <Divider
                  orientation="vertical"
                  sx={{
                    display: {
                      xs: "none",
                      md: "block",
                    },
                    position: "absolute",
                    left: 0,
                    height: "100%",
                    borderColor: "rgba(255,255,255,0.15)",
                  }}
                />
              )}

              <Typography
                sx={{
                  fontSize: {
                    xs: "1.8rem",
                    md: "2.6rem",
                  },
                  fontWeight: 900,
                  color: "secondary.main",
                }}
              >
                {stat.value}
              </Typography>

              <Typography
                sx={{
                  mt: 0.5,
                  color: "rgba(255,255,255,0.72)",
                  fontSize: {
                    xs: "0.82rem",
                    sm: "0.95rem",
                  },
                }}
              >
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}