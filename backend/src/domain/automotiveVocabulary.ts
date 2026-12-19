export const automotiveVocabulary = [
  'triger',
  'buji',
  'fren balatası',
  'fren diski',
  'motor yağı',
  'yağ filtresi',
  'hava filtresi',
  'polen filtresi',
  'şanzıman yağı',
  'antifriz',
  'debriyaj',
  'volan',
  'amortisör',
  'rot başı',
  'salıncak',
  'enjektör',
  'turbo',
  'alternatör',
  'marş motoru',
  'akü',
  'V kayışı',
  'devirdaim',
  'radyatör',
  'mazot filtresi',
  'yakıt filtresi',
]

const aliases: Record<string, string> = {
  tiriyer: 'triger',
  triyer: 'triger',
  buci: 'buji',
  'yağ filitre': 'yağ filtresi',
  'polen filitre': 'polen filtresi',
}

function levenshtein(left: string, right: string) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= right.length; j++) {
      const current = row[j]
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (left[i - 1] === right[j - 1] ? 0 : 1),
      )
      previous = current
    }
  }
  return row[right.length]
}

export type VocabularyCorrection = {
  text: string
  confidence: number
  candidates: string[]
}

export function correctAutomotiveTerms(text: string): VocabularyCorrection {
  let corrected = text
  const candidates: string[] = []
  for (const [alias, term] of Object.entries(aliases)) {
    const expression = new RegExp(`\\b${alias}\\b`, 'gi')
    if (expression.test(corrected))
      corrected = corrected.replace(expression, term)
  }
  const words = corrected.split(/(\s+)/)
  let confidence = 1
  for (let index = 0; index < words.length; index++) {
    const clean = words[index]
      .toLocaleLowerCase('tr-TR')
      .replace(/[^a-zçğıöşü]/gi, '')
    if (!clean || clean.length < 4) continue
    const match = automotiveVocabulary
      .filter((term) => !term.includes(' '))
      .map((term) => ({
        term,
        score:
          1 - levenshtein(clean, term) / Math.max(clean.length, term.length),
      }))
      .sort((a, b) => b.score - a.score)[0]
    if (match?.score >= 0.9 && match.term !== clean) {
      words[index] = words[index].replace(new RegExp(clean, 'i'), match.term)
      confidence = Math.min(confidence, match.score)
    } else if (match?.score >= 0.78 && match.term !== clean) {
      candidates.push(match.term)
      confidence = Math.min(confidence, match.score)
    }
  }
  return { text: words.join(''), confidence, candidates }
}
