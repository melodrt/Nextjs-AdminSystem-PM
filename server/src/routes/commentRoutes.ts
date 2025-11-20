import { Router } from "express";
import {
  getComments,
  getCommentById,
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/commentController";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticate, optionalAuth } from "../middleware/auth";
import { checkCommentOwnership } from "../middleware/resourceOwnership";
import {
  createCommentSchema,
  updateCommentSchema,
  idParamSchema,
} from "../validations/schemas";
import { writeLimiter } from "../middleware/rateLimiter";

const router = Router();

// GET puede ser público (opcional auth)
router.get("/", optionalAuth, getComments);
router.get("/:id", optionalAuth, validateParams(idParamSchema), getCommentById);
// POST requiere autenticación
router.post("/", writeLimiter, authenticate, validateBody(createCommentSchema), createComment);
// PUT requiere autenticación y verificación de propiedad
router.put(
  "/:id",
  writeLimiter,
  authenticate,
  validateParams(idParamSchema),
  checkCommentOwnership,
  validateBody(updateCommentSchema),
  updateComment
);
// DELETE requiere autenticación y verificación de propiedad
router.delete(
  "/:id",
  writeLimiter,
  authenticate,
  validateParams(idParamSchema),
  checkCommentOwnership,
  deleteComment
);

export default router;

