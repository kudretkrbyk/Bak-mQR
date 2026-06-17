export class MockSpeechToTextProvider {
    async transcribe(_filePath) {
        return {
            transcript: "34 ABC 123 plaka, 126 bin kilometre, telefon 0532 123 45 67, motor yağı ve filtreler değişti, ön fren balataları sonraki bakımda kontrol edilecek, sonraki bakım 136 bin kilometre veya Mart 2027."
        };
    }
}
export class OpenAIWhisperProvider {
    async transcribe() {
        throw new Error("OpenAI Whisper provider henüz yapılandırılmadı.");
    }
}
export class GoogleSpeechToTextProvider {
    async transcribe() {
        throw new Error("Google Speech-to-Text provider henüz yapılandırılmadı.");
    }
}
export class MockMaintenanceTextParser {
    async parse(_transcript) {
        return {
            plate: "34 ABC 123",
            mileage: 126000,
            phone: "05321234567",
            completedWork: "Motor yağı ve filtreler değiştirildi.",
            futureWork: "Ön fren balataları kontrol edilecek.",
            nextServiceMileage: 136000,
            nextServiceDate: "2027-03-01"
        };
    }
}
