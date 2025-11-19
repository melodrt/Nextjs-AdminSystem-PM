import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma";

// Extender el tipo Request para incluir user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        username: string;
        email?: string;
        role: string;
      };
    }
  }
}

export interface JWTPayload {
  userId: number;
  username: string;
  email?: string;
  role: string;
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "Token de autenticación requerido" });
      return;
    }

    const token = authHeader.substring(7); // Remover "Bearer "

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET no está configurado");
      res.status(500).json({ message: "Error de configuración del servidor" });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as JWTPayload;

    // Verificar que el usuario aún existe
    const user = await prisma.user.findUnique({
      where: { userId: decoded.userId },
      select: {
        userId: true,
        username: true,
        cognitoId: true,
        profilePictureUrl: true,
        teamId: true,
      },
    }) as any;

    if (!user) {
      res.status(401).json({ message: "Usuario no encontrado" });
      return;
    }

    req.user = {
      userId: user.userId,
      username: user.username,
      email: (user as any).email || undefined,
      role: (user as any).role || "user",
    };

    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError") {
      res.status(401).json({ message: "Token inválido" });
      return;
    }

    if (error.name === "TokenExpiredError") {
      res.status(401).json({ message: "Token expirado" });
      return;
    }

    res.status(500).json({ message: "Error al verificar token" });
  }
};

// Middleware para verificar roles
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        message: "No tienes permisos para realizar esta acción",
      });
      return;
    }

    next();
  };
};

// Middleware opcional: autentica si hay token, pero no falla si no hay
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);

      if (process.env.JWT_SECRET) {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        ) as JWTPayload;

        const user = await prisma.user.findUnique({
          where: { userId: decoded.userId },
          select: {
            userId: true,
            username: true,
            cognitoId: true,
            profilePictureUrl: true,
            teamId: true,
          },
        }) as any;

        if (user) {
          req.user = {
            userId: user.userId,
            username: user.username,
            email: (user as any).email || undefined,
            role: (user as any).role || "user",
          };
        }
      }
    }

    next();
  } catch (error) {
    // Si hay error, simplemente continuar sin autenticar
    next();
  }
};

