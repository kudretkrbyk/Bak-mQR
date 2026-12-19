import dotenv from 'dotenv'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'

dotenv.config()

export function resolveLocalSttPython() {
  const localVenvPython = join(
    process.cwd(),
    'local-stt',
    '.venv',
    'bin',
    'python',
  )
  if (existsSync(localVenvPython)) return localVenvPython

  const envValue = process.env.LOCAL_STT_PYTHON
  if (envValue && envValue.trim()) return envValue.trim()

  return 'python3'
}

const schema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().default(5000),
    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.coerce.number().default(3306),
    DB_NAME: z.string().default('vehicle_maintenance'),
    DB_USER: z.string().default('root'),
    DB_PASSWORD: z.string().default(''),
    JWT_ACCESS_SECRET: z.string().default('change_me'),
    JWT_REFRESH_SECRET: z.string().default('change_me'),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
    FRONTEND_URL: z.string().default('http://localhost:5173'),
    PUBLIC_APP_URL: z.string().default('http://localhost:5173'),
    UPLOAD_DIR: z.string().default('uploads'),
    MAX_AUDIO_FILE_SIZE_MB: z.coerce.number().default(20),
    SPEECH_TO_TEXT_PROVIDER: z
      .enum(['mock', 'local', 'openai', 'google'])
      .default('mock'),
    LOCAL_STT_PYTHON: z.string().default(resolveLocalSttPython()),
    LOCAL_STT_MODEL_SIZE: z
      .enum(['tiny', 'base', 'small', 'medium', 'large-v3'])
      .default('base'),
    LOCAL_STT_LANGUAGE: z.string().default('tr'),
    LOCAL_STT_DEVICE: z.enum(['cpu', 'cuda']).default('cpu'),
    LOCAL_STT_COMPUTE_TYPE: z.string().default('int8'),
    LOCAL_STT_BEAM_SIZE: z.coerce.number().int().min(1).max(20).default(5),
    LOCAL_STT_VAD_MIN_SILENCE_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(500),
    AUTOMOTIVE_VOCABULARY: z.string().optional(),
    MAINTENANCE_PARSER_PROVIDER: z.enum(['rules', 'ollama']).default('ollama'),
    OLLAMA_URL: z.string().url().default('http://localhost:11434'),
    OLLAMA_MODEL: z.string().default('qwen3:4b'),
    OPENAI_API_KEY: z.string().optional(),
    MESSAGE_PROVIDER: z
      .enum(['whatsapp_link', 'whatsapp_api', 'sms'])
      .default('whatsapp_link'),
    CRON_ENABLED: z.coerce.boolean().default(true),
    REMINDER_CRON: z.string().default('0 9 * * *'),
  })
  .superRefine((values, context) => {
    if (
      values.NODE_ENV === 'production' &&
      values.JWT_ACCESS_SECRET === 'change_me'
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_ACCESS_SECRET'],
        message: 'Production ortamında güçlü bir JWT_ACCESS_SECRET zorunludur.',
      })
    }
    if (
      values.NODE_ENV === 'production' &&
      values.JWT_REFRESH_SECRET === 'change_me'
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_REFRESH_SECRET'],
        message:
          'Production ortamında güçlü bir JWT_REFRESH_SECRET zorunludur.',
      })
    }
    if (values.SPEECH_TO_TEXT_PROVIDER === 'openai' && !values.OPENAI_API_KEY) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['OPENAI_API_KEY'],
        message: 'OpenAI sağlayıcısı için OPENAI_API_KEY zorunludur.',
      })
    }
  })

export const env = schema.parse(process.env)
