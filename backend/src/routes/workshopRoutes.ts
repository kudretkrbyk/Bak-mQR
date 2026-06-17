import { Router } from "express";
import multer from "multer";
import { getSettings, updateSettings, uploadLogo } from "../controllers/workshopController.js";
import { authenticate } from "../middlewares/auth.js";

const upload = multer({ dest: "uploads" });

export const workshopRoutes = Router();
workshopRoutes.use(authenticate);
workshopRoutes.get("/settings", getSettings);
workshopRoutes.put("/settings", updateSettings);
workshopRoutes.post("/logo", upload.single("logo"), uploadLogo);
