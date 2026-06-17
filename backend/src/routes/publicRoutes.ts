import { Router } from "express";
import { publicQr, publicVehicle } from "../controllers/publicController.js";

export const publicRoutes = Router();
publicRoutes.get("/vehicles/:publicToken", publicVehicle);
publicRoutes.get("/vehicles/:publicToken/qr", publicQr);
