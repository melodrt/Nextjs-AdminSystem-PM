import { Router } from "express";
import {
  getAttachments,
  getAttachmentById,
  createAttachment,
  updateAttachment,
  deleteAttachment,
} from "../controllers/attachmentController";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticate, optionalAuth } from "../middleware/auth";
import { checkAttachmentOwnership } from "../middleware/resourceOwnership";
import {
  createAttachmentSchema,
  updateAttachmentSchema,
  idParamSchema,
} from "../validations/schemas";
import { writeLimiter } from "../middleware/rateLimiter";

const router = Router();

// GET puede ser público (opcional auth)
router.get("/", optionalAuth, getAttachments);
router.get("/:id", optionalAuth, validateParams(idParamSchema), getAttachmentById);
// POST requiere autenticación
router.post("/", writeLimiter, authenticate, validateBody(createAttachmentSchema), createAttachment);
// PUT requiere autenticación y verificación de propiedad
router.put(
  "/:id",
  writeLimiter,
  authenticate,
  validateParams(idParamSchema),
  checkAttachmentOwnership,
  validateBody(updateAttachmentSchema),
  updateAttachment
);
// DELETE requiere autenticación y verificación de propiedad
router.delete(
  "/:id",
  writeLimiter,
  authenticate,
  validateParams(idParamSchema),
  checkAttachmentOwnership,
  deleteAttachment
);

export default router;

