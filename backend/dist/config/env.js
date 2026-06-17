import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().default(5000),
    DB_HOST: z.string().default("localhost"),
    DB_PORT: z.coerce.number().default(3306),
    DB_NAME: z.string().default("vehicle_maintenance"),
    DB_USER: z.string().default("root"),
    DB_PASSWORD: z.string().default(""),
    JWT_ACCESS_SECRET: z.string().default("change_me"),
    JWT_REFRESH_SECRET: z.string().default("change_me"),
    JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
    JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
    FRONTEND_URL: z.string().default("http://localhost:5173"),
    PUBLIC_APP_URL: z.string().default("http://localhost:5173"),
    UPLOAD_DIR: z.string().default("uploads"),
    MAX_AUDIO_FILE_SIZE_MB: z.coerce.number().default(20),
    SPEECH_TO_TEXT_PROVIDER: z.enum(["mock", "openai", "google"]).default("mock"),
    MESSAGE_PROVIDER: z.enum(["whatsapp_link", "whatsapp_api", "sms"]).default("whatsapp_link"),
    CRON_ENABLED: z.coerce.boolean().default(true),
    REMINDER_CRON: z.string().default("0 9 * * *")
});
export const env = schema.parse(process.env);
