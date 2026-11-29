"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import {
    Box,
    Button,
    Container,
    Stack,
    Typography,
} from "@mui/material";

export default function CTASection() {
    return (
        <Box
            component="section"
            sx={{
                bgcolor: "white",
                py: {
                    xs: 8,
                    md: 11,
                },
            }}
        >
            <Container maxWidth="lg">
                <Box
                    sx={{
                        position: "relative",
                        overflow: "hidden",
                        borderRadius: {
                            xs: 4,
                            md: 6,
                        },
                        background:
                            "linear-gradient(135deg, #2563EB 0%, #1D4ED8 55%, #0E7490 100%)",
                        color: "white",
                        px: {
                            xs: 3,
                            sm: 5,
                            md: 8,
                        },
                        py: {
                            xs: 6,
                            md: 8,
                        },
                    }}
                >
                    <Box
                        sx={{
                            position: "absolute",
                            width: 300,
                            height: 300,
                            borderRadius: "50%",
                            bgcolor: "rgba(255,255,255,0.08)",
                            top: -170,
                            right: -80,
                        }}
                    />

                    <Box
                        sx={{
                            position: "relative",
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                md: "1fr auto",
                            },
                            alignItems: "center",
                            gap: {
                                xs: 4,
                                md: 7,
                            },
                        }}
                    >
                        <Box>
                            <Typography
                                component="h2"
                                sx={{
                                    maxWidth: 680,
                                    fontWeight: 900,
                                    fontSize: {
                                        xs: "2rem",
                                        sm: "2.6rem",
                                        md: "3.2rem",
                                    },
                                    lineHeight: 1.14,
                                }}
                            >
                                Ready to begin your learning journey?
                            </Typography>

                            <Typography
                                sx={{
                                    mt: 2,
                                    maxWidth: 650,
                                    color: "rgba(255,255,255,0.8)",
                                    fontSize: {
                                        xs: "1rem",
                                        md: "1.1rem",
                                    },
                                    lineHeight: 1.75,
                                }}
                            >
                                Create an account, explore available programs, and take the
                                next step toward building practical, professional skills.
                            </Typography>

                            <Stack
                                direction={{
                                    xs: "column",
                                    sm: "row",
                                }}
                                spacing={{
                                    xs: 1.25,
                                    sm: 3,
                                }}
                                sx={{ mt: 3 }}
                            >
                                {[
                                    "Simple registration",
                                    "Structured courses",
                                    "Progress tracking",
                                ].map((item) => (
                                    <Stack
                                        key={item}
                                        direction="row"
                                        spacing={1}
                                        sx={{
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        <CheckCircle2 size={18} />

                                        <Typography variant="body2" fontWeight={700}>
                                            {item}
                                        </Typography>
                                    </Stack>
                                ))}
                            </Stack>
                        </Box>

                        <Stack
                            direction={{
                                xs: "column",
                                sm: "row",
                                md: "column",
                            }}
                            spacing={2}
                            sx={{
                                minWidth: {
                                    md: 190,
                                },
                            }}
                        >
                            <Button
                                component={Link}
                                href="/register"
                                size="large"
                                endIcon={<ArrowRight size={18} />}
                                sx={{
                                    bgcolor: "white",
                                    color: "primary.main",
                                    fontWeight: 800,
                                    px: 3,
                                    py: 1.5,
                                    "&:hover": {
                                        bgcolor: "#F8FAFC",
                                    },
                                }}
                            >
                                Get started
                            </Button>

                            <Button
                                component={Link}
                                href="/contact"
                                variant="outlined"
                                size="large"
                                sx={{
                                    color: "white",
                                    borderColor: "rgba(255,255,255,0.55)",
                                    px: 3,
                                    py: 1.5,
                                    "&:hover": {
                                        borderColor: "white",
                                        bgcolor: "rgba(255,255,255,0.08)",
                                    },
                                }}
                            >
                                Contact us
                            </Button>
                        </Stack>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
}