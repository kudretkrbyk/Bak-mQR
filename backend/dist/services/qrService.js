import QRCode from "qrcode";
import { env } from "../config/env.js";
export function publicVehicleUrl(publicToken) {
    return `${env.PUBLIC_APP_URL}/v/${publicToken}`;
}
export async function generateQrDataUrl(publicToken) {
    return QRCode.toDataURL(publicVehicleUrl(publicToken), { margin: 1, width: 320 });
}
