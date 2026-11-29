"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import {
    AppBar,
    Box,
    Button,
    Container,
    Drawer,
    IconButton,
    Stack,
    Toolbar,
    Typography,
} from "@mui/material";

const navigation = [
    { label: "Home", href: "/" },
    { label: "Courses", href: "/courses" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
];

export default function PublicHeader() {
    const [mobileOpen, setMobileOpen] = useState(false);

    const closeMenu = () => setMobileOpen(false);

    return (
        <>
            <AppBar
                position="sticky"
                color="inherit"
                elevation={0}
                sx={{
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    bgcolor: "rgba(255,255,255,0.92)",
                    backdropFilter: "blur(12px)",
                    zIndex: 1200,
                }}
            >
                <Container maxWidth="lg">
                    <Toolbar
                        disableGutters
                        sx={{
                            minHeight: {
                                xs: 64,
                                md: 72,
                            },
                        }}
                    >
                        <Typography
                            component={Link}
                            href="/"
                            variant="h6"
                            sx={{
                                color: "primary.main",
                                fontWeight: 900,
                                textDecoration: "none",
                                letterSpacing: "-0.03em",
                                flexGrow: 1,
                            }}
                        >
                            InfinityBytes
                        </Typography>

                        <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{
                                display: {
                                    xs: "none",
                                    md: "flex",
                                },
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            {navigation.map((item) => (
                                <Button
                                    key={item.href}
                                    component={Link}
                                    href={item.href}
                                    color="inherit"
                                    sx={{ px: 1.75 }}
                                >
                                    {item.label}
                                </Button>
                            ))}

                            <Button
                                component={Link}
                                href="/login"
                                sx={{ ml: 1 }}
                            >
                                Login
                            </Button>

                            <Button
                                component={Link}
                                href="/register"
                                variant="contained"
                                sx={{
                                    ml: 1,
                                    px: 2.5,
                                }}
                            >
                                Get started
                            </Button>
                        </Stack>

                        <IconButton
                            aria-label="Open navigation menu"
                            onClick={() => setMobileOpen(true)}
                            sx={{
                                display: {
                                    xs: "inline-flex",
                                    md: "none",
                                },
                            }}
                        >
                            <Menu />
                        </IconButton>
                    </Toolbar>
                </Container>
            </AppBar>

            <Drawer
                anchor="right"
                open={mobileOpen}
                onClose={closeMenu}
                PaperProps={{
                    sx: {
                        width: "min(86vw, 330px)",
                        p: 3,
                    },
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        mb: 4, alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <Typography
                        variant="h6"
                        color="primary"
                        fontWeight={900}
                    >
                        InfinityBytes
                    </Typography>

                    <IconButton
                        aria-label="Close navigation menu"
                        onClick={closeMenu}
                    >
                        <X />
                    </IconButton>
                </Stack>

                <Stack spacing={1}>
                    {navigation.map((item) => (
                        <Button
                            key={item.href}
                            component={Link}
                            href={item.href}
                            onClick={closeMenu}
                            color="inherit"
                            fullWidth
                            sx={{
                                justifyContent: "flex-start",
                                py: 1.25,
                            }}
                        >
                            {item.label}
                        </Button>
                    ))}
                </Stack>

                <Box
                    sx={{
                        mt: "auto",
                        pt: 4,
                    }}
                >
                    <Stack spacing={1.5}>
                        <Button
                            component={Link}
                            href="/login"
                            onClick={closeMenu}
                            variant="outlined"
                            fullWidth
                        >
                            Login
                        </Button>

                        <Button
                            component={Link}
                            href="/register"
                            onClick={closeMenu}
                            variant="contained"
                            fullWidth
                        >
                            Get started
                        </Button>
                    </Stack>
                </Box>
            </Drawer>
        </>
    );
}