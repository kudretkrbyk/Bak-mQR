import { Router } from "express";
import { authRoutes } from "./authRoutes.js";
import { publicRoutes } from "./publicRoutes.js";
import { reminderRoutes } from "./reminderRoutes.js";
import { serviceRecordRoutes } from "./serviceRecordRoutes.js";
import { vehicleRoutes } from "./vehicleRoutes.js";
import { voiceRoutes } from "./voiceRoutes.js";
import { workshopRoutes } from "./workshopRoutes.js";

export const routes = Router();
routes.use("/auth", authRoutes);
routes.use("/service-records", serviceRecordRoutes);
routes.use("/vehicles", vehicleRoutes);
routes.use("/reminders", reminderRoutes);
routes.use("/workshop", workshopRoutes);
routes.use("/voice", voiceRoutes);
routes.use("/public", publicRoutes);
