/** Rules behind the interactive visuals. Kept free of React so they can be tested. */

export type Kind = 'image' | 'scan' | 'speech' | 'text' | 'docs' | 'clicks'
export type Want = 'text' | 'speech' | 'meaning' | 'language' | 'answer' | 'labels' | 'picks'

export const INPUTS: { value: Kind; label: string }[] = [
  { value: 'image', label: 'A photo' }, { value: 'scan', label: 'A scanned form' }, { value: 'speech', label: 'Speech' },
  { value: 'text', label: 'Text' }, { value: 'docs', label: 'Many documents' }, { value: 'clicks', label: 'Clicks and orders' },
]
export const OUTPUTS: { value: Want; label: string }[] = [
  { value: 'labels', label: 'What is in it' }, { value: 'text', label: 'Written text' }, { value: 'speech', label: 'A voice' }, { value: 'meaning', label: 'Mood and names' },
  { value: 'language', label: 'Another language' }, { value: 'answer', label: 'An answer' }, { value: 'picks', label: 'Suggestions' },
]

/** One robot, or a chain of robots, from input to output. Empty when the pair makes no sense. */
export function robotsFor(input: Kind, want: Want): string[] {
  // Rekognition names objects, reads words in a photo, and finds emotions and famous faces.
  if (input === 'image') return want === 'labels' || want === 'text' || want === 'meaning' ? ['Rekognition'] : []
  if (input === 'clicks') return want === 'picks' ? ['Personalize'] : []
  if (input === 'docs') return want === 'answer' ? ['Kendra'] : want === 'language' ? ['Translate'] : want === 'meaning' || want === 'labels' ? ['Comprehend'] : []
  // Scans and speech must become text first.
  const first = input === 'scan' ? ['Textract'] : input === 'speech' ? ['Transcribe'] : []
  if (input === 'speech' && want === 'answer') return ['Lex']
  if (input === 'text' && want === 'answer') return ['Lex']
  if (input === 'text' && want === 'text') return []
  const last: Partial<Record<Want, string[]>> = { text: [], labels: input === 'scan' ? [] : ['Comprehend'], meaning: ['Comprehend'], language: ['Translate'], speech: ['Polly'] }
  const end = last[want]
  if (!end) return []
  // Speech to speech only makes sense in another language.
  if (input === 'speech' && want === 'speech') return ['Transcribe', 'Translate', 'Polly']
  return [...first, ...end]
}

export const PHOTOS = [
  { name: 'Beach party', icon: 'users', score: 38 },
  { name: 'Camp fire', icon: 'fire', score: 55 },
  { name: 'Action film', icon: 'camerafilm', score: 74 },
  { name: 'Robbery', icon: 'thief', score: 93 },
]
/** Moderation: blocked above the upper line, checked by a person between the lines, published below. */
export function moderate(score: number, low: number, high: number) {
  return score >= high ? 'block' : score >= low ? 'review' : 'publish'
}

/** Ready-made suggestions for a basket. Invented shop data. */
export const GOODS: Record<string, { icon: string; near: string[] }> = {
  'Garden tools': { icon: 'gear', near: ['Gloves', 'Seeds', 'Watering can'] },
  'Tent': { icon: 'shop', near: ['Sleeping bag', 'Lamp', 'Camping stove'] },
  'Baby bottle': { icon: 'bucket', near: ['Bib', 'Soft toy', 'Night lamp'] },
}
export function suggest(basket: string[]) {
  if (!basket.length) return ['Best seller 1', 'Best seller 2', 'Best seller 3']
  const last = [...basket].reverse()
  const out: string[] = []
  for (let i = 0; out.length < 3; i++) for (const b of last) { const g = GOODS[b].near[i]; if (g && out.length < 3) out.push(g) }
  return out
}
