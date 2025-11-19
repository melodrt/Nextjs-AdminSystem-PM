import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const getComments = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { taskId } = req.query;
  try {
    const comments = await prisma.comment.findMany({
      where: taskId ? { taskId: Number(taskId) } : undefined,
      include: {
        user: true,
        task: true,
      },
      orderBy: {
        id: "desc",
      },
    });
    res.json(comments);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving comments: ${error.message}` });
  }
};

export const getCommentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  try {
    const comment = await prisma.comment.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        user: true,
        task: true,
      },
    });

    if (!comment) {
      res.status(404).json({ message: "Comment not found" });
      return;
    }

    res.json(comment);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving comment: ${error.message}` });
  }
};

export const createComment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { text, taskId, userId } = req.body;

  // Usar el usuario autenticado si no se proporciona userId
  const finalUserId = userId || (req.user?.userId);

  if (!finalUserId) {
    res.status(400).json({ message: "User ID es requerido" });
    return;
  }

  try {
    const newComment = await prisma.comment.create({
      data: {
        text,
        taskId: Number(taskId),
        userId: Number(finalUserId),
      },
      include: {
        user: true,
        task: true,
      },
    });
    res.status(201).json(newComment);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error creating comment: ${error.message}` });
  }
};

export const updateComment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  const { text } = req.body;
  try {
    const updatedComment = await prisma.comment.update({
      where: {
        id: Number(id),
      },
      data: {
        text,
      },
      include: {
        user: true,
        task: true,
      },
    });
    res.json(updatedComment);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error updating comment: ${error.message}` });
  }
};

export const deleteComment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  try {
    await prisma.comment.delete({
      where: {
        id: Number(id),
      },
    });
    res.json({ message: "Comment deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error deleting comment: ${error.message}` });
  }
};

