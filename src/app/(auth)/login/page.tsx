"use client";

import Link from "next/link";

import {
  BarChart3,
  BookOpen,
  GraduationCap,
  Users,
} from "lucide-react";

import {
  Box,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import LoginForm from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#EEF3F9",
        display: "flex",
        alignItems: "center",
        py: {
          xs: 0,
          md: 5,
        },
      }}
    >
      <Container
        maxWidth="xl"
        sx={{
          px: {
            xs: 0,
            md: 3,
          },
        }}
      >
        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr",
            },

            maxWidth: 1320,
            mx: "auto",

            bgcolor: "white",

            borderRadius: {
              xs: 0,
              md: 5,
            },

            overflow: "hidden",

            boxShadow: {
              xs: "none",
              md: "0 30px 80px rgba(16,27,60,0.14)",
            },
          }}
        >
          {/* =====================================
              LEFT IMAGE PANEL
          ====================================== */}

          <Box
            sx={{
              display: {
                xs: "none",
                md: "flex",
              },

              position: "relative",
              overflow: "hidden",

              minHeight: 760,

              flexDirection: "column",
              justifyContent: "space-between",

              color: "white",

              p: {
                md: 5,
                lg: 7,
              },

              /*
               * IMPORTANT:
               * login-bg.png should ideally be the
               * CLEAN workspace image without text.
               */

              backgroundImage: `
                linear-gradient(
                  90deg,
                  rgba(9, 31, 59, 0.96) 0%,
                  rgba(13, 41, 72, 0.88) 38%,
                  rgba(16, 43, 70, 0.58) 72%,
                  rgba(15, 35, 58, 0.25) 100%
                ),
                url("/images/auth/login-bg.png")
              `,

              backgroundSize: "cover",

              // Move the photograph slightly right so
              // desk/books remain visible.
              backgroundPosition: "60% center",

              backgroundRepeat: "no-repeat",
            }}
          >
            {/* Additional subtle top gradient */}

            <Box
              sx={{
                position: "absolute",
                inset: 0,

                background:
                  "linear-gradient(180deg, rgba(5,18,39,0.10) 0%, rgba(5,18,39,0) 45%, rgba(5,18,39,0.30) 100%)",

                pointerEvents: "none",
              }}
            />

            {/* Logo */}

            <Box
              sx={{
                position: "relative",
                zIndex: 1,
              }}
            >
              <Stack
                direction="row"
                spacing={1.7}
                sx={{
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: 50,
                    height: 50,

                    borderRadius: 2.5,

                    display: "grid",
                    placeItems: "center",

                    bgcolor: "#2563EB",

                    boxShadow:
                      "0 10px 30px rgba(37,99,235,0.35)",
                  }}
                >
                  <BookOpen size={27} />
                </Box>

                <Box>
                  <Typography
                    sx={{
                      fontSize: "1.45rem",
                      fontWeight: 900,
                      lineHeight: 1,
                    }}
                  >
                    Infinity
                    <Box
                      component="span"
                      sx={{
                        color: "#3B82F6",
                      }}
                    >
                      Bytes
                    </Box>
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.8,

                      fontSize: "0.68rem",

                      color:
                        "rgba(255,255,255,0.7)",

                      letterSpacing: "0.32em",
                    }}
                  >
                    ACADEMY
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* Main copy */}

            <Box
              sx={{
                position: "relative",
                zIndex: 1,

                maxWidth: 500,

                my: "auto",

                pt: 7,
                pb: 4,
              }}
            >
              <Typography
                sx={{
                  mb: 3,

                  color:
                    "rgba(255,255,255,0.78)",

                  fontSize: "0.78rem",

                  fontWeight: 600,

                  letterSpacing: "0.28em",

                  textTransform: "uppercase",
                }}
              >
                Learn&nbsp; • &nbsp;Practice&nbsp; • &nbsp;Grow
              </Typography>

              <Typography
                component="h1"
                sx={{
                  maxWidth: 500,

                  fontSize: {
                    md: "2.8rem",
                    lg: "3.5rem",
                  },

                  fontWeight: 800,

                  lineHeight: 1.12,

                  letterSpacing: "-0.035em",
                }}
              >
                A Brighter
                <br />
                Future Begins
                <br />
                With New Skills.
              </Typography>

              <Typography
                sx={{
                  mt: 3,

                  maxWidth: 480,

                  color:
                    "rgba(255,255,255,0.72)",

                  fontSize: {
                    md: "0.95rem",
                    lg: "1.05rem",
                  },

                  lineHeight: 1.8,
                }}
              >
                Join InfinityBytes Academy and take the next
                step in your learning journey with structured
                courses, expert guidance and real-world skills.
              </Typography>

              {/* Benefits */}

              <Stack
                spacing={2}
                sx={{
                  mt: 5,
                }}
              >
                <BenefitItem
                  icon={<GraduationCap size={21} />}
                  text="Learn from experts"
                />

                <BenefitItem
                  icon={<BarChart3 size={21} />}
                  text="Track your progress"
                />

                <BenefitItem
                  icon={<Users size={21} />}
                  text="Build your future"
                />
              </Stack>
            </Box>

            {/* Bottom tagline */}

            <Box
              sx={{
                position: "relative",
                zIndex: 1,
              }}
            >
              <Box
                sx={{
                  width: 25,
                  height: 2,

                  bgcolor: "#38BDF8",

                  borderRadius: 2,

                  mb: 2,
                }}
              />

              <Typography
                sx={{
                  color:
                    "rgba(255,255,255,0.73)",

                  fontSize: "0.75rem",

                  letterSpacing: "0.25em",
                }}
              >
                Learn Today. Lead Tomorrow.
              </Typography>
            </Box>
          </Box>

          {/* =====================================
              RIGHT LOGIN FORM
          ====================================== */}

          <Paper
            square
            elevation={0}
            sx={{
              minHeight: {
                xs: "100vh",
                md: 760,
              },

              display: "flex",
              flexDirection: "column",
              justifyContent: "center",

              bgcolor: "#FFFFFF",

              px: {
                xs: 3,
                sm: 7,
                md: 7,
                lg: 10,
              },

              py: {
                xs: 4,
                md: 7,
              },
            }}
          >
            <Box
              sx={{
                width: "100%",

                maxWidth: 480,

                mx: "auto",
              }}
            >
              {/* Mobile logo */}

              <Typography
                component={Link}
                href="/"
                sx={{
                  display: {
                    xs: "block",
                    md: "none",
                  },

                  mb: 7,

                  color: "#2563EB",

                  fontWeight: 900,

                  fontSize: "1.4rem",

                  textDecoration: "none",
                }}
              >
                InfinityBytes
              </Typography>

              <Typography
                sx={{
                  color: "text.secondary",

                  fontSize: "1rem",

                  fontWeight: 500,

                  mb: 1,
                }}
              >
                Welcome back
              </Typography>

              <Typography
                component="h2"
                sx={{
                  color: "#101B3C",

                  fontWeight: 900,

                  lineHeight: 1.15,

                  letterSpacing: "-0.035em",

                  fontSize: {
                    xs: "2rem",
                    sm: "2.6rem",
                  },
                }}
              >
                Sign in to your account
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 1.5,
                  mb: 4,

                  lineHeight: 1.7,
                }}
              >
                Continue your learning journey with
                InfinityBytes Academy.
              </Typography>

              <LoginForm />

              <Typography
                sx={{
                  mt: 4,

                  color: "text.secondary",

                  textAlign: "center",
                }}
              >
                Don&apos;t have an account?{" "}
                <Typography
                  component={Link}
                  href="/register"
                  sx={{
                    color: "primary.main",

                    fontWeight: 800,

                    textDecoration: "none",
                  }}
                >
                  Create account
                </Typography>
              </Typography>

              <Typography
                component={Link}
                href="/"
                variant="body2"
                sx={{
                  display: "block",

                  mt: 3,

                  color: "text.secondary",

                  textAlign: "center",

                  textDecoration: "none",

                  transition: "color 0.2s",

                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                ← Back to home
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}


// =============================================
// Reusable benefit item
// =============================================

function BenefitItem({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <Stack
      direction="row"
      spacing={1.7}
      sx={{
        alignItems: "center",
      }}
    >
      <Box
        sx={{
          width: 42,
          height: 42,

          flexShrink: 0,

          borderRadius: "50%",

          display: "grid",
          placeItems: "center",

          color: "white",

          bgcolor:
            "rgba(37,99,235,0.48)",

          border:
            "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {icon}
      </Box>

      <Typography
        sx={{
          color:
            "rgba(255,255,255,0.88)",

          fontSize: "0.93rem",

          fontWeight: 500,
        }}
      >
        {text}
      </Typography>
    </Stack>
  );
}