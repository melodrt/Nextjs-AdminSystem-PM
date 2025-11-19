import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const getTeams = async (req: Request, res: Response): Promise<void> => {
  try {
    const teams = await prisma.team.findMany({
      include: {
        user: true,
        projectTeams: {
          include: {
            project: true,
          },
        },
      },
    });

    const teamsWithUsernames = await Promise.all(
      teams.map(async (team: any) => {
        const productOwner = team.productOwnerUserId
          ? await prisma.user.findUnique({
              where: { userId: team.productOwnerUserId },
              select: { username: true },
            })
          : null;

        const projectManager = team.projectManagerUserId
          ? await prisma.user.findUnique({
              where: { userId: team.projectManagerUserId },
              select: { username: true },
            })
          : null;

        return {
          ...team,
          productOwnerUsername: productOwner?.username,
          projectManagerUsername: projectManager?.username,
        };
      })
    );

    res.json(teamsWithUsernames);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving teams: ${error.message}` });
  }
};

export const getTeamById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  try {
    const team = await prisma.team.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        user: true,
        projectTeams: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!team) {
      res.status(404).json({ message: "Team not found" });
      return;
    }

    const productOwner = team.productOwnerUserId
      ? await prisma.user.findUnique({
          where: { userId: team.productOwnerUserId },
          select: { username: true },
        })
      : null;

    const projectManager = team.projectManagerUserId
      ? await prisma.user.findUnique({
          where: { userId: team.projectManagerUserId },
          select: { username: true },
        })
      : null;

    res.json({
      ...team,
      productOwnerUsername: productOwner?.username,
      projectManagerUsername: projectManager?.username,
    });
  } catch (error: any) {
    res.status(500).json({ message: `Error retrieving team: ${error.message}` });
  }
};

export const createTeam = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { teamName, productOwnerUserId, projectManagerUserId } = req.body;
  try {
    const newTeam = await prisma.team.create({
      data: {
        teamName,
        productOwnerUserId: productOwnerUserId || null,
        projectManagerUserId: projectManagerUserId || null,
      },
      include: {
        user: true,
      },
    });
    res.status(201).json(newTeam);
  } catch (error: any) {
    res.status(500).json({ message: `Error creating team: ${error.message}` });
  }
};

export const updateTeam = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  const { teamName, productOwnerUserId, projectManagerUserId } = req.body;
  try {
    const updatedTeam = await prisma.team.update({
      where: {
        id: Number(id),
      },
      data: {
        teamName,
        productOwnerUserId: productOwnerUserId !== undefined ? productOwnerUserId : undefined,
        projectManagerUserId: projectManagerUserId !== undefined ? projectManagerUserId : undefined,
      },
      include: {
        user: true,
        projectTeams: {
          include: {
            project: true,
          },
        },
      },
    });
    res.json(updatedTeam);
  } catch (error: any) {
    res.status(500).json({ message: `Error updating team: ${error.message}` });
  }
};

export const deleteTeam = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  try {
    // Eliminar relaciones primero
    await prisma.projectTeam.deleteMany({
      where: { teamId: Number(id) },
    });

    // Actualizar usuarios para que no tengan teamId
    await prisma.user.updateMany({
      where: { teamId: Number(id) },
      data: { teamId: null },
    });

    // Eliminar el equipo
    await prisma.team.delete({
      where: {
        id: Number(id),
      },
    });

    res.json({ message: "Team deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ message: `Error deleting team: ${error.message}` });
  }
};
