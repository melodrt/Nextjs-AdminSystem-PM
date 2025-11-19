// Clases de error personalizadas

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public code?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    code?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = "Solicitud inválida", code?: string) {
    super(message, 400, true, code);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "No autenticado", code?: string) {
    super(message, 401, true, code);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "No tienes permisos para realizar esta acción", code?: string) {
    super(message, 403, true, code);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = "Recurso", code?: string) {
    super(`${resource} no encontrado`, 404, true, code);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Conflicto con el estado actual del recurso", code?: string) {
    super(message, 409, true, code);
  }
}

export class ValidationError extends AppError {
  public errors: Array<{ field: string; message: string }>;

  constructor(
    errors: Array<{ field: string; message: string }>,
    message: string = "Error de validación"
  ) {
    super(message, 422, true, "VALIDATION_ERROR");
    this.errors = errors;
  }
}

export class UnprocessableEntityError extends AppError {
  constructor(message: string = "No se puede procesar la entidad", code?: string) {
    super(message, 422, true, code);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = "Error interno del servidor", code?: string) {
    super(message, 500, false, code);
  }
}

