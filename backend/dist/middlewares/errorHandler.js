import { ZodError } from "zod";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
export class AppError extends Error {
    statusCode;
    errors;
    constructor(statusCode, message, errors) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
    }
}
export function notFound(_req, _res, next) {
    next(new AppError(404, "Kaynak bulunamadı."));
}
export function errorHandler(error, _req, res, _next) {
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
