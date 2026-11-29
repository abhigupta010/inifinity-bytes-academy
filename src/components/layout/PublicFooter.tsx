import {
  Box,
  Container,
  Typography,
} from "@mui/material";

export default function PublicFooter() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: "#101B3C",
        color: "white",
        py: 5,
        mt: "auto",
      }}
    >
      <Container maxWidth="xl">
        <Typography variant="h6" fontWeight={700}>
          InfinityBytes Academy
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mt: 1,
            opacity: 0.75,
          }}
        >
          Learn Today. Lead Tomorrow.
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mt: 3,
            opacity: 0.6,
          }}
        >
          © 2026 InfinityBytes Academy
        </Typography>
      </Container>
    </Box>
  );
}