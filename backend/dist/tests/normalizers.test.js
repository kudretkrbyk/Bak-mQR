import { normalizePhone, normalizePlate } from "../utils/normalizers.js";
describe("normalizers", () => {
    it("normalizes plates", () => {
        expect(normalizePlate("34-abc-123")).toBe("34ABC123");
    });
    it("normalizes Turkish phones", () => {
        expect(normalizePhone("0532 123 45 67")).toBe("905321234567");
        expect(normalizePhone("+90 532 123 45 67")).toBe("905321234567");
    });
});
