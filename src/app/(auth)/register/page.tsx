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

import RegisterForm from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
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
              md: "0.95fr 1.05fr",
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

              minHeight: 800,

              flexDirection: "column",
              justifyContent: "space-between",

              color: "white",

              p: {
                md: 5,
                lg: 7,
              },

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

              backgroundPosition: "60% center",

              backgroundRepeat: "no-repeat",
            }}
          >
            {/* Additional bottom/top shading */}

            <Box
              sx={{
                position: "absolute",
                inset: 0,

                background:
                  "linear-gradient(180deg, rgba(5,18,39,0.10) 0%, rgba(5,18,39,0) 45%, rgba(5,18,39,0.30) 100%)",

                pointerEvents: "none",
              }}
            />

            {/* =====================================
                LOGO
            ====================================== */}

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
                        "rgba(255,255,255,0.70)",

                      letterSpacing: "0.32em",
                    }}
                  >
                    ACADEMY
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* =====================================
                MAIN CONTENT
            ====================================== */}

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
                Start Building
                <br />
                Your Future
                <br />
                Today.
              </Typography>

              <Typography
                sx={{
                  mt: 3,

                  maxWidth: 470,

                  color:
                    "rgba(255,255,255,0.72)",

                  fontSize: {
                    md: "0.95rem",
                    lg: "1.05rem",
                  },

                  lineHeight: 1.8,
                }}
              >
                Join InfinityBytes Academy and gain practical
                skills through structured learning, expert
                guidance and real-world experience.
              </Typography>

              {/* =====================================
                  REGISTRATION BENEFITS
              ====================================== */}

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
                  text="Track your learning progress"
                />

                <BenefitItem
                  icon={<Users size={21} />}
                  text="Build real-world skills"
                />
              </Stack>
            </Box>

            {/* =====================================
                BOTTOM TAGLINE
            ====================================== */}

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
              RIGHT REGISTRATION FORM
          ====================================== */}

          <Paper
            square
            elevation={0}
            sx={{
              minHeight: {
                xs: "100vh",
                md: 800,
              },

              display: "flex",
              flexDirection: "column",
              justifyContent: "center",

              bgcolor: "#FFFFFF",

              px: {
                xs: 3,
                sm: 6,
                md: 6,
                lg: 8,
              },

              py: {
                xs: 5,
                md: 6,
              },
            }}
          >
            <Box
              sx={{
                width: "100%",

                maxWidth: 590,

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

                  mb: 6,

                  color: "#2563EB",

                  fontWeight: 900,

                  fontSize: "1.4rem",

                  textDecoration: "none",
                }}
              >
                InfinityBytes
              </Typography>

              {/* Heading */}

              <Typography
                sx={{
                  color: "primary.main",

                  fontSize: "0.9rem",

                  fontWeight: 800,

                  mb: 1,
                }}
              >
                JOIN INFINITYBYTES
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
                Create your account
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 1.5,
                  mb: 4,

                  maxWidth: 550,

                  lineHeight: 1.7,
                }}
              >
                Register to begin your journey with
                InfinityBytes Academy. Your account will
                require approval before academy access is
                activated.
              </Typography>

              {/* Registration Form */}

              <RegisterForm />

              {/* Login link */}

              <Typography
                sx={{
                  mt: 4,

                  textAlign: "center",

                  color: "text.secondary",
                }}
              >
                Already have an account?{" "}
                <Typography
                  component={Link}
                  href="/login"
                  sx={{
                    color: "primary.main",

                    fontWeight: 800,

                    textDecoration: "none",
                  }}
                >
                  Sign in
                </Typography>
              </Typography>

              {/* Home link */}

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
// LEFT PANEL BENEFIT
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