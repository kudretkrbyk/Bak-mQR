import QRCode from "qrcode";
import { env } from "../config/env.js";

export function publicVehicleUrl(publicToken: string) {
  return `${env.PUBLIC_APP_URL}/v/${publicToken}`;
}

export async function generateQrDataUrl(publicToken: string) {
  return QRCode.toDataURL(publicVehicleUrl(publicToken), { margin: 1, width: 320 });
}
