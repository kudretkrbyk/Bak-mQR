import { Router } from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import { authenticate } from '../middlewares/auth.js';
import { deleteVoice, getVoice, transcribeVoice, uploadVoice, } from '../controllers/voiceController.js';
import { AppError } from '../middlewares/errorHandler.js';
import rateLimit from 'express-rate-limit';
const upload = multer({
    dest: env.UPLOAD_DIR,
    limits: { fileSize: env.MAX_AUDIO_FILE_SIZE_MB * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('audio/') && file.mimetype !== 'video/webm')
            cb(new AppError(422, 'Sadece ses dosyası yüklenebilir.'));
        else
            cb(null, true);
    },
});
export const voiceRoutes = Router();
voiceRoutes.use(authenticate);
const voiceLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
});
voiceRoutes.post('/upload', voiceLimiter, upload.single('audio'), uploadVoice);
voiceRoutes.post('/:id/transcribe', transcribeVoice);
voiceRoutes.get('/:id', getVoice);
voiceRoutes.delete('/:id', deleteVoice);
