import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export class AppError extends Error {
  constructor(public statusCode: number, message: string, public errors?: unknown[]) {
    super(message);
  }
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, "Kaynak bulunamadı."));
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(422).json({
      success: false,
      message: "Validasyon hatası.",
      errors: error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ success: false, message: error.message, errors: error.errors });
  }

  logger.error(error);
  return res.status(500).json({
    success: false,
    message: "Beklenmeyen bir hata oluştu.",
    stack: env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined
  });
}
