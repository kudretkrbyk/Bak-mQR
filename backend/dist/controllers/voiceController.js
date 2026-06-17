import { VoiceUpload } from "../models/index.js";
import { created, ok } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";
import { MockMaintenanceTextParser, MockSpeechToTextProvider } from "../services/speechService.js";
function requireWorkshop(req) {
    if (!req.user?.workshopId)
        throw new AppError(403, "Servis kullanıcısı gerekli.");
    return req.user.workshopId;
}
export async function uploadVoice(req, res) {
    const workshopId = requireWorkshop(req);
    if (!req.file)
        throw new AppError(422, "Ses dosyası gerekli.");
    const row = await VoiceUpload.create({
        workshopId,
        userId: req.user.id,
        filePath: req.file.path,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        status: "UPLOADED",
        provider: "mock"
    });
    return created(res, row, "Ses kaydı yüklendi.");
}
export async function transcribeVoice(req, res) {
    const workshopId = requireWorkshop(req);
    const row = await VoiceUpload.findOne({ where: { id: req.params.id, workshopId } });
    if (!row)
        throw new AppError(404, "Ses kaydı bulunamadı.");
    await row.update({ status: "PROCESSING" });
    const transcript = await new MockSpeechToTextProvider().transcribe(row.filePath);
    const parsed = await new MockMaintenanceTextParser().parse(transcript.transcript);
    await row.update({ status: "COMPLETED", transcript: transcript.transcript });
    return ok(res, { transcript: transcript.transcript, parsed }, "Transkripsiyon tamamlandı.");
}
export async function getVoice(req, res) {
    const workshopId = requireWorkshop(req);
    const row = await VoiceUpload.findOne({ where: { id: req.params.id, workshopId } });
    if (!row)
        throw new AppError(404, "Ses kaydı bulunamadı.");
    return ok(res, row, "Ses kaydı.");
}
export async function deleteVoice(req, res) {
    const workshopId = requireWorkshop(req);
    const row = await VoiceUpload.findOne({ where: { id: req.params.id, workshopId } });
    if (!row)
        throw new AppError(404, "Ses kaydı bulunamadı.");
    await row.destroy();
    return ok(res, null, "Ses kaydı silindi.");
}
