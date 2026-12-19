export type TemporalClassification =
  | 'PERFORMED'
  | 'NEXT_MAINTENANCE'
  | 'OTHER'
  | 'AMBIGUOUS'

const performed =
  /\b(değişti|değiştirildi|yapıldı|kontrol edildi|temizlendi|yenilendi|takıldı|söküldü|eklendi|tamamlandı)\b/i
const next =
  /\b(değişecek|değiştirilecek|yapılacak|kontrol edilecek|bakılacak|gerekiyor|bir sonraki bakımda|sonraki bakımda|\d[\d\s]*\s*(?:bin\s*)?kilometre(?:de)?|\d[\d\s]*\s*km(?:'de|de)?)\b/i

export function splitMaintenanceSegments(text: string) {
  return text
    .split(/[.!?;,]+/)
    .map((segment) => segment.trim())
    .filter(Boolean)
}

export function classifyTemporalSegment(
  segment: string,
): TemporalClassification {
  const hasPerformed = performed.test(segment)
  const hasNext = next.test(segment)
  if (hasPerformed && hasNext) return 'AMBIGUOUS'
  if (hasPerformed) return 'PERFORMED'
  if (hasNext) return 'NEXT_MAINTENANCE'
  if (/\b(?:gider|daha|sonra|yaklaşık)\b/i.test(segment)) return 'AMBIGUOUS'
  return 'OTHER'
}
