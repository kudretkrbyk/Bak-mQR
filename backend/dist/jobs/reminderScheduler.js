import cron from "node-cron";
import { Op } from "sequelize";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { Reminder, ServiceRecord, Vehicle, VehicleContact, Workshop } from "../models/index.js";
import { buildReminderMessage } from "../services/messageProviders.js";
export async function runReminderScheduler() {
    const now = new Date();
    const horizon = new Date(now);
    horizon.setUTCDate(horizon.getUTCDate() + 30);
    const records = await ServiceRecord.findAll({
        where: { nextServiceDate: { [Op.between]: [now, horizon] } },
        include: [Vehicle, Workshop]
    });
    let created = 0;
    for (const record of records) {
        const vehicle = record.get("Vehicle");
        const workshop = record.get("Workshop");
        const contact = await VehicleContact.findOne({ where: { vehicleId: vehicle.id, isActive: true } });
        if (!contact || !record.nextServiceDate)
            continue;
        const scheduledAt = new Date(record.nextServiceDate);
        scheduledAt.setUTCDate(scheduledAt.getUTCDate() - 30);
        const [, wasCreated] = await Reminder.findOrCreate({
            where: { serviceRecordId: record.id, type: "NEXT_SERVICE", scheduledAt },
            defaults: {
                workshopId: record.workshopId,
                vehicleId: vehicle.id,
                serviceRecordId: record.id,
                vehicleContactId: contact.id,
                type: "NEXT_SERVICE",
                scheduledAt,
                status: "READY",
                channel: "WHATSAPP_LINK",
                messageTemplateKey: "next_service_30d",
                messageContent: buildReminderMessage(workshop, vehicle, record)
            }
        });
        if (wasCreated)
            created += 1;
    }
    logger.info({ created }, "reminder scheduler completed");
}
export function startReminderScheduler() {
    if (!env.CRON_ENABLED)
        return;
    cron.schedule(env.REMINDER_CRON, () => void runReminderScheduler());
}
