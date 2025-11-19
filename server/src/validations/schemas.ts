import { z } from "zod";

// Validaciones de Usuario
export const createUserSchema = z.object({
  username: z.string().min(3, "El username debe tener al menos 3 caracteres").max(50, "El username no puede tener más de 50 caracteres"),
  email: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.trim() === "" || z.string().email().safeParse(val).success,
      { message: "Email inválido" }
    )
    .transform((val) => (val && val.trim() !== "" ? val.trim() : undefined)),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").optional(),
  cognitoId: z.string().optional(),
  profilePictureUrl: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.trim() === "" || z.string().url().safeParse(val).success,
      { message: "URL inválida" }
    )
    .transform((val) => (val && val.trim() !== "" ? val.trim() : undefined)),
  teamId: z.number().int().positive().optional(),
  role: z.enum(["user", "admin", "pm"]).optional(),
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username es requerido"),
  password: z.string().min(1, "Password es requerido"),
});

export const updateUserSchema = z.object({
  username: z.string().min(3).max(50).optional(),
  email: z.string().email().optional(),
  profilePictureUrl: z.string().url().optional(),
  teamId: z.number().int().positive().optional(),
  role: z.enum(["user", "admin", "pm"]).optional(),
});

// Validaciones de Proyecto
export const createProjectSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(200),
  description: z.string().max(1000).optional(),
  startDate: z.string().datetime().optional().or(z.date().optional()),
  endDate: z.string().datetime().optional().or(z.date().optional()),
  teamIds: z.array(z.number().int().positive()).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  startDate: z.string().datetime().optional().or(z.date().optional()),
  endDate: z.string().datetime().optional().or(z.date().optional()),
  teamIds: z.array(z.number().int().positive()).optional(),
});

// Validaciones de Tarea
export const createTaskSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  description: z.string().max(2000).optional(),
  status: z
    .enum(["To Do", "Work In Progress", "Under Review", "Completed"])
    .optional(),
  priority: z
    .enum(["Urgent", "High", "Medium", "Low", "Backlog"])
    .optional(),
  tags: z.string().max(500).optional(),
  startDate: z.string().datetime().optional().or(z.date().optional()),
  dueDate: z.string().datetime().optional().or(z.date().optional()),
  points: z.number().int().min(0).max(100).optional(),
  projectId: z.number().int().positive("Project ID debe ser un número positivo"),
  authorUserId: z.number().int().positive("Author User ID debe ser un número positivo"),
  assignedUserId: z.number().int().positive().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  status: z
    .enum(["To Do", "Work In Progress", "Under Review", "Completed"])
    .optional(),
  priority: z
    .enum(["Urgent", "High", "Medium", "Low", "Backlog"])
    .optional(),
  tags: z.string().max(500).optional(),
  startDate: z.string().datetime().optional().or(z.date().optional()),
  dueDate: z.string().datetime().optional().or(z.date().optional()),
  points: z.number().int().min(0).max(100).optional(),
  assignedUserId: z.number().int().positive().optional(),
});

export const updateTaskStatusSchema = z.object({
  status: z.enum(["To Do", "Work In Progress", "Under Review", "Completed"]),
});

// Validaciones de Equipo
export const createTeamSchema = z.object({
  teamName: z.string().min(1, "El nombre del equipo es requerido").max(100),
  productOwnerUserId: z.number().int().positive().optional(),
  projectManagerUserId: z.number().int().positive().optional(),
});

export const updateTeamSchema = z.object({
  teamName: z.string().min(1).max(100).optional(),
  productOwnerUserId: z.number().int().positive().optional().nullable(),
  projectManagerUserId: z.number().int().positive().optional().nullable(),
});

// Validaciones de Comentario
export const createCommentSchema = z.object({
  text: z.string().min(1, "El texto del comentario es requerido").max(2000),
  taskId: z.number().int().positive("Task ID debe ser un número positivo"),
  userId: z.number().int().positive("User ID debe ser un número positivo"),
});

export const updateCommentSchema = z.object({
  text: z.string().min(1).max(2000),
});

// Validaciones de Adjunto
export const createAttachmentSchema = z.object({
  fileURL: z.string().url("Debe ser una URL válida"),
  fileName: z.string().max(255).optional(),
  taskId: z.number().int().positive("Task ID debe ser un número positivo"),
  uploadedById: z.number().int().positive("Uploaded By ID debe ser un número positivo"),
});

export const updateAttachmentSchema = z.object({
  fileURL: z.string().url().optional(),
  fileName: z.string().max(255).optional(),
});

// Validaciones de parámetros (solo para params de URL)
export const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "ID debe ser un número"),
});

export const userIdParamSchema = z.object({
  userId: z.string().regex(/^\d+$/, "User ID debe ser un número"),
});

export const taskIdParamSchema = z.object({
  taskId: z.string().regex(/^\d+$/, "Task ID debe ser un número"),
});

export const cognitoIdParamSchema = z.object({
  cognitoId: z.string().min(1),
});

