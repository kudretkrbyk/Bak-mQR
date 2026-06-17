import { WhatsAppLinkProvider } from "../services/messageProviders.js";
describe("WhatsAppLinkProvider", () => {
    it("creates wa.me link", async () => {
        const result = await new WhatsAppLinkProvider().sendMessage({ phone: "905321234567", message: "Merhaba" });
        expect(result.url).toContain("https://wa.me/905321234567");
        expect(result.url).toContain("Merhaba");
    });
});
