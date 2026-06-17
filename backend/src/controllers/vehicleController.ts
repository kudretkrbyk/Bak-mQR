import { Request, Response } from "express";
import { Vehicle, ServiceRecord } from "../models/index.js";
import { ok } from "../utils/apiResponse.js";
import { VehicleRepository } from "../repositories/vehicleRepository.js";
import { AppError } from "../middlewares/errorHandler.js";
import { createPublicToken } from "../utils/token.js";
import { generateQrDataUrl, publicVehicleUrl } from "../services/qrService.js";

const repo = new VehicleRepository();

function requireWorkshop(req: Request) {
  if (!req.user?.workshopId) throw new AppError(403, "Servis kullanıcısı gerekli.");
  return req.user.workshopId;
}

export async function listVehicles(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  return ok(res, await Vehicle.findAll({ where: { workshopId }, order: [["updatedAt", "DESC"]], limit: 100 }), "Araçlar.");
}

export async function searchVehicles(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  return ok(res, await repo.search(workshopId, String(req.query.q ?? "")), "Arama sonuçları.");
}

export async function getVehicle(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const vehicle = await repo.getVehicleWithRecords(workshopId, Number(req.params.id));
  if (!vehicle) throw new AppError(404, "Araç bulunamadı.");
  return ok(res, vehicle, "Araç detayı.");
}

export async function updateVehicle(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const vehicle = await Vehicle.findOne({ where: { id: req.params.id, workshopId } });
  if (!vehicle) throw new AppError(404, "Araç bulunamadı.");
  await vehicle.update(req.body);
  return ok(res, vehicle, "Araç güncellendi.");
}

export async function vehicleRecords(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  return ok(res, await ServiceRecord.findAll({ where: { vehicleId: req.params.id, workshopId }, order: [["serviceDate", "DESC"]] }), "Araç bakım kayıtları.");
}

export async function vehicleQr(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const vehicle = await Vehicle.findOne({ where: { id: req.params.id, workshopId } });
  if (!vehicle) throw new AppError(404, "Araç bulunamadı.");
  if (!vehicle.publicToken) await vehicle.update({ publicToken: createPublicToken() });
  if (!vehicle.qrCodeUrl) await vehicle.update({ qrCodeUrl: await generateQrDataUrl(vehicle.publicToken!) });
  return ok(res, { qrCodeUrl: vehicle.qrCodeUrl, qrUrl: publicVehicleUrl(vehicle.publicToken!) }, "QR kod.");
}

export async function regeneratePublicToken(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const vehicle = await Vehicle.findOne({ where: { id: req.params.id, workshopId } });
  if (!vehicle) throw new AppError(404, "Araç bulunamadı.");
  const publicToken = createPublicToken();
  await vehicle.update({ publicToken, qrCodeUrl: await generateQrDataUrl(publicToken) });
  return ok(res, { qrCodeUrl: vehicle.qrCodeUrl, qrUrl: publicVehicleUrl(publicToken) }, "Public token yenilendi.");
}
