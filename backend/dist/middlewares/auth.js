import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";
export function authenticate(req, _res, next) {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token)
        throw new AppError(401, "Oturum gerekli.");
    try {
        req.user = jwt.verify(token, env.JWT_ACCESS_SECRET);
        next();
    }
    catch {
        throw new AppError(401, "Geçersiz oturum.");
    }
}
export function authorize(...roles) {
    return (req, _res, next) => {
        if (!req.user || !roles.includes(req.user.role))
            throw new AppError(403, "Yetkiniz yok.");
        next();
    };
}
