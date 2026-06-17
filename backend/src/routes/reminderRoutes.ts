import { Router } from "express";
import { cancelReminder, listReminders, markSent, openWhatsapp, todayReminders, upcomingReminders } from "../controllers/reminderController.js";
import { authenticate } from "../middlewares/auth.js";

export const reminderRoutes = Router();
reminderRoutes.use(authenticate);
reminderRoutes.get("/", listReminders);
reminderRoutes.get("/today", todayReminders);
reminderRoutes.get("/upcoming", upcomingReminders);
reminderRoutes.post("/:id/open-whatsapp", openWhatsapp);
reminderRoutes.post("/:id/mark-sent", markSent);
reminderRoutes.post("/:id/cancel", cancelReminder);
