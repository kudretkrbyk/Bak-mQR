import { Request, Response } from "express";
import { ok } from "../utils/apiResponse.js";
import { AuthService } from "../services/authService.js";

const service = new AuthService();

export async function login(req: Request, res: Response) {
  return ok(res, await service.login(req.body.email, req.body.password), "Giriş başarılı.");
}

export async function refresh(req: Request, res: Response) {
  return ok(res, await service.refresh(req.body.refreshToken), "Token yenilendi.");
}

export async function logout(_req: Request, res: Response) {
  return ok(res, null, "Çıkış yapıldı.");
}

export async function me(req: Request, res: Response) {
  return ok(res, req.user, "Oturum bilgisi.");
}
