import type { CardState } from './review.ts'

/** Same alphabet as the server: no I, L, O or U, because they are easy to misread. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

export function newCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => ALPHABET[b % 32]).join('')
}

/** Accepts a code typed with spaces, dashes, small letters or the usual mix-ups. Null if it cannot be a code. */
export function cleanCode(typed: string) {
  const code = typed.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  return code.length === 20 && [...code].every((c) => ALPHABET.includes(c)) ? code : null
}

export const showCode = (code: string) => code.match(/.{5}/g)!.join('-')

const parse = <T,>(raw: string | null, empty: T): T => (raw === null ? empty : (JSON.parse(raw) as T))

/** Joins progress from two devices. `base` is what both had at the last sync, or null if they never met. */
export function merge(key: string, base: string | null, local: string, remote: string): string {
  if (local === remote || local === base) return remote
  if (remote === base) return local
  if (key.endsWith(':done')) {
    const old = parse<string[]>(base, []), mine = parse<string[]>(local, []), theirs = parse<string[]>(remote, [])
    const removed = old.filter((id) => !mine.includes(id))
    const added = mine.filter((id) => !old.includes(id) && !theirs.includes(id))
    return JSON.stringify([...theirs.filter((id) => !removed.includes(id)), ...added])
  }
  if (key.endsWith(':cards')) {
    type Cards = Record<string, CardState>
    const old = parse<Cards>(base, {}), mine = parse<Cards>(local, {}), out = { ...parse<Cards>(remote, {}) }
    const same = (a?: CardState, b?: CardState) => a?.level === b?.level && a?.due === b?.due
    for (const [id, card] of Object.entries(mine)) {
      if (same(card, old[id])) continue
      if (!out[id] || same(out[id], old[id]) || card.level > out[id].level) out[id] = card
    }
    return JSON.stringify(out)
  }
  type Best = { right: number; total: number } | null
  const mine = parse<Best>(local, null), theirs = parse<Best>(remote, null)
  return mine && (!theirs || mine.right / mine.total > theirs.right / theirs.total) ? local : remote
}
