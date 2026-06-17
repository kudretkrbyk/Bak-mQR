import { Router } from "express";
import { getVehicle, listVehicles, regeneratePublicToken, searchVehicles, updateVehicle, vehicleQr, vehicleRecords } from "../controllers/vehicleController.js";
import { authenticate } from "../middlewares/auth.js";

export const vehicleRoutes = Router();
vehicleRoutes.use(authenticate);
vehicleRoutes.get("/", listVehicles);
vehicleRoutes.get("/search", searchVehicles);
vehicleRoutes.get("/:id", getVehicle);
vehicleRoutes.put("/:id", updateVehicle);
vehicleRoutes.get("/:id/service-records", vehicleRecords);
vehicleRoutes.get("/:id/qr", vehicleQr);
vehicleRoutes.post("/:id/regenerate-public-token", regeneratePublicToken);
