export type NumberField =
  | 'PHONE_NUMBER'
  | 'ODOMETER'
  | 'PRICE'
  | 'COUNT'
  | 'DATE'

export type NormalizedNumber = {
  value: number | string | null
  confidence: number
  sourceText: string
}

const units: Record<string, number> = {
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

function parseTurkishInteger(value: string) {
  const words = value
    .toLocaleLowerCase('tr-TR')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  if (!words.length) return null
  if (/^\d[\d\s.]*$/.test(value.trim())) return Number(value.replace(/\D/g, ''))
  let total = 0
  let group = 0
  let recognized = 0
  for (const word of words) {
    if (units[word] !== undefined) {
      group += units[word]
      recognized++
    } else if (word === 'yüz') {
      group = (group || 1) * 100
      recognized++
    } else if (word === 'bin') {
      total += (group || 1) * 1000
      group = 0
      recognized++
    } else if (/^\d+$/.test(word)) {
      group += Number(word)
      recognized++
    }
  }
  return recognized === words.length ? total + group : null
}

export function normalizeTurkishNumber(
  value: string,
  _field: Exclude<NumberField, 'PHONE_NUMBER' | 'DATE'>,
): NormalizedNumber {
  const parsed = parseTurkishInteger(value)
  if (parsed === null || parsed < 0)
    return { value: null, confidence: 0, sourceText: value }
  return { value: parsed, confidence: 0.98, sourceText: value }
}

export function normalizePhoneNumber(value: string): NormalizedNumber {
  const words = value
    .toLocaleLowerCase('tr-TR')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const digits: string[] = []
  let confidence = 0.98
  for (const word of words) {
    if (/^\d+$/.test(word)) digits.push(...word.split(''))
    else if (units[word] !== undefined && units[word] < 10)
      digits.push(String(units[word]))
    else {
      confidence = 0.45
      break
    }
  }
  const phone = digits.join('')
  const valid = /^0?5\d{9}$/.test(phone) || /^90?5\d{9}$/.test(phone)
  return {
    value: valid ? phone : null,
    confidence: valid ? confidence : 0,
    sourceText: value,
  }
}

export function normalizeFieldNumber(
  value: string,
  field: NumberField,
): NormalizedNumber {
  if (field === 'PHONE_NUMBER') return normalizePhoneNumber(value)
  if (field === 'DATE') return { value: null, confidence: 0, sourceText: value }
  return normalizeTurkishNumber(value, field)
}
