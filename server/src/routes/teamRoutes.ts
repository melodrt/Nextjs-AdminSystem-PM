import { Router } from "express";

import {
  getTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam,
} from "../controllers/teamController";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticate, optionalAuth, authorize } from "../middleware/auth";
import {
  createTeamSchema,
  updateTeamSchema,
  idParamSchema,
} from "../validations/schemas";
import { writeLimiter } from "../middleware/rateLimiter";

const router = Router();

// GET puede ser público (opcional auth)
router.get("/", optionalAuth, getTeams);
router.get("/:id", optionalAuth, validateParams(idParamSchema), getTeamById);
// POST solo para admin y pm
router.post("/", writeLimiter, authenticate, authorize("admin", "pm"), validateBody(createTeamSchema), createTeam);
// PUT solo para admin y pm
router.put(
  "/:id",
  writeLimiter,
  authenticate,
  authorize("admin", "pm"),
  validateParams(idParamSchema),
  validateBody(updateTeamSchema),
  updateTeam
);
// DELETE solo para admin
router.delete("/:id", writeLimiter, authenticate, authorize("admin"), validateParams(idParamSchema), deleteTeam);

export default router;
