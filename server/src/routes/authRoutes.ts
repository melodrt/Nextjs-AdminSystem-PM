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

const router = Router();

// Rutas públicas
router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);

// Rutas protegidas
router.get("/me", authenticate, getCurrentUser);
router.post("/change-password", authenticate, changePassword);

export default router;

