import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User, Workshop } from "../models/index.js";
import { AppError } from "../middlewares/errorHandler.js";
export class AuthService {
    async login(email, password) {
        const user = await User.findOne({ where: { email }, include: [Workshop] });
        if (!user || !await bcrypt.compare(password, user.passwordHash))
            throw new AppError(401, "E-posta veya şifre hatalı.");
        if (!user.isActive)
            throw new AppError(403, "Kullanıcı pasif.");
        const workshop = user.get("Workshop");
        if (workshop && !workshop.isActive)
            throw new AppError(403, "Servis hesabı pasif.");
        await user.update({ lastLoginAt: new Date() });
        return this.issueTokens(user);
    }
    issueTokens(user) {
        const payload = { id: user.id, workshopId: user.workshopId, role: user.role, email: user.email };
        return {
            user: { id: user.id, name: user.name, email: user.email, role: user.role, workshopId: user.workshopId },
            accessToken: jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN }),
            refreshToken: jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN })
        };
    }
    refresh(refreshToken) {
        try {
            const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
            return User.findByPk(payload.id).then((user) => {
                if (!user || !user.isActive)
                    throw new AppError(401, "Refresh token geçersiz.");
                return this.issueTokens(user);
            });
        }
        catch {
            throw new AppError(401, "Refresh token geçersiz.");
        }
    }
}
