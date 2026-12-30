/** Close a line with a full stop unless it already ends a sentence. */
export function sentence(line: string): string {
  return /[.!?]$/.test(line) ? line : `${line}.`
}

/** Split text into pieces, marking the given phrases. */
export function markPhrases(text: string, phrases: string[]): { text: string; marked: boolean }[] {
  const found = phrases
    .map((p) => ({ at: text.indexOf(p), end: text.indexOf(p) + p.length }))
    .filter((f) => f.at >= 0 && f.end > f.at)
    .sort((a, b) => a.at - b.at)
  const out: { text: string; marked: boolean }[] = []
  let from = 0
  for (const f of found) {
    if (f.at < from) continue
    if (f.at > from) out.push({ text: text.slice(from, f.at), marked: false })
    out.push({ text: text.slice(f.at, f.end), marked: true })
    from = f.end
  }
  if (from < text.length) out.push({ text: text.slice(from), marked: false })
  return out
}

/** Places where a line may break inside a long name such as aws:MultiFactorAuthPresent. Short names stay whole. */
export function breakLong(text: string): string[] {
  return text.split(/(\S{17,})/).flatMap((word, i) => (i % 2 ? word.split(/(?<=[:_])|(?<=[a-z])(?=[A-Z])/) : [word])).filter(Boolean)
}
