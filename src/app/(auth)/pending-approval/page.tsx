"use client";
import Link from "next/link";
import { Clock3 } from "lucide-react";

import {
  Box,
  Button,
  Container,
  Paper,
  Typography,
} from "@mui/material";

export default function PendingApprovalPage() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F4F7FC",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 5,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 5,
            p: {
              xs: 4,
              sm: 6,
            },
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              mx: "auto",
              mb: 3,
              borderRadius: "50%",
              bgcolor: "rgba(37,99,235,0.1)",
              color: "primary.main",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Clock3 size={34} />
          </Box>

          <Typography
            component="h1"
            sx={{
              fontWeight: 900,
              fontSize: {
                xs: "2rem",
                sm: "2.5rem",
              },
            }}
          >
            Registration received
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mt: 2,
              lineHeight: 1.8,
            }}
          >
            Your InfinityBytes Academy account is pending
            review. You’ll be able to access the academy after
            an administrator approves your registration.
          </Typography>

          <Button
            component={Link}
            href="/login"
            variant="contained"
            sx={{
              mt: 4,
              px: 4,
            }}
          >
            Return to login
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}