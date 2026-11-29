"use client";
import {
    Box,
    Container,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import SectionHeading from "./HeroSection";
import { academyFeatures } from "@/features/data/landing.data";


export default function FeaturesSection() {
    return (
        <Box
            component="section"
            sx={{
                py: {
                    xs: 9,
                    md: 13,
                },
                bgcolor: "white",
            }}
        >
            <Container maxWidth="lg">
                <SectionHeading
                    eyebrow="Why InfinityBytes"
                    title="Everything you need to move forward"
                    description="InfinityBytes combines instruction, learning resources, progress tracking, and academy operations in one accessible platform."
                />

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr",
                            lg: "repeat(3, 1fr)",
                        },
                        gap: 3,
                    }}
                >
                    {academyFeatures.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <Paper
                                key={feature.title}
                                elevation={0}
                                sx={{
                                    p: {
                                        xs: 3,
                                        md: 3.5,
                                    },
                                    borderRadius: 4,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    bgcolor: "#FFFFFF",
                                    transition:
                                        "background-color 200ms ease, transform 200ms ease",
                                    "&:hover": {
                                        bgcolor: "#F8FAFF",
                                        transform: "translateY(-4px)",
                                    },
                                }}
                            >
                                <Stack
                                    direction="row"
                                    spacing={2.25}
                                    sx={{
                                        alignItems: "center",
                                        justifyContent: "flex-start",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            flexShrink: 0,
                                            width: 50,
                                            height: 50,
                                            display: "grid",
                                            placeItems: "center",
                                            borderRadius: 3,
                                            color: "primary.main",
                                            bgcolor: "rgba(37,99,235,0.09)",
                                        }}
                                    >
                                        <Icon size={24} />
                                    </Box>

                                    <Box>
                                        <Typography
                                            variant="h6"
                                            fontWeight={800}
                                        >
                                            {feature.title}
                                        </Typography>

                                        <Typography
                                            color="text.secondary"
                                            sx={{
                                                mt: 1,
                                                lineHeight: 1.72,
                                            }}
                                        >
                                            {feature.description}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Paper>
                        );
                    })}
                </Box>
            </Container>
        </Box>
    );
}