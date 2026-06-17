import { Request, Response } from "express";
import { Workshop } from "../models/index.js";
import { ok } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";

function requireWorkshop(req: Request) {
  if (!req.user?.workshopId) throw new AppError(403, "Servis kullanıcısı gerekli.");
  return req.user.workshopId;
}

export async function getSettings(req: Request, res: Response) {
  const workshop = await Workshop.findByPk(requireWorkshop(req));
  return ok(res, workshop, "Servis ayarları.");
}

export async function updateSettings(req: Request, res: Response) {
  const workshop = await Workshop.findByPk(requireWorkshop(req));
  if (!workshop) throw new AppError(404, "Servis bulunamadı.");
  await workshop.update(req.body);
  return ok(res, workshop, "Servis ayarları güncellendi.");
}

export async function uploadLogo(req: Request, res: Response) {
  const workshop = await Workshop.findByPk(requireWorkshop(req));
  if (!workshop || !req.file) throw new AppError(422, "Logo dosyası gerekli.");
  await workshop.update({ logoUrl: `/${req.file.path}` });
  return ok(res, workshop, "Logo yüklendi.");
}
