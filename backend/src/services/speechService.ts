export type SpeechToTextResult = { transcript: string };
export type ParsedMaintenanceData = {
  plate?: string;
  mileage?: number;
  phone?: string;
  completedWork?: string;
  futureWork?: string;
  nextServiceMileage?: number;
  nextServiceDate?: string;
};

export interface SpeechToTextProvider {
  transcribe(filePath: string): Promise<SpeechToTextResult>;
}

export interface MaintenanceTextParser {
  parse(transcript: string): Promise<ParsedMaintenanceData>;
}

export class MockSpeechToTextProvider implements SpeechToTextProvider {
  async transcribe(_filePath: string) {
    return {
      transcript: "34 ABC 123 plaka, 126 bin kilometre, telefon 0532 123 45 67, motor yağı ve filtreler değişti, ön fren balataları sonraki bakımda kontrol edilecek, sonraki bakım 136 bin kilometre veya Mart 2027."
    };
  }
}

export class OpenAIWhisperProvider implements SpeechToTextProvider {
  async transcribe(): Promise<SpeechToTextResult> {
    throw new Error("OpenAI Whisper provider henüz yapılandırılmadı.");
  }
}

export class GoogleSpeechToTextProvider implements SpeechToTextProvider {
  async transcribe(): Promise<SpeechToTextResult> {
    throw new Error("Google Speech-to-Text provider henüz yapılandırılmadı.");
  }
}

export class MockMaintenanceTextParser implements MaintenanceTextParser {
  async parse(_transcript: string) {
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
