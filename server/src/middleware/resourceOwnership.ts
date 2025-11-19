import { Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";
import { ForbiddenError, NotFoundError } from "../utils/errors";

// Verificar que el usuario es el autor de una tarea
export const checkTaskOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const taskId = parseInt(req.params.id || req.params.taskId);
    if (isNaN(taskId)) {
      res.status(400).json({ message: "ID inválido" });
      return;
    }

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { authorUserId: true, assignedUserId: true },
    });

    if (!task) {
      throw new NotFoundError("Tarea");
    }

    // Permitir si es el autor, asignado, o admin/pm
    const isAuthor = task.authorUserId === req.user.userId;
    const isAssigned = task.assignedUserId === req.user.userId;
    const isAdminOrPM = req.user.role === "admin" || req.user.role === "pm";

    if (!isAuthor && !isAssigned && !isAdminOrPM) {
      throw new ForbiddenError("Solo el autor, asignado o administradores pueden modificar esta tarea");
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Verificar que el usuario es el autor de un comentario
export const checkCommentOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const commentId = parseInt(req.params.id);
    if (isNaN(commentId)) {
      res.status(400).json({ message: "ID inválido" });
      return;
    }

    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { userId: true, task: { select: { authorUserId: true } } },
    });

    if (!comment) {
      throw new NotFoundError("Comentario");
    }

    // Permitir si es el autor del comentario, autor de la tarea, o admin/pm
    const isCommentAuthor = comment.userId === req.user.userId;
    const isTaskAuthor = comment.task.authorUserId === req.user.userId;
    const isAdminOrPM = req.user.role === "admin" || req.user.role === "pm";

    if (!isCommentAuthor && !isTaskAuthor && !isAdminOrPM) {
      throw new ForbiddenError("Solo el autor del comentario, autor de la tarea o administradores pueden modificar este comentario");
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Verificar que el usuario es el autor de un adjunto
export const checkAttachmentOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const attachmentId = parseInt(req.params.id);
    if (isNaN(attachmentId)) {
      res.status(400).json({ message: "ID inválido" });
      return;
    }

    const attachment = await prisma.attachment.findUnique({
      where: { id: attachmentId },
      select: { uploadedById: true, task: { select: { authorUserId: true } } },
    });

    if (!attachment) {
      throw new NotFoundError("Adjunto");
    }

    // Permitir si es el que subió el adjunto, autor de la tarea, o admin/pm
    const isUploader = attachment.uploadedById === req.user.userId;
    const isTaskAuthor = attachment.task.authorUserId === req.user.userId;
    const isAdminOrPM = req.user.role === "admin" || req.user.role === "pm";

    if (!isUploader && !isTaskAuthor && !isAdminOrPM) {
      throw new ForbiddenError("Solo quien subió el adjunto, autor de la tarea o administradores pueden modificar este adjunto");
    }

    next();
  } catch (error) {
    next(error);
  }
};

