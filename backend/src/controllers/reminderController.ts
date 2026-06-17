import { Op } from "sequelize";
import { Request, Response } from "express";
import { Reminder, Vehicle, VehicleContact } from "../models/index.js";
import { ok } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";
import { openReminderWithWhatsApp } from "../services/messageProviders.js";

function requireWorkshop(req: Request) {
  if (!req.user?.workshopId) throw new AppError(403, "Servis kullanıcısı gerekli.");
  return req.user.workshopId;
}

export async function listReminders(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  return ok(res, await Reminder.findAll({ where: { workshopId }, include: [Vehicle, VehicleContact], order: [["scheduledAt", "ASC"]] }), "Hatırlatmalar.");
}

export async function todayReminders(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return ok(res, await Reminder.findAll({ where: { workshopId, scheduledAt: { [Op.gte]: start, [Op.lt]: end } }, include: [Vehicle, VehicleContact] }), "Bugünkü hatırlatmalar.");
}

export async function upcomingReminders(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  return ok(res, await Reminder.findAll({ where: { workshopId, scheduledAt: { [Op.gte]: new Date() }, status: { [Op.in]: ["PENDING", "READY"] } }, include: [Vehicle, VehicleContact], limit: 50 }), "Yaklaşan hatırlatmalar.");
}

export async function openWhatsapp(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const reminder = await Reminder.findOne({ where: { id: req.params.id, workshopId } });
  if (!reminder) throw new AppError(404, "Hatırlatma bulunamadı.");
  const vehicle = await Vehicle.findByPk(reminder.vehicleId);
  const contact = reminder.vehicleContactId ? await VehicleContact.findByPk(reminder.vehicleContactId) : null;
  if (!vehicle || !contact) throw new AppError(422, "WhatsApp bağlantısı için telefon bulunamadı.");
  return ok(res, await openReminderWithWhatsApp(reminder, vehicle, contact), "WhatsApp bağlantısı hazır.");
}

export async function markSent(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const reminder = await Reminder.findOne({ where: { id: req.params.id, workshopId } });
  if (!reminder) throw new AppError(404, "Hatırlatma bulunamadı.");
  await reminder.update({ status: "SENT", sentAt: new Date() });
  return ok(res, reminder, "Gönderildi olarak işaretlendi.");
}

export async function cancelReminder(req: Request, res: Response) {
  const workshopId = requireWorkshop(req);
  const reminder = await Reminder.findOne({ where: { id: req.params.id, workshopId } });
  if (!reminder) throw new AppError(404, "Hatırlatma bulunamadı.");
  await reminder.update({ status: "CANCELLED" });
  return ok(res, reminder, "Hatırlatma iptal edildi.");
}
