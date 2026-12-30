/** Spaced review: each correct recall moves a card to a longer gap. */
export const GAPS = [1, 3, 7, 14]

export interface CardState {
  /** How many times in a row it was recalled. */
  level: number
  /** Local date, YYYY-MM-DD. */
  due: string
}

export function localDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return localDate(new Date(y, m - 1, d + days))
}

export function review(state: CardState | undefined, knew: boolean, today: string): CardState {
  if (!knew) return { level: 0, due: today }
  const level = state?.level ?? 0
  return { level: level + 1, due: addDays(today, GAPS[Math.min(level, GAPS.length - 1)]) }
}

export function isDue(state: CardState | undefined, today: string): boolean {
  return !state || state.due <= today
}
