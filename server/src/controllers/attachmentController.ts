import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const getAttachments = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { taskId } = req.query;
  try {
    const attachments = await prisma.attachment.findMany({
      where: taskId ? { taskId: Number(taskId) } : undefined,
      include: {
        uploadedBy: true,
        task: true,
      },
      orderBy: {
        id: "desc",
      },
    });
    res.json(attachments);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving attachments: ${error.message}` });
  }
};

export const getAttachmentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  try {
    const attachment = await prisma.attachment.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        uploadedBy: true,
        task: true,
      },
    });

    if (!attachment) {
      res.status(404).json({ message: "Attachment not found" });
      return;
    }

    res.json(attachment);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving attachment: ${error.message}` });
  }
};

export const createAttachment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { fileURL, fileName, taskId, uploadedById } = req.body;

  // Usar el usuario autenticado si no se proporciona uploadedById
  const finalUploadedById = uploadedById || (req.user?.userId);

  if (!finalUploadedById) {
    res.status(400).json({ message: "Uploaded By ID es requerido" });
    return;
  }

  try {
    const newAttachment = await prisma.attachment.create({
      data: {
        fileURL,
        fileName: fileName || null,
        taskId: Number(taskId),
        uploadedById: Number(finalUploadedById),
      },
      include: {
        uploadedBy: true,
        task: true,
      },
    });
    res.status(201).json(newAttachment);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error creating attachment: ${error.message}` });
  }
};

export const updateAttachment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  const { fileURL, fileName } = req.body;
  try {
    const updatedAttachment = await prisma.attachment.update({
      where: {
        id: Number(id),
      },
      data: {
        fileURL,
        fileName,
      },
      include: {
        uploadedBy: true,
        task: true,
      },
    });
    res.json(updatedAttachment);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error updating attachment: ${error.message}` });
  }
};

export const deleteAttachment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  try {
    await prisma.attachment.delete({
      where: {
        id: Number(id),
      },
    });
    res.json({ message: "Attachment deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error deleting attachment: ${error.message}` });
  }
};

