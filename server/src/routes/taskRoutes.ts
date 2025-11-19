import { Router } from "express";
import {
  createTask,
  getTasks,
  getUserTasks,
  updateTaskStatus,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/taskController";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticate, optionalAuth, authorize } from "../middleware/auth";
import { checkTaskOwnership } from "../middleware/resourceOwnership";
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  idParamSchema,
  userIdParamSchema,
  taskIdParamSchema,
} from "../validations/schemas";

const router = Router();

// GET puede ser público (opcional auth)
router.get("/", optionalAuth, getTasks);
router.get("/user/:userId", authenticate, validateParams(userIdParamSchema), getUserTasks);
router.get("/:id", optionalAuth, validateParams(idParamSchema), getTaskById);
// POST requiere autenticación
router.post("/", authenticate, validateBody(createTaskSchema), createTask);
// PUT requiere autenticación y verificación de propiedad
router.put(
  "/:id",
  authenticate,
  validateParams(idParamSchema),
  checkTaskOwnership,
  validateBody(updateTaskSchema),
  updateTask
);
// PATCH requiere autenticación y verificación de propiedad
router.patch(
  "/:taskId/status",
  authenticate,
  validateParams(taskIdParamSchema),
  checkTaskOwnership,
  validateBody(updateTaskStatusSchema),
  updateTaskStatus
);
// DELETE requiere autenticación, verificación de propiedad y rol admin/pm
router.delete(
  "/:id",
  authenticate,
  authorize("admin", "pm"),
  validateParams(idParamSchema),
  checkTaskOwnership,
  deleteTask
);

export default router;
