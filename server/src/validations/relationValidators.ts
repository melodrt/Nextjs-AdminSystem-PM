import { z } from "zod";
import prisma from "../lib/prisma";
import { NotFoundError } from "../utils/errors";

// Validar que un proyecto existe
export const validateProjectExists = async (projectId: number): Promise<void> => {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });

  if (!project) {
    throw new NotFoundError("Proyecto");
  }
};

// Validar que un usuario existe
export const validateUserExists = async (userId: number): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { userId },
    select: { userId: true },
  });

  if (!user) {
    throw new NotFoundError("Usuario");
  }
};

// Validar que un equipo existe
export const validateTeamExists = async (teamId: number): Promise<void> => {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { id: true },
  });

  if (!team) {
    throw new NotFoundError("Equipo");
  }
};

// Validar que una tarea existe
export const validateTaskExists = async (taskId: number): Promise<void> => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { id: true },
  });

  if (!task) {
    throw new NotFoundError("Tarea");
  }
};

// Schema de validación con verificación de proyecto
export const projectIdSchema = z
  .number()
  .int()
  .positive()
  .refine(async (id) => {
    await validateProjectExists(id);
    return true;
  }, { message: "El proyecto no existe" });

// Schema de validación con verificación de usuario
export const userIdSchema = z
  .number()
  .int()
  .positive()
  .refine(async (id) => {
    await validateUserExists(id);
    return true;
  }, { message: "El usuario no existe" });

// Schema de validación con verificación de equipo
export const teamIdSchema = z
  .number()
  .int()
  .positive()
  .refine(async (id) => {
    await validateTeamExists(id);
    return true;
  }, { message: "El equipo no existe" });

// Schema de validación con verificación de tarea
export const taskIdSchema = z
  .number()
  .int()
  .positive()
  .refine(async (id) => {
    await validateTaskExists(id);
    return true;
  }, { message: "La tarea no existe" });

