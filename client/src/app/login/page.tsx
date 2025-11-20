"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLoginMutation, useRegisterMutation, type CurrentUser } from "@/state/authApi";
import { useAuth } from "@/contexts/AuthContext";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Alert,
  Tabs,
  Tab,
  CircularProgress,
  InputAdornment,
  IconButton,
  Link,
} from "@mui/material";
import {
  Lock,
  Person,
  Email,
  Visibility,
  VisibilityOff,
  CheckCircle,
} from "@mui/icons-material";

const LoginPage = () => {
  const router = useRouter();
  const { setUser, isAuthenticated } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [register, { isLoading: isRegistering }] = useRegisterMutation();

  // Redirigir si ya está autenticado (usar replace para evitar loops)
  // Solo redirigir si no estamos en proceso de login/registro
  useEffect(() => {
    if (isAuthenticated && !isLoggingIn && !isRegistering) {
      console.log("Usuario autenticado detectado, redirigiendo...");
      // Usar window.location para asegurar la redirección
      if (typeof window !== "undefined") {
        window.location.href = "/";
      }
    }
  }, [isAuthenticated, router, isLoggingIn, isRegistering]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!loginForm.username || !loginForm.password) {
      setError("Por favor completa todos los campos");
      return;
    }

    try {
      const result = await login({
        username: loginForm.username,
        password: loginForm.password,
      }).unwrap();

      console.log("Login exitoso:", result);
      
      // Guardar token si no se guardó automáticamente
      if (result.token && typeof window !== "undefined") {
        localStorage.setItem("authToken", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));
      }

      // Convertir el usuario a CurrentUser (convertir null a undefined)
      const currentUser: CurrentUser = {
        userId: result.user.userId,
        username: result.user.username,
        email: result.user.email ?? undefined,
        profilePictureUrl: result.user.profilePictureUrl ?? undefined,
        teamId: result.user.teamId ?? undefined,
        role: result.user.role,
      };

      // Asegurarse de que el token y usuario estén guardados antes de establecer el estado
      if (typeof window !== "undefined") {
        localStorage.setItem("authToken", result.token);
        localStorage.setItem("user", JSON.stringify(currentUser));
      }
      
      // Establecer usuario (esto actualizará el estado de autenticación)
      setUser(currentUser);
      
      console.log("Usuario establecido, redirigiendo...");
      
      // Esperar un momento para que el estado se actualice
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Usar window.location.href directamente para asegurar la redirección
      if (typeof window !== "undefined") {
        console.log("Redirigiendo a / usando window.location");
        window.location.href = "/";
      }
    } catch (err: any) {
      console.error("Error al iniciar sesión:", err);
      
      // Manejar diferentes tipos de errores
      let errorMessage = "Error al iniciar sesión";
      
      if (err.data) {
        // Error del servidor con estructura
        if (err.data.error) {
          errorMessage = err.data.error;
        } else if (err.data.message) {
          errorMessage = err.data.message;
        } else if (typeof err.data === "string") {
          errorMessage = err.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Si es un error de rate limiting, mostrar mensaje específico
      if (err.status === 429 || err.originalStatus === 429) {
        errorMessage = "Demasiados intentos. Por favor espera unos minutos antes de intentar de nuevo.";
      }
      
      setError(errorMessage);
    }
  };

  const validateRegisterForm = () => {
    const errors: typeof validationErrors = {};

    if (registerForm.username.length < 3) {
      errors.username = "El username debe tener al menos 3 caracteres";
    }

    if (registerForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) {
      errors.email = "Email inválido";
    }

    if (registerForm.password.length < 6) {
      errors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      errors.confirmPassword = "Las contraseñas no coinciden";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationErrors({});

    if (!validateRegisterForm()) {
      return;
    }

    try {
      const result = await register({
        username: registerForm.username.trim(),
        email: registerForm.email?.trim() || undefined,
        password: registerForm.password,
      }).unwrap();

      console.log("Registro exitoso:", result);
      
      // Guardar token si no se guardó automáticamente
      if (result.token && typeof window !== "undefined") {
        localStorage.setItem("authToken", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));
      }

      // Convertir el usuario a CurrentUser (convertir null a undefined)
      const currentUser: CurrentUser = {
        userId: result.user.userId,
        username: result.user.username,
        email: result.user.email ?? undefined,
        profilePictureUrl: result.user.profilePictureUrl ?? undefined,
        teamId: result.user.teamId ?? undefined,
        role: result.user.role,
      };

      // Asegurarse de que el token y usuario estén guardados antes de establecer el estado
      if (typeof window !== "undefined") {
        localStorage.setItem("authToken", result.token);
        localStorage.setItem("user", JSON.stringify(currentUser));
      }
      
      // Establecer usuario (esto actualizará el estado de autenticación)
      setUser(currentUser);
      
      console.log("Usuario establecido, redirigiendo...");
      
      // Esperar un momento para que el estado se actualice
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Usar window.location.href directamente para asegurar la redirección
      if (typeof window !== "undefined") {
        console.log("Redirigiendo a / usando window.location");
        window.location.href = "/";
      }
    } catch (err: any) {
      console.error("Error al registrar:", err);
      console.error("Error completo:", JSON.stringify(err, null, 2));
      
      // Manejar diferentes tipos de errores
      let errorMessage = "Error al registrar usuario";
      
      if (err.data) {
        // Error del servidor con estructura
        if (err.data.errors && Array.isArray(err.data.errors)) {
          // Errores de validación
          errorMessage = err.data.errors.map((e: any) => e.message).join(", ");
        } else if (err.data.message) {
          errorMessage = err.data.message;
        } else if (typeof err.data === "string") {
          errorMessage = err.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      } else if (err.error) {
        errorMessage = err.error;
      }
      
      setError(errorMessage);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#101214", // Mismo color que dark-bg del dashboard
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={10}
          sx={{
            p: 4,
            borderRadius: 3,
            backgroundColor: "#1d1f21", // Mismo color que dark-secondary
            color: "#ffffff",
          }}
        >
          <Box sx={{ mb: 3, textAlign: "center" }}>
            <Box
              sx={{
                display: "inline-flex",
                p: 2,
                borderRadius: "50%",
                bgcolor: "primary.main",
                color: "white",
                mb: 2,
              }}
            >
              <Lock sx={{ fontSize: 32 }} />
            </Box>
            <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" sx={{ color: "#ffffff" }}>
              Project Management
            </Typography>
            <Typography variant="body2" sx={{ color: "#9ca3af" }}>
              Gestiona tus proyectos y tareas de forma eficiente
            </Typography>
          </Box>

        <Tabs
          value={tabValue}
          onChange={(_, newValue) => {
            setTabValue(newValue);
            setError(null);
          }}
          sx={{ 
            mb: 3,
            "& .MuiTab-root": {
              color: "#9ca3af",
              "&.Mui-selected": {
                color: "#ffffff",
              },
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "#3b82f6",
            },
          }}
        >
          <Tab label="Iniciar Sesión" />
          <Tab label="Registrarse" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {tabValue === 0 ? (
          <form onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Username"
              value={loginForm.username}
              onChange={(e) =>
                setLoginForm({ ...loginForm, username: e.target.value })
              }
              margin="normal"
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  backgroundColor: "#101214",
                  "& fieldset": {
                    borderColor: "#3b3d40",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6b7280",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#3b82f6",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: "#9ca3af",
                  "&.Mui-focused": {
                    color: "#3b82f6",
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person sx={{ color: "#9ca3af" }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
              margin="normal"
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  backgroundColor: "#101214",
                  "& fieldset": {
                    borderColor: "#3b3d40",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6b7280",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#3b82f6",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: "#9ca3af",
                  "&.Mui-focused": {
                    color: "#3b82f6",
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: "#9ca3af" }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? <CircularProgress size={24} /> : "Iniciar Sesión"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <TextField
              fullWidth
              label="Username"
              value={registerForm.username}
              onChange={(e) => {
                setRegisterForm({ ...registerForm, username: e.target.value });
                if (validationErrors.username) {
                  setValidationErrors({ ...validationErrors, username: undefined });
                }
              }}
              margin="normal"
              required
              error={!!validationErrors.username}
              helperText={validationErrors.username || "Mínimo 3 caracteres"}
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  backgroundColor: "#101214",
                  "& fieldset": {
                    borderColor: "#3b3d40",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6b7280",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#3b82f6",
                  },
                  "&.Mui-error fieldset": {
                    borderColor: "#ef4444",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: "#9ca3af",
                  "&.Mui-focused": {
                    color: "#3b82f6",
                  },
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
                "& .MuiFormHelperText-root": {
                  color: "#9ca3af",
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person sx={{ color: "#9ca3af" }} />
                  </InputAdornment>
                ),
                endAdornment:
                  registerForm.username.length >= 3 ? (
                    <InputAdornment position="end">
                      <CheckCircle sx={{ color: "#10b981" }} fontSize="small" />
                    </InputAdornment>
                  ) : null,
              }}
            />
            <TextField
              fullWidth
              label="Email (opcional)"
              type="email"
              value={registerForm.email}
              onChange={(e) => {
                setRegisterForm({ ...registerForm, email: e.target.value });
                if (validationErrors.email) {
                  setValidationErrors({ ...validationErrors, email: undefined });
                }
              }}
              margin="normal"
              error={!!validationErrors.email}
              helperText={validationErrors.email}
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  backgroundColor: "#101214",
                  "& fieldset": {
                    borderColor: "#3b3d40",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6b7280",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#3b82f6",
                  },
                  "&.Mui-error fieldset": {
                    borderColor: "#ef4444",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: "#9ca3af",
                  "&.Mui-focused": {
                    color: "#3b82f6",
                  },
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
                "& .MuiFormHelperText-root": {
                  color: "#9ca3af",
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: "#9ca3af" }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              value={registerForm.password}
              onChange={(e) => {
                setRegisterForm({ ...registerForm, password: e.target.value });
                if (validationErrors.password) {
                  setValidationErrors({ ...validationErrors, password: undefined });
                }
              }}
              margin="normal"
              required
              error={!!validationErrors.password}
              helperText={validationErrors.password || "Mínimo 6 caracteres"}
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  backgroundColor: "#101214",
                  "& fieldset": {
                    borderColor: "#3b3d40",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6b7280",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#3b82f6",
                  },
                  "&.Mui-error fieldset": {
                    borderColor: "#ef4444",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: "#9ca3af",
                  "&.Mui-focused": {
                    color: "#3b82f6",
                  },
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
                "& .MuiFormHelperText-root": {
                  color: "#9ca3af",
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: "#9ca3af" }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Confirmar Password"
              type={showConfirmPassword ? "text" : "password"}
              value={registerForm.confirmPassword}
              onChange={(e) => {
                setRegisterForm({
                  ...registerForm,
                  confirmPassword: e.target.value,
                });
                if (validationErrors.confirmPassword) {
                  setValidationErrors({
                    ...validationErrors,
                    confirmPassword: undefined,
                  });
                }
              }}
              margin="normal"
              required
              error={!!validationErrors.confirmPassword}
              helperText={validationErrors.confirmPassword}
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  backgroundColor: "#101214",
                  "& fieldset": {
                    borderColor: "#3b3d40",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6b7280",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#3b82f6",
                  },
                  "&.Mui-error fieldset": {
                    borderColor: "#ef4444",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: "#9ca3af",
                  "&.Mui-focused": {
                    color: "#3b82f6",
                  },
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
                "& .MuiFormHelperText-root": {
                  color: "#9ca3af",
                  "&.Mui-error": {
                    color: "#ef4444",
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                      sx={{ color: "#9ca3af" }}
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={isRegistering}
            >
              {isRegistering ? (
                <CircularProgress size={24} />
              ) : (
                "Registrarse"
              )}
            </Button>
          </form>
        )}

      </Paper>
    </Container>
    </Box>
  );
};

export default LoginPage;

