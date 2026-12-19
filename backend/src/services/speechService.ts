import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { env } from '../config/env.js'
import { z } from 'zod'
import {
  automotiveVocabulary,
  correctAutomotiveTerms,
} from '../domain/automotiveVocabulary.js'
import {
  classifyTemporalSegment,
  splitMaintenanceSegments,
} from '../maintenance/temporalClassifier.js'
import {
  normalizeFieldNumber,
  normalizePhoneNumber,
} from '../normalizers/numberNormalizer.js'

export type SpeechToTextResult = { transcript: string }
export type ParsedMaintenanceData = {
  plate?: string
  mileage?: number
  phone?: string
  optionalCustomerName?: string
  completedWork?: string
  completedWorkItems?: string[]
  futureWork?: string
  futureWorkItems?: string[]
  nextServiceMileage?: number
  nextServiceDate?: string
  normalizedTranscript?: string
  uncertain?: string[]
  confidence?: Record<string, number>
  requiresConfirmation?: boolean
}

export interface SpeechToTextProvider {
  transcribe(filePath: string): Promise<SpeechToTextResult>
}

export interface MaintenanceTextParser {
  parse(transcript: string): Promise<ParsedMaintenanceData>
}

const parsedMaintenanceSchema = z.object({
  plate: z.string().min(2).optional(),
  mileage: z.preprocess(
    (value) => (value === '' ? undefined : Number(value)),
    z.number().int().positive().optional(),
  ),
  phone: z.preprocess(
    (value) =>
      typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().min(10).optional(),
  ),
  optionalCustomerName: z.string().min(2).optional(),
  completedWorkItems: z.array(z.string().min(2)).default([]),
  futureWorkItems: z.array(z.string().min(2)).default([]),
  nextServiceMileage: z.preprocess(
    (value) => (value === '' ? undefined : Number(value)),
    z.number().int().positive().optional(),
  ),
  nextServiceDate: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  ),
})

function isMetadataOrHeading(item: string) {
  return /^\s*[-•]?\s*(?:araç\s*)?(?:plaka|plakası|müşteri(?: adı)?|isim|ad soyad|telefon|gsm|kilometre|km|yapılan işler|(?:bir\s+)?sonraki bakım(?:da)?(?: yapılacaklar| işleri)?)(?=\s|:|$)/i.test(
    item,
  )
}

function isFutureWork(item: string) {
  return /\b(?:sonraki|bir sonraki|yapılacak|yapılmalı|edilecek|değişecek|takılacak|kontrol edilecek|bakımda)\b/i.test(
    item,
  )
}

export function structuredWork(items: string[], future = false) {
  return items
    .filter(
      (item) =>
        !isMetadataOrHeading(item) &&
        (future || !isFutureWork(item)) &&
        !/(?:\d+\s*)?(?:bin\s*)?(?:kilometre|km)\b|kilometrede|\b\d{4}-\d{2}-\d{2}\b/i.test(
          item,
        ),
    )
    .map((item) => `- ${normalizeAutomotiveTerms(item.trim())}`)
    .join('\n')
}

function normalizeAutomotiveTerms(value: string) {
  return correctAutomotiveTerms(value)
    .text.replace(/\btriyer\b/gi, 'triger')
    .replace(/\btriger zincir(?:i)?\b/gi, 'triger zinciri')
    .replace(/\btriger kayış(?:ı|i)?\b/gi, 'triger kayışı')
    .replace(/\byağ filitre(?:si)?\b/gi, 'yağ filtresi')
    .replace(/\bpolen filitre(?:si)?\b/gi, 'polen filtresi')
    .replace(/\bfren balata(?:sı)?\b/gi, 'fren balatası')
    .replace(/fren balatalar[ıi](?=\s|$)/gi, 'fren balatası')
    .replace(/\bbujiler\b/gi, 'buji')
}

const months: Record<string, string> = {
  ocak: '01',
  şubat: '02',
  mart: '03',
  nisan: '04',
  mayıs: '05',
  haziran: '06',
  temmuz: '07',
  ağustos: '08',
  eylül: '09',
  ekim: '10',
  kasım: '11',
  aralık: '12',
}

function numberValue(value: string) {
  return Number(value.replace(/\D/g, ''))
}

const TurkishNumbers: Record<string, number> = {
  sıfır: 0,
  bir: 1,
  iki: 2,
  üç: 3,
  dört: 4,
  beş: 5,
  altı: 6,
  yedi: 7,
  sekiz: 8,
  dokuz: 9,
  on: 10,
  yirmi: 20,
  otuz: 30,
  kırk: 40,
  elli: 50,
  altmış: 60,
  yetmiş: 70,
  seksen: 80,
  doksan: 90,
}

function spokenNumberValue(value: string) {
  if (/\d/.test(value)) {
    const numeric = numberValue(value)
    return /\bbin\b/i.test(value) ? numeric * 1000 : numeric
  }
  let total = 0
  let current = 0
  for (const word of value.toLocaleLowerCase('tr-TR').split(/\s+/)) {
    if (word === 'bin') {
      total += (current || 1) * 1000
      current = 0
    } else if (word === 'yüz') {
      current = (current || 1) * 100
    } else if (TurkishNumbers[word] !== undefined) {
      current += TurkishNumbers[word]
    }
  }
  return total + current
}

function sentences(text: string) {
  return text
    .split(/[.!?;]+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

function workItems(parts: string[]) {
  return parts
    .flatMap((part) => part.split(/,|\s+ve\s+/i))
    .map((part) =>
      part
        .replace(
          /^\s*(?:yapılan işler|(?:bir\s+)?sonraki bakımda)\s*:?\s*/i,
          '',
        )
        .trim(),
    )
    .filter((part) => part.length >= 3)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
}

function formatItems(items: string[]) {
  return items.map((item) => `- ${normalizeAutomotiveTerms(item)}`).join('\n')
}

export class MockSpeechToTextProvider implements SpeechToTextProvider {
  async transcribe(_filePath: string) {
    return {
      transcript:
        '34 ABC 123 plaka, 126 bin kilometre, telefon 0532 123 45 67, motor yağı ve filtreler değişti, ön fren balataları sonraki bakımda kontrol edilecek, sonraki bakım 136 bin kilometre veya Mart 2027.',
    }
  }
}

export class LocalWhisperProvider implements SpeechToTextProvider {
  async transcribe(filePath: string): Promise<SpeechToTextResult> {
    const scriptPath = fileURLToPath(
      new URL('../../local-stt/transcribe.py', import.meta.url),
    )
    const child = spawn(env.LOCAL_STT_PYTHON, [
      scriptPath,
      filePath,
      '--model',
      env.LOCAL_STT_MODEL_SIZE,
      '--language',
      env.LOCAL_STT_LANGUAGE,
      '--device',
      env.LOCAL_STT_DEVICE,
      '--compute-type',
      env.LOCAL_STT_COMPUTE_TYPE,
      '--beam-size',
      String(env.LOCAL_STT_BEAM_SIZE),
      '--vad-min-silence-ms',
      String(env.LOCAL_STT_VAD_MIN_SILENCE_MS),
      '--initial-prompt',
      `Türkçe araç bakım servisi konuşması. ${[...automotiveVocabulary, ...(env.AUTOMOTIVE_VOCABULARY?.split(',') ?? [])].join(', ')}.`,
    ])
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString()
    })
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString()
    })

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(
        () => {
          child.kill('SIGTERM')
          reject(new Error('Lokal speech-to-text işlemi zaman aşımına uğradı.'))
        },
        10 * 60 * 1000,
      )
      child.once('error', (error) => {
        clearTimeout(timeout)
        reject(error)
      })
      child.once('close', (code) => {
        clearTimeout(timeout)
        if (code === 0) resolve()
        else
          reject(
            new Error(
              `Lokal speech-to-text başarısız oldu (${code}): ${stderr.trim()}`,
            ),
          )
      })
    })

    const result = JSON.parse(stdout) as SpeechToTextResult
    if (!result.transcript?.trim())
      throw new Error('Lokal speech-to-text boş transkript döndürdü.')
    return { transcript: result.transcript.trim() }
  }
}

export class OpenAIWhisperProvider implements SpeechToTextProvider {
  async transcribe(filePath: string): Promise<SpeechToTextResult> {
    if (!env.OPENAI_API_KEY)
      throw new Error('OpenAI API anahtarı yapılandırılmamış.')
    const body = new FormData()
    body.append(
      'file',
      new Blob([await readFile(filePath)]),
      'maintenance.webm',
    )
    body.append('model', 'whisper-1')
    body.append('language', 'tr')
    const response = await fetch(
      'https://api.openai.com/v1/audio/transcriptions',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
        body,
      },
    )
    if (!response.ok)
      throw new Error(
        `Speech-to-text sağlayıcısı hata döndürdü: ${response.status}`,
      )
    const result = (await response.json()) as { text?: string }
    if (!result.text)
      throw new Error('Speech-to-text sağlayıcısı boş transkript döndürdü.')
    return { transcript: result.text }
  }
}

export class GoogleSpeechToTextProvider implements SpeechToTextProvider {
  async transcribe(): Promise<SpeechToTextResult> {
    throw new Error('Google Speech-to-Text provider henüz yapılandırılmadı.')
  }
}

export class MockMaintenanceTextParser implements MaintenanceTextParser {
  async parse(transcript: string): Promise<ParsedMaintenanceData> {
    const data: ParsedMaintenanceData = {}
    const corrected = correctAutomotiveTerms(transcript)
    const normalizedTranscript = corrected.text
    const plate = normalizedTranscript.match(
      /\b(\d{2}\s?[A-ZÇĞİÖŞÜ]{1,3}\s?\d{2,4})\b/i,
    )
    const spacedPlate = transcript.match(
      /\b(\d{2})\s*([A-ZÇĞİÖŞÜ]{1,3})\s*((?:\d\s*){2,4})\b/i,
    )
    const mileage = normalizedTranscript.match(
      /(?:araç\s+)?((?:\d[\d.]*|[a-zçğıöşü]+)(?:\s+(?:\d[\d.]*|[a-zçğıöşü]+)){0,5})\s*(?:kilometrede|kilometre|km)\b/i,
    )
    const phone = normalizedTranscript.match(/(?:telefon|gsm)\s+([^,.]+)/i)
    const customerName = normalizedTranscript.match(
      /(?:müşteri(?:nin)? adı|müşteri|isim|adı soyadı)\s*[:,-]?\s*([A-ZÇĞİÖŞÜ][a-zçğıöşü]+(?:\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+){1,3})/i,
    )
    const labeledNextMileage = normalizedTranscript.match(
      /(?:sonraki|bir sonraki)(?:\s+bakım(?:da)?)?\s+((?:\d[\d.]*|[a-zçğıöşü]+)(?:\s+(?:\d[\d.]*|[a-zçğıöşü]+)){0,5})\s*(?:kilometre(?:de)?|km|binde)\b/i,
    )
    const standaloneNextMileage = normalizedTranscript.match(
      /((?:\d[\d.]*|[a-zçğıöşü]+)(?:\s+(?:\d[\d.]*|[a-zçğıöşü]+)){0,5})\s+binde\b/i,
    )
    const nextMileage = labeledNextMileage ?? standaloneNextMileage
    const nextDate = transcript.match(
      /(?:sonraki|bir sonraki).*?(?:(\d{1,2})[./](\d{1,2})[./](\d{4})|(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)\s+(\d{4}))/i,
    )
    const segments = splitMaintenanceSegments(normalizedTranscript)
    const completed = segments.filter(
      (part) => classifyTemporalSegment(part) === 'PERFORMED',
    )
    const future = segments.filter(
      (part) =>
        classifyTemporalSegment(part) === 'NEXT_MAINTENANCE' &&
        !/(?:plaka|müşteri adı|telefon|gsm)\b/i.test(part) &&
        !/(?:kilometre|km)\b/i.test(part),
    )
    const uncertain = segments.filter(
      (part) => classifyTemporalSegment(part) === 'AMBIGUOUS',
    )

    if (spacedPlate)
      data.plate =
        `${spacedPlate[1]} ${spacedPlate[2]} ${spacedPlate[3].replace(/\s/g, '')}`.toUpperCase()
    else if (plate) data.plate = plate[1].replace(/\s+/g, ' ').toUpperCase()
    if (mileage) {
      const normalizedMileage = normalizeFieldNumber(mileage[1], 'ODOMETER')
      if (typeof normalizedMileage.value === 'number')
        data.mileage = normalizedMileage.value
    }
    if (phone) {
      const normalizedPhone = normalizePhoneNumber(phone[1])
      if (typeof normalizedPhone.value === 'string')
        data.phone = normalizedPhone.value
    }
    if (customerName) {
      data.optionalCustomerName = customerName[1]
        .replace(/\s+(?:tı|ti|tu|tü|idi|dır|dir|dur|dür)$/i, '')
        .trim()
    }
    const completedItems = workItems(completed)
    const futureItems = workItems(future)
    if (completedItems.length) {
      data.completedWorkItems = completedItems
      data.completedWork = formatItems(completedItems)
    }
    if (futureItems.length) {
      data.futureWorkItems = futureItems
      data.futureWork = formatItems(futureItems)
    }
    if (nextMileage) {
      const normalizedNextMileage = normalizeFieldNumber(
        nextMileage[1],
        'ODOMETER',
      )
      if (typeof normalizedNextMileage.value === 'number')
        data.nextServiceMileage =
          standaloneNextMileage && !labeledNextMileage
            ? normalizedNextMileage.value * 1000
            : normalizedNextMileage.value
    }
    if (nextDate) {
      if (nextDate[4])
        data.nextServiceDate = `${nextDate[5]}-${months[nextDate[4].toLocaleLowerCase('tr-TR')]}-01`
      else
        data.nextServiceDate = `${nextDate[3]}-${nextDate[2].padStart(2, '0')}-${nextDate[1].padStart(2, '0')}`
    }
    data.normalizedTranscript = normalizedTranscript
    data.uncertain = uncertain
    data.confidence = {
      automotiveTerms: corrected.confidence,
      ...(data.phone
        ? { phone: normalizePhoneNumber(phone?.[1] ?? '').confidence }
        : {}),
      ...(data.mileage !== undefined ? { currentKm: 0.98 } : {}),
      ...(data.nextServiceMileage !== undefined
        ? { nextMaintenanceKm: 0.98 }
        : {}),
    }
    data.requiresConfirmation =
      uncertain.length > 0 ||
      Object.values(data.confidence).some((value) => value < 0.8)
    return data
  }
}

export class OllamaMaintenanceTextParser implements MaintenanceTextParser {
  private readonly fallback = new MockMaintenanceTextParser()

  async parse(transcript: string): Promise<ParsedMaintenanceData> {
    const deterministic = await this.fallback.parse(transcript)
    const ambiguousSegments = deterministic.uncertain ?? []
    if (!ambiguousSegments.length) return deterministic
    try {
      const response = await fetch(`${env.OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(90_000),
        body: JSON.stringify({
          model: env.OLLAMA_MODEL,
          stream: false,
          think: false,
          format: 'json',
          messages: [
            {
              role: 'system',
              content:
                'Yalnızca verilen segmentleri sınıflandır. Sadece JSON döndür. classification PERFORMED, NEXT_MAINTENANCE veya OTHER olmalı. item ve action transcriptte açıkça geçen metin olmalı. Sayı üretme, yuvarlama, transcriptte olmayan bakım kalemi veya varsayım ekleme. Sayı yoksa null döndür. Schema: {"classification":"PERFORMED|NEXT_MAINTENANCE|OTHER","item":"string|null","action":"string|null","target_km":"number|null","relative_km":"number|null","confidence":"number"}',
            },
            { role: 'user', content: ambiguousSegments.join('\n') },
          ],
        }),
      })
      if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`)
      const payload = (await response.json()) as {
        message?: { content?: string }
      }
      const content = payload.message?.content?.trim()
      if (!content) throw new Error('Ollama boş çıktı döndürdü.')
      const parsed = parsedMaintenanceSchema.parse(JSON.parse(content))
      const normalizedPhone = parsed.phone?.replace(/\D/g, '')
      const mileageHasBin =
        /\b(?:\d+|[a-zçğıöşü\s]+)\s+bin\s+(?:kilometre|km)\b/i.test(transcript)
      const hasPlate = /plaka|\b\d{2}\s*[A-ZÇĞİÖŞÜ]{1,3}\s*\d{2,4}\b/i.test(
        transcript,
      )
      const hasPhone =
        /telefon|gsm|\b0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/i.test(
          transcript,
        )
      const hasName = /müşteri|isim|adı soyadı/i.test(transcript)
      const hasMileage = /kilometre|km/i.test(transcript)
      const hasNextMileage =
        /sonraki.*(?:kilometre|km)|(?:kilometre|km).*sonraki/i.test(transcript)
      const hasDate =
        /(?:ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)|\b\d{1,2}[./]\d{1,2}[./]\d{4}\b/i.test(
          transcript,
        )
      return {
        ...deterministic,
        ...parsed,
        plate: hasPlate ? parsed.plate : undefined,
        phone:
          hasPhone &&
          normalizedPhone &&
          [10, 11, 12].includes(normalizedPhone.length)
            ? normalizedPhone
            : undefined,
        optionalCustomerName: hasName ? parsed.optionalCustomerName : undefined,
        mileage:
          hasMileage &&
          mileageHasBin &&
          parsed.mileage &&
          parsed.mileage >= 1_000_000
            ? Math.round(parsed.mileage / 10)
            : hasMileage
              ? parsed.mileage
              : undefined,
        nextServiceMileage: hasNextMileage
          ? parsed.nextServiceMileage
          : undefined,
        nextServiceDate: hasDate ? parsed.nextServiceDate : undefined,
        completedWork: structuredWork(
          parsed.completedWorkItems.filter((item) => !isFutureWork(item)),
        ),
        futureWork: structuredWork(
          [
            ...parsed.futureWorkItems,
            ...parsed.completedWorkItems.filter((item) => isFutureWork(item)),
          ],
          true,
        ),
      }
    } catch (error) {
      console.warn(
        'Ollama parser kullanılamadı, kural tabanlı parser devreye alınıyor.',
        error,
      )
      return this.fallback.parse(transcript)
    }
  }
}

export function createMaintenanceTextParser(): MaintenanceTextParser {
  return env.MAINTENANCE_PARSER_PROVIDER === 'ollama'
    ? new OllamaMaintenanceTextParser()
    : new MockMaintenanceTextParser()
}

export function createSpeechToTextProvider(): SpeechToTextProvider {
  if (env.SPEECH_TO_TEXT_PROVIDER === 'local') return new LocalWhisperProvider()
  if (env.SPEECH_TO_TEXT_PROVIDER === 'openai')
    return new OpenAIWhisperProvider()
  if (env.SPEECH_TO_TEXT_PROVIDER === 'google')
    return new GoogleSpeechToTextProvider()
  return new MockSpeechToTextProvider()
}
