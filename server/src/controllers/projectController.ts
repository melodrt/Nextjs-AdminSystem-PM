import { Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";
import { NotFoundError } from "../utils/errors";
import { validateTeamExists } from "../validations/relationValidators";

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        tasks: true,
        projectTeams: {
          include: {
            team: true,
          },
        },
      },
    });
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id } = req.params;
  const projectId = parseInt(id);

  try {
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
      include: {
        tasks: {
          include: {
            author: true,
            assignee: true,
          },
        },
        projectTeams: {
          include: {
            team: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundError("Proyecto");
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { name, description, startDate, endDate, teamIds } = req.body;
  
  try {
    // Validar que los equipos existen si se proporcionan
    if (teamIds && Array.isArray(teamIds)) {
      for (const teamId of teamIds) {
        await validateTeamExists(teamId);
      }
    }

    const newProject = await prisma.project.create({
      data: {
        name,
        description,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        projectTeams: teamIds
          ? {
              create: teamIds.map((teamId: number) => ({
                teamId,
              })),
            }
          : undefined,
      },
      include: {
        projectTeams: {
          include: {
            team: true,
          },
        },
      },
    });
    res.status(201).json(newProject);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  const projectId = parseInt(id);
  
  if (isNaN(projectId)) {
    res.status(400).json({ message: "ID inválido" });
    return;
  }

  const { name, description, startDate, endDate, teamIds } = req.body;
  try {
    // Si se proporcionan teamIds, actualizar las relaciones
    if (teamIds) {
      // Eliminar relaciones existentes
      await prisma.projectTeam.deleteMany({
        where: { projectId },
      });

      // Crear nuevas relaciones
      await prisma.projectTeam.createMany({
        data: teamIds.map((teamId: number) => ({
          projectId,
          teamId,
        })),
      });
    }

    const updatedProject = await prisma.project.update({
      where: {
        id: projectId,
      },
      data: {
        name,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      },
      include: {
        tasks: true,
        projectTeams: {
          include: {
            team: true,
          },
        },
      },
    });
    res.json(updatedProject);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error updating project: ${error.message}` });
  }
};

export const deleteProject = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  const projectId = parseInt(id);
  
  if (isNaN(projectId)) {
    res.status(400).json({ message: "ID inválido" });
    return;
  }

  try {
    // Eliminar relaciones primero
    await prisma.projectTeam.deleteMany({
      where: { projectId },
    });

    // Eliminar el proyecto (las tareas se eliminarán en cascada si está configurado)
    await prisma.project.delete({
      where: {
        id: projectId,
      },
    });

    res.json({ message: "Project deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error deleting project: ${error.message}` });
  }
};
