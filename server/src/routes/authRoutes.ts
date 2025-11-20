import { Router } from "express";
import {
  register,
  login,
  getCurrentUser,
  changePassword,
} from "../controllers/authController";
import { authenticate } from "../middleware/auth";
import {
  validateBody,
  validateParams,
} from "../middleware/validation";
import {
  loginSchema,
} from "../validations/schemas";
import { registerSchema } from "../validations/authSchemas";
import { authLimiter, strictLimiter } from "../middleware/rateLimiter";

const router = Router();

// Rutas públicas con rate limiting estricto
router.post("/register", authLimiter, validateBody(registerSchema), register);
router.post("/login", authLimiter, validateBody(loginSchema), login);

// Rutas protegidas
router.get("/me", authenticate, getCurrentUser);
router.post("/change-password", strictLimiter, authenticate, changePassword);

export default router;

