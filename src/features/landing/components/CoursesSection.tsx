"use client";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";

import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Container,
    Stack,
    Typography,
} from "@mui/material";
import SectionHeading from "./HeroSection";
import { courses } from "@/features/data/landing.data";

export default function CoursesSection() {
    return (
        <Box
            component="section"
            id="courses"
            sx={{
                py: {
                    xs: 9,
                    md: 13,
                },
                bgcolor: "background.default",
            }}
        >
            <Container maxWidth="lg">
                <SectionHeading
                    eyebrow="Featured courses"
                    title="Build skills that create opportunities"
                    description="Choose from structured programs designed to combine clear instruction, practical work, and measurable progress."
                />

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "repeat(3, 1fr)",
                        },
                        gap: 3,
                    }}
                >
                    {courses.map((course) => {
                        const Icon = course.icon;

                        return (
                            <Card
                                key={course.title}
                                elevation={0}
                                sx={{
                                    height: "100%",
                                    borderRadius: 4,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    transition:
                                        "transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease",
                                    "&:hover": {
                                        transform: "translateY(-7px)",
                                        boxShadow: "0 22px 45px rgba(16,27,60,0.11)",
                                        borderColor: "rgba(37,99,235,0.35)",
                                    },
                                }}
                            >
                                <CardContent
                                    sx={{
                                        p: {
                                            xs: 3,
                                            md: 3.5,
                                        },
                                        "&:last-child": {
                                            pb: {
                                                xs: 3,
                                                md: 3.5,
                                            },
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 58,
                                            height: 58,
                                            borderRadius: 3,
                                            display: "grid",
                                            placeItems: "center",
                                            color: course.color,
                                            bgcolor: course.backgroundColor,
                                            mb: 3,
                                        }}
                                    >
                                        <Icon size={27} />
                                    </Box>

                                    <Typography variant="h5" fontWeight={800}>
                                        {course.title}
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        sx={{
                                            mt: 1.5,
                                            lineHeight: 1.75,
                                            minHeight: {
                                                md: 84,
                                            },
                                        }}
                                    >
                                        {course.description}
                                    </Typography>

                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        sx={{
                                            mt: 3,
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        <Chip
                                            icon={<Clock3 size={15} />}
                                            label={course.duration}
                                            size="small"
                                            variant="outlined"
                                        />

                                        <Chip
                                            label={course.level}
                                            size="small"
                                            sx={{
                                                bgcolor: course.backgroundColor,
                                                color: course.color,
                                                fontWeight: 700,
                                            }}
                                        />
                                    </Stack>

                                    <Button
                                        component={Link}
                                        href="/courses"
                                        endIcon={<ArrowRight size={17} />}
                                        sx={{
                                            mt: 3,
                                            px: 0,
                                            fontWeight: 700,
                                            "&:hover": {
                                                bgcolor: "transparent",
                                            },
                                        }}
                                    >
                                        View course
                                    </Button>
                                </CardContent>
                            </Card>
                        );
                    })}
                </Box>

                <Box sx={{ textAlign: "center" }}>
                    <Button
                        component={Link}
                        href="/courses"
                        variant="outlined"
                        size="large"
                        endIcon={<ArrowRight size={18} />}
                    >
                        View all courses
                    </Button>
                </Box>
            </Container>
        </Box>
    );
}