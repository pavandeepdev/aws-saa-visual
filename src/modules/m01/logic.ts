/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Policy evaluation ----------
export interface Statement {
  Effect: 'Allow' | 'Deny'
  Action: string
  Resource: string
}

export function matches(pattern: string, value: string): boolean {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')
  return new RegExp(`^${escaped}$`).test(value)
}

export type Verdict = 'explicit-deny' | 'allow' | 'default-deny'

/** Identity policies in one account: a matching Deny wins, then a matching Allow, otherwise denied. */
export function evaluate(statements: Statement[], action: string, resource: string): Verdict {
  // Action names are not case sensitive in IAM. Resource ARNs are.
  const hit = statements.filter(
    (s) => matches(s.Action.toLowerCase(), action.toLowerCase()) && matches(s.Resource, resource),
  )
  if (hit.some((s) => s.Effect === 'Deny')) return 'explicit-deny'
  if (hit.some((s) => s.Effect === 'Allow')) return 'allow'
  return 'default-deny'
}

// ---------- Choosing a Region ----------
export type Law = 'none' | 'eu' | 'germany'
export type City = 'paris' | 'mumbai' | 'newyork'

export interface Region {
  code: string
  place: string
  eu: boolean
  germany: boolean
  hasNewService: boolean
  /** Rough price level, N. Virginia = 100. Sample figure. */
  price: number
  /** Rough delay in milliseconds. Sample figures. */
  delay: Record<City, number>
}

export const REGIONS: Region[] = [
  { code: 'us-east-1', place: 'N. Virginia', eu: false, germany: false, hasNewService: true, price: 100, delay: { paris: 85, mumbai: 190, newyork: 10 } },
  { code: 'eu-west-3', place: 'Paris', eu: true, germany: false, hasNewService: false, price: 113, delay: { paris: 5, mumbai: 110, newyork: 80 } },
  { code: 'eu-central-1', place: 'Frankfurt', eu: true, germany: true, hasNewService: true, price: 115, delay: { paris: 15, mumbai: 120, newyork: 90 } },
  { code: 'ap-south-1', place: 'Mumbai', eu: false, germany: false, hasNewService: false, price: 108, delay: { paris: 110, mumbai: 5, newyork: 190 } },
  { code: 'ap-southeast-2', place: 'Sydney', eu: false, germany: false, hasNewService: false, price: 127, delay: { paris: 280, mumbai: 150, newyork: 200 } },
]

/** Delays this close feel the same to a person, so price decides. */
export const CLOSE_ENOUGH_MS = 20

export type Fate = 'law' | 'service' | 'far' | 'price' | 'winner'

export function pickRegion(law: Law, users: City, needsNew: boolean): Record<string, Fate> {
  const fate: Record<string, Fate> = {}
  const legal = REGIONS.filter((r) => {
    const ok = law === 'none' || (law === 'eu' ? r.eu : r.germany)
    if (!ok) fate[r.code] = 'law'
    return ok
  })
  const usable = legal.filter((r) => {
    const ok = !needsNew || r.hasNewService
    if (!ok) fate[r.code] = 'service'
    return ok
  })
  const best = Math.min(...usable.map((r) => r.delay[users]))
  const near = usable.filter((r) => {
    const ok = r.delay[users] - best <= CLOSE_ENOUGH_MS
    if (!ok) fate[r.code] = 'far'
    return ok
  })
  const cheapest = near.reduce((a, b) => (b.price < a.price ? b : a))
  for (const r of near) fate[r.code] = r === cheapest ? 'winner' : 'price'
  return fate
}

// ---------- Owning servers or renting them ----------
/** Servers needed in each two-hour slot of one busy day. */
export const DEMAND = [2, 1, 1, 3, 5, 6, 6, 5, 7, 11, 9, 4]

export function capacityBill(demand: number[], owned: number | null) {
  const have = demand.map((d) => owned ?? d)
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  return {
    have,
    paid: sum(have) * 2,
    idle: sum(demand.map((d, i) => Math.max(0, have[i] - d))) * 2,
    missing: sum(demand.map((d, i) => Math.max(0, d - have[i]))) * 2,
  }
}

// ---------- What a thief can open ----------
export interface Stolen {
  password: boolean
  phone: boolean
  keys: boolean
}

export function openDoors(stolen: Stolen, mfa: boolean) {
  return {
    console: stolen.password && (!mfa || stolen.phone),
    cli: stolen.keys,
    sdk: stolen.keys,
  }
}

// ---------- Groups ----------
export const GROUPS = [
  { name: 'Developers', members: ['Alice', 'Bob', 'Charles'], policy: 'Create and stop servers' },
  { name: 'Audit team', members: ['Charles', 'David'], policy: 'Read activity logs' },
  { name: 'Operations', members: ['David', 'Edward'], policy: 'Restart databases' },
]
export const PEOPLE = ['Alice', 'Bob', 'Charles', 'David', 'Edward', 'Fred']
/** A policy written directly onto one user. */
export const INLINE: Record<string, string> = { Fred: 'Read one storage bucket' }

export function policiesFor(person: string) {
  const fromGroups = GROUPS.filter((g) => g.members.includes(person)).map((g) => ({ via: g.name, policy: g.policy }))
  return INLINE[person] ? [...fromGroups, { via: 'inline', policy: INLINE[person] }] : fromGroups
}
