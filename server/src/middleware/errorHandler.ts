import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  InternalServerError,
} from "../utils/errors";

// Logging estructurado
const logError = (error: AppError | Error, req: Request) => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    method: req.method,
    path: req.path,
    statusCode: error instanceof AppError ? error.statusCode : 500,
    message: error.message,
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    user: (req as any).user?.userId || "anonymous",
    ip: req.ip || req.socket.remoteAddress,
    userAgent: req.get("user-agent"),
  };

  // En desarrollo, mostrar en consola
  if (process.env.NODE_ENV === "development") {
    console.error("❌ Error:", JSON.stringify(logData, null, 2));
  } else {
    // En producción, aquí podrías enviar a un servicio de logging (Sentry, LogRocket, etc.)
    console.error(JSON.stringify(logData));
  }
};

export const errorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Si es un error de Zod (validación)
  if (error instanceof ZodError) {
    const validationError = new ValidationError(
      error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }))
    );
    logError(validationError, req);
    res.status(validationError.statusCode).json({
      message: validationError.message,
      errors: validationError.errors,
      code: validationError.code,
    });
    return;
  }

  // Si es un error de Prisma
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    handlePrismaError(error, req, res);
    return;
  }

  // Si es un error personalizado de la aplicación
  if (error instanceof AppError) {
    logError(error, req);
    res.status(error.statusCode).json({
      message: error.message,
      code: error.code,
      ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
    return;
  }

  // Error inesperado
  const internalError = new InternalServerError(
    process.env.NODE_ENV === "development" ? error.message : "Error interno del servidor"
  );
  logError(internalError, req);
  res.status(500).json({
    message: internalError.message,
    code: "INTERNAL_SERVER_ERROR",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
};

const handlePrismaError = (
  error: Prisma.PrismaClientKnownRequestError,
  req: Request,
  res: Response
): void => {
  logError(error, req);

  switch (error.code) {
    case "P2002":
      // Unique constraint violation
      const field = (error.meta?.target as string[])?.[0] || "campo";
      res.status(409).json({
        message: `El ${field} ya existe`,
        code: "UNIQUE_CONSTRAINT_VIOLATION",
        field,
      });
      break;

    case "P2025":
      // Record not found
      res.status(404).json({
        message: "Recurso no encontrado",
        code: "RECORD_NOT_FOUND",
      });
      break;

    case "P2003":
      // Foreign key constraint violation
      res.status(400).json({
        message: "Referencia inválida: el recurso relacionado no existe",
        code: "FOREIGN_KEY_CONSTRAINT_VIOLATION",
      });
      break;

    case "P2014":
      // Required relation violation
      res.status(400).json({
        message: "Relación requerida no proporcionada",
        code: "REQUIRED_RELATION_VIOLATION",
      });
      break;

    default:
      res.status(500).json({
        message: "Error en la base de datos",
        code: "DATABASE_ERROR",
        ...(process.env.NODE_ENV === "development" && {
          prismaCode: error.code,
          meta: error.meta,
        }),
      });
  }
};

// Middleware para manejar rutas no encontradas
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new NotFoundError(`Ruta ${req.method} ${req.path}`);
  res.status(404).json({
    message: error.message,
    code: "ROUTE_NOT_FOUND",
    path: req.path,
    method: req.method,
  });
};

