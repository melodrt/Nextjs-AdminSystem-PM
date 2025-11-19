import { Router } from "express";

import { getUser, getUsers, postUser } from "../controllers/userController";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticate, optionalAuth } from "../middleware/auth";
import {
  createUserSchema,
  cognitoIdParamSchema,
} from "../validations/schemas";

const router = Router();

// GET puede ser público (opcional auth)
router.get("/", optionalAuth, getUsers);
// POST puede ser público (registro) pero también puede requerir auth para crear usuarios del sistema
router.post("/", validateBody(createUserSchema), postUser);
router.get("/:cognitoId", optionalAuth, validateParams(cognitoIdParamSchema), getUser);

export default router;
