export function normalizePlate(value) {
    return value.toLocaleUpperCase("tr-TR").replace(/[^0-9A-ZÇĞİÖŞÜ]/g, "").replace(/[ÇĞİÖŞÜ]/g, "");
}
export function formatPlate(value) {
    const normalized = normalizePlate(value);
    const match = normalized.match(/^(\d{2})([A-Z]{1,3})(\d{2,4})$/);
    return match ? `${match[1]} ${match[2]} ${match[3]}` : value.toLocaleUpperCase("tr-TR").trim();
}
export function normalizePhone(value) {
    const digits = value.replace(/\D/g, "");
    if (digits.startsWith("90") && digits.length === 12)
        return digits;
    if (digits.startsWith("0") && digits.length === 11)
        return `9${digits}`;
    if (digits.length === 10)
        return `90${digits}`;
    return digits;
}
export function maskPhone(value) {
    const normalized = normalizePhone(value);
    if (normalized.length < 6)
        return "***";
    return `${normalized.slice(0, 5)}******${normalized.slice(-2)}`;
}
export function maskPlate(value) {
    const normalized = formatPlate(value);
    return normalized.replace(/([A-Z]{1,3})/, (letters) => `${letters[0]}***`);
}
