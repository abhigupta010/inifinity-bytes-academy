import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

export default function ContactPage() {
  return (
    <Box
      sx={{
        py: {
          xs: 7,
          md: 11,
        },
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "0.85fr 1.15fr",
            },
            gap: {
              xs: 6,
              md: 10,
            },
            alignItems: "center",
          }}
        >
          <Box>
            <Typography
              color="primary"
              fontWeight={800}
              sx={{
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              Contact us
            </Typography>

            <Typography
              component="h1"
              sx={{
                mt: 2,
                fontWeight: 900,
                lineHeight: 1.1,
                fontSize: {
                  xs: "2.5rem",
                  md: "3.7rem",
                },
              }}
            >
              Have a question?
              <Box
                component="span"
                sx={{
                  display: "block",
                  color: "primary.main",
                }}
              >
                Let's talk.
              </Box>
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                mt: 3,
                maxWidth: 500,
                lineHeight: 1.8,
                fontSize: "1.05rem",
              }}
            >
              Send your question about courses, admissions, or
              the academy and our team can get back to you.
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 4,
              p: {
                xs: 3,
                sm: 4,
              },
            }}
          >
            <Stack spacing={2.5}>
              <TextField
                label="Full name"
                fullWidth
              />

              <TextField
                label="Email address"
                type="email"
                fullWidth
              />

              <TextField
                label="Phone number"
                fullWidth
              />

              <TextField
                label="Message"
                multiline
                rows={5}
                fullWidth
              />

              <Button
                variant="contained"
                size="large"
                type="button"
                sx={{
                  py: 1.4,
                }}
              >
                Send message
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}