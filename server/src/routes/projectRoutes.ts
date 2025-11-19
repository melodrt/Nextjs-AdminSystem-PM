import { Router } from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/projectController";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticate, optionalAuth, authorize } from "../middleware/auth";
import {
  createProjectSchema,
  updateProjectSchema,
  idParamSchema,
} from "../validations/schemas";

const router = Router();

// Rutas específicas antes de las rutas con parámetros
// GET puede ser público (opcional auth para obtener más datos si está autenticado)
router.get("/", optionalAuth, getProjects);
// POST requiere autenticación (cualquier usuario autenticado puede crear proyectos)
router.post("/", authenticate, validateBody(createProjectSchema), createProject);

// Rutas con parámetros
router.get("/:id", optionalAuth, validateParams(idParamSchema), getProjectById);
// PUT requiere autenticación (cualquier usuario autenticado puede actualizar)
router.put(
  "/:id",
  authenticate,
  validateParams(idParamSchema),
  validateBody(updateProjectSchema),
  updateProject
);
// DELETE solo para admin y pm
router.delete(
  "/:id",
  authenticate,
  authorize("admin", "pm"),
  validateParams(idParamSchema),
  deleteProject
);

export default router;
