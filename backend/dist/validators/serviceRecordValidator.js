import { z } from 'zod';
export const serviceRecordCreateSchema = z.object({
    plate: z.string().min(2),
    mileage: z.coerce.number().int().positive(),
    phone: z.string().min(10),
    optionalCustomerName: z.string().optional().nullable(),
    completedWork: z.string().min(3),
    futureWork: z.string().optional().nullable(),
    nextServiceMileage: z.coerce.number().int().positive().optional().nullable(),
    nextServiceDate: z.coerce.date().optional().nullable(),
    privateNote: z.string().optional().nullable(),
    sourceType: z.enum(['MANUAL', 'VOICE']).default('MANUAL'),
    rawTranscript: z.string().optional().nullable(),
    consentGranted: z.boolean().default(false),
    voiceUploadId: z.coerce.number().int().positive().optional().nullable(),
});
export const serviceRecordUpdateSchema = serviceRecordCreateSchema.partial();
