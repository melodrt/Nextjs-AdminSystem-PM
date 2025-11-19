import { z } from "zod";

// Schema específico para registro (password requerido)
export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "El username debe tener al menos 3 caracteres")
    .max(50, "El username no puede tener más de 50 caracteres"),
  email: z
    .union([
      z.string().email("Email inválido"),
      z.string().length(0),
      z.undefined(),
    ])
    .optional()
    .transform((val) => (val && val.trim() !== "" ? val.trim() : undefined)),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  profilePictureUrl: z
    .union([
      z.string().url("URL inválida"),
      z.string().length(0),
      z.undefined(),
    ])
    .optional()
    .transform((val) => (val && val.trim() !== "" ? val.trim() : undefined)),
  teamId: z.number().int().positive().optional(),
});

// Schema para actualizar usuario (password opcional)
export const createUserSchema = z.object({
  username: z
    .string()
    .min(3, "El username debe tener al menos 3 caracteres")
    .max(50, "El username no puede tener más de 50 caracteres"),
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

