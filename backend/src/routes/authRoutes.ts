import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, logout, me, refresh } from "../controllers/authController.js";
import { authenticate } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { loginSchema, refreshSchema } from "../validators/authValidator.js";

export const authRoutes = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

authRoutes.post("/login", loginLimiter, validateBody(loginSchema), login);
authRoutes.post("/refresh", validateBody(refreshSchema), refresh);
authRoutes.post("/logout", authenticate, logout);
authRoutes.get("/me", authenticate, me);
