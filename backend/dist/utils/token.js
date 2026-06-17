import crypto from "node:crypto";
export function createPublicToken() {
    return crypto.randomBytes(16).toString("hex");
}
