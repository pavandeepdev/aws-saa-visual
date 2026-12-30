import type { Domain } from './types.ts'

export const DOMAINS: { id: Domain; name: string; weight: number }[] = [
  { id: 'secure', name: 'Secure architectures', weight: 30 },
  { id: 'resilient', name: 'Resilient architectures', weight: 26 },
  { id: 'performance', name: 'High-performing architectures', weight: 24 },
  { id: 'cost', name: 'Cost-optimized architectures', weight: 20 },
]

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** A mixed order of 0 to count - 1. The same seed gives the same order, so a reload does not move anything. */
export function seededOrder(count: number, seed: string): number[] {
  let h = 1779033703
  for (const ch of seed) {
    h = Math.imul(h ^ ch.charCodeAt(0), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  const random = () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return shuffle(Array.from({ length: count }, (_, i) => i), random)
}

/** Pick questions so the domains match the real exam. Short domains are topped up from the rest. */
export function buildMock<T extends { domain: Domain }>(pool: T[], size: number, random: () => number = Math.random): T[] {
  const mixed = shuffle(pool, random)
  const picked = DOMAINS.flatMap((d) => mixed.filter((q) => q.domain === d.id).slice(0, Math.round((size * d.weight) / 100)))
  const rest = mixed.filter((q) => !picked.includes(q))
  return shuffle([...picked, ...rest.slice(0, Math.max(0, size - picked.length))].slice(0, size), random)
}

export function domainScores(results: { domain: Domain; right: boolean }[]) {
  return DOMAINS.map((d) => {
    const mine = results.filter((r) => r.domain === d.id)
    return { ...d, right: mine.filter((r) => r.right).length, total: mine.length }
  }).filter((d) => d.total > 0)
}

export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`
}
