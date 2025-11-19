import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma";
import { JWTPayload } from "../middleware/auth";
import { ConflictError, BadRequestError } from "../utils/errors";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// Función para generar token JWT
const generateToken = (payload: JWTPayload): string => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no está configurado");
  }
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
};

// Registro de usuario
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username, email, password, profilePictureUrl, teamId } = req.body;

    // Limpiar email si está vacío
    const cleanEmail = email && email.trim() !== "" ? email.trim() : null;

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          ...(cleanEmail ? [{ email: cleanEmail }] : []),
        ],
      },
    });

    if (existingUser) {
      throw new ConflictError("El usuario o email ya existe");
    }

    // Hashear password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const newUser = await prisma.user.create({
      data: {
        username,
        email: cleanEmail,
        password: hashedPassword,
        profilePictureUrl: profilePictureUrl && profilePictureUrl.trim() !== "" ? profilePictureUrl.trim() : null,
        teamId: teamId || null,
        role: "user",
      },
      select: {
        userId: true,
        username: true,
        email: true,
        profilePictureUrl: true,
        teamId: true,
        role: true,
      },
    });

    // Generar token
    const token = generateToken({
      userId: newUser.userId,
      username: newUser.username,
      email: newUser.email || undefined,
      role: newUser.role,
    });

    res.status(201).json({
      message: "Usuario registrado exitosamente",
      user: newUser,
      token,
    });
  } catch (error) {
    next(error);
  }
};

// Login de usuario
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    // Buscar usuario por username o email
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email: username }, // Permitir login con email también
        ],
      },
    });

    if (!user) {
      res.status(401).json({
        message: "Credenciales inválidas",
      });
      return;
    }

    // Verificar password si existe
    if (user.password) {
      if (!password) {
        res.status(401).json({
          message: "Password requerido",
        });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        res.status(401).json({
          message: "Credenciales inválidas",
        });
        return;
      }
    } else {
      // Si no tiene password, solo permitir si viene de Cognito
      if (!user.cognitoId) {
        res.status(401).json({
          message: "Este usuario requiere autenticación externa",
        });
        return;
      }
    }

    // Generar token
    const token = generateToken({
      userId: user.userId,
      username: user.username,
      email: user.email || undefined,
      role: user.role,
    });

    res.json({
      message: "Login exitoso",
      user: {
        userId: user.userId,
        username: user.username,
        email: user.email,
        profilePictureUrl: user.profilePictureUrl,
        teamId: user.teamId,
        role: user.role,
      },
      token,
    });
  } catch (error: any) {
    console.error("Error en login:", error);
    res.status(500).json({
      message: "Error al iniciar sesión",
      error: error.message,
    });
  }
};

// Obtener usuario actual
export const getCurrentUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { userId: req.user.userId },
      select: {
        userId: true,
        username: true,
        email: true,
        profilePictureUrl: true,
        teamId: true,
        role: true,
        team: {
          select: {
            id: true,
            teamName: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ message: "Usuario no encontrado" });
      return;
    }

    res.json(user);
  } catch (error: any) {
    res.status(500).json({
      message: "Error al obtener usuario",
      error: error.message,
    });
  }
};

// Cambiar password
export const changePassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "No autenticado" });
      return;
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({
        message: "Current password y new password son requeridos",
      });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({
        message: "La nueva contraseña debe tener al menos 6 caracteres",
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { userId: req.user.userId },
      select: { password: true },
    });

    if (!user || !user.password) {
      res.status(400).json({
        message: "Este usuario no tiene contraseña configurada",
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      res.status(401).json({
        message: "Contraseña actual incorrecta",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { userId: req.user.userId },
      data: { password: hashedPassword },
    });

    res.json({ message: "Contraseña actualizada exitosamente" });
  } catch (error: any) {
    res.status(500).json({
      message: "Error al cambiar contraseña",
      error: error.message,
    });
  }
};

