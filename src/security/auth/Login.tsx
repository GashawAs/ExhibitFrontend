import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Button,
  Checkbox,
  Container,
  CssBaseline,
  FormControlLabel,
  Link as MuiLink,
  TextField,
  Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import UserService from "../service/UserService";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#dc004e",
    },
    background: {
      default: "#f8f9fa",
    },
  },
  typography: {
    fontFamily: '"Inter", "Helvetica", "Arial", sans-serif',
    h5: {
      fontWeight: 600,
      letterSpacing: 0.5,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          textTransform: "none",
          fontWeight: 600,
          padding: "10px 16px",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
          },
        },
      },
    },
  },
});

interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginResponse {
  token?: string;
  role?: string;
  message?: string;
}

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const navigate = useNavigate();
  const [bgColor] = useState(0);

  const backgroundColors = [
    "linear-gradient(135deg, #f5f7fa 0%,rgb(161, 179, 207) 100%)",
  ];

  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    if (email && !validateEmail(email)) {
      setEmailError("Please enter a valid email address");
    } else {
      setEmailError("");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get("email") as string;
    const password = data.get("password") as string;

    // Validate email before submitting
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    const values: LoginFormValues = {
      email,
      password,
    };

    setLoading(true);
    setError("");

    try {
      const userData: LoginResponse = await UserService.login(
        values.email,
        values.password
      );

      if (userData.token) {
        localStorage.setItem("token", userData.token);
        localStorage.setItem("role", userData.role || "");

        if (userData.role === "ADMIN") {
          navigate("/");
        } else if (userData.role === "USER") {
          navigate("/");
        } else {
          navigate("/alluser");
        }
      } else {
        setError(userData.message || "Login failed. Please try again.");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setError(errorMessage);
      setTimeout(() => {
        setError("");
      }, 5000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          background: backgroundColors[bgColor],
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 1,
        }}
      >
        <Container
          component="main"
          sx={{
            width: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CssBaseline />
          <Box
            sx={{
              width: "100%",
              p: 4,
              borderRadius: 3,
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.08)",
              backgroundColor: "background.paper",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Box
              component="img"
              src="police.png"
              alt="Company Logo"
              sx={{
                width: 80,
                height: 80,
                mb: 2,
                borderRadius: "50%",
                objectFit: "contain",
              }}
            />

            <Box
              sx={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                mb: 3,
              }}
            >
              <Typography
                component="h1"
                variant="h4"
                color="#12314d"
                sx={{ mb: 1 }}
              >
                Exhibit Management System
              </Typography>
            </Box>
            <Typography variant="body1" color="#12314d">
              Sign in to your account
            </Typography>
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              sx={{ width: "100%", mt: 2 }}
            >
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                autoFocus
                sx={{ mb: 2 }}
                onChange={handleEmailChange}
                error={!!emailError}
                helperText={emailError}
                type="email"
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="current-password"
                sx={{ mb: 1 }}
              />

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {/* <FormControlLabel
                  control={<Checkbox value="remember" color="primary" />}
                  label="Remember me"
                  sx={{ color: "text.secondary" }}
                /> */}
                {/* <MuiLink
                  component={Link}
                  to="/forgot-password"
                  variant="body2"
                  sx={{
                    textDecoration: "none",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  Forgot password?
                </MuiLink> */}
              </Box>

              {error && (
                <Typography
                  color="error"
                  variant="body2"
                  sx={{
                    mt: 1,
                    p: 1,
                    backgroundColor: "rgba(220, 0, 78, 0.08)",
                    borderRadius: 1,
                    textAlign: "center",
                  }}
                >
                  {error}
                </Typography>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  bgcolor: "#12314d",
                  color: "#e8cd89",
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                }}
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Login;
