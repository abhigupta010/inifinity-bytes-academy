"use client";
import {
    Avatar,
    Box,
    Container,
    Paper,
    Rating,
    Stack,
    Typography,
} from "@mui/material";
import SectionHeading from "./HeroSection";
import { testimonials } from "@/features/data/landing.data";


export default function TestimonialsSection() {
    return (
        <Box
            component="section"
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
                    eyebrow="Learner experiences"
                    title="Designed around student progress"
                    description="A structured platform helps learners stay informed, organized, and focused throughout their programs."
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
                    {testimonials.map((testimonial, index) => (
                        <Paper
                            key={`${testimonial.program}-${index}`}
                            elevation={0}
                            sx={{
                                height: "100%",
                                p: {
                                    xs: 3,
                                    md: 3.5,
                                },
                                borderRadius: 4,
                                border: "1px solid",
                                borderColor: "divider",
                                display: "flex",
                                flexDirection: "column",
                            }}
                        >
                            <Rating
                                value={5}
                                readOnly
                                size="small"
                                sx={{ mb: 2.5 }}
                            />

                            <Typography
                                sx={{
                                    color: "text.primary",
                                    lineHeight: 1.8,
                                    flexGrow: 1,
                                    fontSize: "1.02rem",
                                }}
                            >
                                “{testimonial.content}”
                            </Typography>

                            <Stack
                                direction="row"
                                spacing={1.5}
                                sx={{
                                    mt: 3,
                                    pt: 3,
                                    borderTop: "1px solid",
                                    borderColor: "divider",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <Avatar
                                    sx={{
                                        bgcolor: "primary.main",
                                        width: 44,
                                        height: 44,
                                    }}
                                >
                                    {testimonial.name.charAt(0)}
                                </Avatar>

                                <Box>
                                    <Typography fontWeight={800}>
                                        {testimonial.name}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {testimonial.program}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Paper>
                    ))}
                </Box>
            </Container>
        </Box>
    );
}