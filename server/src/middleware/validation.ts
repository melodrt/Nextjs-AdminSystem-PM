import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export const validate = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validar body, query y params según el schema
      const dataToValidate = {
        ...req.body,
        ...req.query,
        ...req.params,
      };

      const validatedData = await schema.parseAsync(dataToValidate) as Record<string, any>;

      // Separar los datos validados de vuelta
      req.body = validatedData;
      req.query = {} as any;
      req.params = {} as any;

      // Asignar params y query si existen en el schema
      Object.keys(validatedData).forEach((key) => {
        if (req.params.hasOwnProperty(key)) {
          req.params[key] = String(validatedData[key]);
        }
        if (req.query.hasOwnProperty(key)) {
          req.query[key] = validatedData[key];
        }
      });

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        return res.status(400).json({
          message: "Error de validación",
          errors,
        });
      }

      return res.status(500).json({
        message: "Error interno del servidor",
      });
    }
  };
};

// Helper para validar solo body
export const validateBody = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body) as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        return res.status(400).json({
          message: "Error de validación",
          errors,
        });
      }

      return res.status(500).json({
        message: "Error interno del servidor",
      });
    }
  };
};

// Helper para validar solo params
export const validateParams = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = await schema.parseAsync(req.params) as Record<string, any>;
      // Convertir strings a números si es necesario
      Object.keys(validated).forEach((key) => {
        if (key === "id" || key === "userId" || key === "taskId") {
          req.params[key] = String(validated[key]);
        } else {
          req.params[key] = String(validated[key]);
        }
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        return res.status(400).json({
          message: "Error de validación",
          errors,
        });
      }

      return res.status(500).json({
        message: "Error interno del servidor",
      });
    }
  };
};

// Helper para validar solo query
export const validateQuery = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = await schema.parseAsync(req.query) as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        return res.status(400).json({
          message: "Error de validación",
          errors,
        });
      }

      return res.status(500).json({
        message: "Error interno del servidor",
      });
    }
  };
};

