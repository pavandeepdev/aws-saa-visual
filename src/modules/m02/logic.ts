/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Reading an instance name ----------
export const FAMILIES = {
  m: { name: 'General purpose', vehicle: 'van', perCpu: 4, use: 'Websites, code repositories, small databases', old: 'm5', now: 'm7g' },
  c: { name: 'Compute optimized', vehicle: 'race', perCpu: 2, use: 'Video conversion, batch jobs, game servers', old: 'c5', now: 'c7g' },
  r: { name: 'Memory optimized', vehicle: 'bus', perCpu: 8, use: 'Databases in memory, large caches', old: 'r5', now: 'r7g' },
  i: { name: 'Storage optimized', vehicle: 'truck', perCpu: 8, use: 'Data warehouses, heavy work on local disks', old: 'i4i', now: 'i8g' },
} as const
export type Family = keyof typeof FAMILIES
export const SIZES = ['large', 'xlarge', '2xlarge', '4xlarge'] as const
export type Size = (typeof SIZES)[number]

export function specs(family: Family, size: Size) {
  const cpu = 2 * 2 ** SIZES.indexOf(size)
  return { cpu, memory: cpu * FAMILIES[family].perCpu }
}

// ---------- Security group ----------
export type Outcome = 'works' | 'timeout' | 'refused'
export interface Visit { port: number; from: 'office' | 'internet' }
export interface Rule { port: number; from: 'office' | 'anywhere' }

export function knock(rules: Rule[], visit: Visit, listening: boolean): Outcome {
  const allowed = rules.some((r) => r.port === visit.port && (r.from === 'anywhere' || r.from === visit.from))
  if (!allowed) return 'timeout'
  return listening ? 'works' : 'refused'
}

// ---------- What each deal costs ----------
/** Course example: m4.large, N. Virginia, dollars per hour. */
export const PRICE = { demand: 0.1, spot: 0.038, year1: 0.062, year3: 0.043 }
const HOURS_PER_MONTH = 730

export type Deal = 'demand' | 'spot' | 'year1' | 'year3'

/** Total bill for one server. Commitments are paid for every hour of the term, used or not. */
export function bills(hoursPerDay: number, months: number, canStop: boolean): { deal: Deal; total: number; out?: string }[] {
  const used = (hoursPerDay / 24) * months * HOURS_PER_MONTH
  return [
    { deal: 'demand', total: used * PRICE.demand },
    { deal: 'year1', total: Math.ceil(months / 12) * 12 * HOURS_PER_MONTH * PRICE.year1 },
    { deal: 'year3', total: 36 * HOURS_PER_MONTH * PRICE.year3 },
    { deal: 'spot', total: used * PRICE.spot, out: canStop ? undefined : 'Out: the work cannot be interrupted' },
  ]
}
export function cheapest(list: ReturnType<typeof bills>): Deal {
  return list.filter((b) => !b.out).reduce((a, b) => (b.total < a.total ? b : a)).deal
}

/** One run on the taxi meter, in seconds. */
export function meter(seconds: number, billing: 'second' | 'hour') {
  return billing === 'second' ? Math.max(60, seconds) : Math.ceil(seconds / 3600) * 3600
}

// ---------- Savings Plan ----------
/** Usage in each two-hour slot, in dollars per hour at On-Demand prices. */
export const USAGE = [6, 5, 5, 6, 9, 13, 14, 13, 15, 14, 10, 7]
export const PLAN_DISCOUNT = 0.3

/** commit: dollars per hour at Savings Plan prices. */
export function promise(usage: number[], commit: number) {
  const covers = commit / (1 - PLAN_DISCOUNT)
  const slots = usage.map((u) => ({
    covered: Math.min(u, covers),
    extra: Math.max(0, u - covers),
    unused: Math.max(0, covers - u),
  }))
  const sum = (f: (s: (typeof slots)[number]) => number) => slots.reduce((a, s) => a + f(s), 0) * 2
  return {
    slots,
    total: commit * 2 * usage.length + sum((s) => s.extra),
    without: usage.reduce((a, b) => a + b, 0) * 2,
    wasted: sum((s) => s.unused) * (1 - PLAN_DISCOUNT),
  }
}

// ---------- Spot ----------
export const SPOT_PRICES = [35, 36, 38, 41, 47, 54, 50, 44, 40, 38, 36, 35]

/** For every hour: does the server run? AWS may also need the machine itself. */
export function spotRun(prices: number[], max: number, recall: number | null) {
  const hours = prices.map((p, h) => (h === recall ? 'recalled' : p > max ? 'price' : 'runs'))
  return {
    hours,
    ran: hours.filter((h) => h === 'runs').length,
    cost: prices.reduce((a, p, h) => a + (hours[h] === 'runs' ? p : 0), 0),
    interruptions: hours.filter((h, i) => h !== 'runs' && i > 0 && hours[i - 1] === 'runs').length,
  }
}

// ---------- Spot Fleet ----------
export interface Pool { id: string; type: string; az: string; price: number; spare: number }
export const POOLS: Pool[] = [
  { id: 'a', type: 'c5.large', az: 'AZ a', price: 31, spare: 14 },
  { id: 'b', type: 'm5.large', az: 'AZ a', price: 36, spare: 100 },
  { id: 'c', type: 'm5.large', az: 'AZ b', price: 39, spare: 120 },
  { id: 'd', type: 'r5.large', az: 'AZ c', price: 45, spare: 60 },
]
export type Strategy = 'lowestPrice' | 'diversified' | 'capacityOptimized' | 'priceCapacityOptimized'

export function allocate(pools: Pool[], strategy: Strategy, target: number): Record<string, number> {
  const got: Record<string, number> = Object.fromEntries(pools.map((p) => [p.id, 0]))
  if (strategy === 'diversified') {
    pools.forEach((p, i) => { got[p.id] = Math.floor(target / pools.length) + (i < target % pools.length ? 1 : 0) })
    return got
  }
  const most = Math.max(...pools.map((p) => p.spare))
  const byPrice = (a: Pool, b: Pool) => a.price - b.price
  const order = strategy === 'lowestPrice'
    ? [...pools].sort(byPrice)
    : strategy === 'capacityOptimized'
      ? [...pools].sort((a, b) => b.spare - a.spare)
      : pools.filter((p) => p.spare >= most * 0.75).sort(byPrice)
  let left = target
  for (const p of order) {
    const take = Math.min(left, p.spare)
    got[p.id] = take
    left -= take
  }
  return got
}
