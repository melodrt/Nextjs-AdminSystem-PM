import rateLimit from "express-rate-limit";

// Rate limiter general para todas las rutas
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP en la ventana de tiempo
  message: {
    error: "Demasiadas peticiones desde esta IP, por favor intenta de nuevo más tarde.",
  },
  standardHeaders: true, // Retorna rate limit info en los headers `RateLimit-*`
  legacyHeaders: false, // Desactiva los headers `X-RateLimit-*`
});

// Rate limiter más estricto para autenticación
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 intentos de login por IP
  message: {
    error: "Demasiados intentos de autenticación. Por favor intenta de nuevo en 15 minutos.",
  },
  skipSuccessfulRequests: true, // No contar requests exitosos
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter para operaciones de escritura (POST, PUT, DELETE)
export const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 50, // máximo 50 operaciones de escritura por IP
  message: {
    error: "Demasiadas operaciones de escritura. Por favor intenta de nuevo más tarde.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter muy estricto para operaciones sensibles (cambio de contraseña, etc.)
export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 3, // máximo 3 intentos por hora
  message: {
    error: "Demasiados intentos. Por favor intenta de nuevo en una hora.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

