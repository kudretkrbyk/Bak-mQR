import { Reminder, Vehicle, VehicleContact, Workshop } from "../models/index.js";
import { publicVehicleUrl } from "./qrService.js";

export type SendMessageInput = {
  phone: string;
  message: string;
};

export type SendMessageResult = {
  provider: string;
  url?: string;
  status: "OPENED" | "SENT";
};

export interface MessageProvider {
  sendMessage(input: SendMessageInput): Promise<SendMessageResult>;
}

export class WhatsAppLinkProvider implements MessageProvider {
  async sendMessage(input: SendMessageInput) {
    return {
      provider: "whatsapp_link",
      status: "OPENED" as const,
      url: `https://wa.me/${input.phone}?text=${encodeURIComponent(input.message)}`
    };
  }
}

export function buildReminderMessage(workshop: Workshop, vehicle: Vehicle, record: { nextServiceMileage?: number | null; nextServiceDate?: Date | null }) {
  const nextDate = record.nextServiceDate ? new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" }).format(record.nextServiceDate) : null;
  const next = [record.nextServiceMileage ? `${record.nextServiceMileage.toLocaleString("tr-TR")} km` : null, nextDate].filter(Boolean).join(" veya ");
  return `Merhaba,\n\n${vehicle.plate} plakalı aracınızın bakım zamanı yaklaşıyor.\n\nSonraki bakım:\n${next || "Servisinizin önerdiği bakım zamanı"}\n\nBakım detaylarınızı görüntülemek için:\n${vehicle.publicToken ? publicVehicleUrl(vehicle.publicToken) : ""}\n\nRandevu almak için bu mesaja cevap verebilirsiniz.\n\n${workshop.name}`;
}

export async function openReminderWithWhatsApp(reminder: Reminder, vehicle: Vehicle, contact: VehicleContact) {
  const provider = new WhatsAppLinkProvider();
  const result = await provider.sendMessage({ phone: contact.normalizedPhone, message: reminder.messageContent });
  await reminder.update({ status: "OPENED" });
  return result;
}
