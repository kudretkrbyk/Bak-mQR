import { Router } from "express";
import { createServiceRecord, deleteServiceRecord, getServiceRecord, listServiceRecords, updateServiceRecord } from "../controllers/serviceRecordController.js";
import { authenticate } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { serviceRecordCreateSchema, serviceRecordUpdateSchema } from "../validators/serviceRecordValidator.js";

export const serviceRecordRoutes = Router();
serviceRecordRoutes.use(authenticate);
serviceRecordRoutes.post("/", validateBody(serviceRecordCreateSchema), createServiceRecord);
serviceRecordRoutes.get("/", listServiceRecords);
serviceRecordRoutes.get("/:id", getServiceRecord);
serviceRecordRoutes.put("/:id", validateBody(serviceRecordUpdateSchema), updateServiceRecord);
serviceRecordRoutes.delete("/:id", deleteServiceRecord);
