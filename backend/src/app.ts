import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { routes } from "./routes/index.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const swaggerDocument = {
  openapi: "3.0.0",
  info: { title: "Vehicle Maintenance API", version: "0.1.0" },
  paths: {
    "/api/auth/login": { post: { summary: "JWT login" } },
    "/api/service-records": { post: { summary: "Tek işlemde araç, telefon ve bakım kaydı oluşturur" }, get: { summary: "Bakım kayıtları" } },
    "/api/public/vehicles/{publicToken}": { get: { summary: "Public QR araç sayfası verisi" } }
  }
};

export const app = express();

app.use(helmet());
app.use(cors({ origin: [env.FRONTEND_URL, env.PUBLIC_APP_URL], credentials: true }));
app.use(rateLimit({ windowMs: 60_000, max: 300 }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use((pinoHttp as unknown as typeof import("pino-http").default)({ logger }));
app.use("/uploads", express.static(env.UPLOAD_DIR));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get("/health", (_req, res) => res.json({ success: true, data: { status: "ok" } }));
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);
