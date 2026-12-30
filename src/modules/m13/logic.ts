/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- What does Lambda cost? ----------
/** Prices close to N. Virginia. The server price is a sample for one small instance, for a month. */
export const RATE = { request: 0.2 / 1_000_000, gbSecond: 1 / 60_000, server: 15 }
export const FREE = { requests: 1_000_000, gbSeconds: 400_000 }
const MONTH = 30 * 24 * 3600

export function bill(requests: number, ms: number, mb: number) {
  const gbSeconds = ((requests * ms) / 1000) * (mb / 1024)
  const forRequests = Math.max(0, requests - FREE.requests) * RATE.request
  const forTime = Math.max(0, gbSeconds - FREE.gbSeconds) * RATE.gbSecond
  /** Copies that are busy on average. A sample server handles ten at once. */
  const busy = (requests * ms) / 1000 / MONTH
  const servers = Math.max(1, Math.ceil(busy / 10))
  return { gbSeconds, forRequests, forTime, lambda: forRequests + forTime, busy, servers, server: servers * RATE.server }
}

// ---------- Will this job fit into Lambda? ----------
export interface Job { minutes: number; memory: number; disk: number; code: number; image: boolean }
export type Verdict = 'lambda' | 'image' | 'fargate'

/** How long a function may run: the number the exam counts with, and the one AWS allows since 19 November 2026. */
export const EXAM_MINUTES = 15
export const AWS_MINUTES = 30

/** Memory and disk in GB, code in MB. */
export function checks(job: Job) {
  const rows = [
    { id: 'minutes', label: 'Time', need: job.minutes, max: EXAM_MINUTES, unit: 'min' },
    { id: 'memory', label: 'Memory', need: job.memory, max: 10, unit: 'GB' },
    { id: 'disk', label: 'Disk in /tmp', need: job.disk, max: 10, unit: 'GB' },
    { id: 'code', label: job.image ? 'Container image' : 'Unpacked zip', need: job.code, max: job.image ? 10_240 : 250, unit: 'MB' },
  ]
  return rows.map((r) => ({ ...r, ok: r.need <= r.max }))
}
const failed = (job: Job) => checks(job).filter((c) => !c.ok).map((c) => c.id)
export function verdict(job: Job): Verdict {
  const f = failed(job)
  if (f.length === 0) return 'lambda'
  return f.length === 1 && f[0] === 'code' && !job.image && job.code <= 10_240 ? 'image' : 'fargate'
}
/** Too long for the exam and nothing else wrong, but AWS would run it today. */
export const onlyToday = (job: Job) => failed(job).join() === 'minutes' && job.minutes <= AWS_MINUTES

// ---------- Concurrency ----------
export const PLACES = 1000
export const PAYMENTS = 100
export const CAP = 600
export type Plan = 'none' | 'guard' | 'cap'

/** One function gets a wave of traffic. Payments always need 100 places. Who gets how many? */
export function kitchen(perSecond: number, seconds: number, plan: Plan) {
  const wave = Math.ceil(perSecond * seconds)
  let pay = PAYMENTS
  let run: number
  if (plan === 'none') {
    const share = Math.min(1, PLACES / (wave + PAYMENTS))
    pay = Math.floor(PAYMENTS * share)
    run = Math.min(wave, PLACES - pay)
  } else run = Math.min(wave, plan === 'guard' ? PLACES - PAYMENTS : CAP)
  return { wave, run, refused: wave - run, pay, payRefused: PAYMENTS - pay, free: PLACES - run - pay }
}

// ---------- Cold starts ----------
export type Start = 'none' | 'provisioned' | 'snapstart'
export const HOT = 3
export const INIT = { cold: 4, snap: 0.4, run: 0.5 }

/** Extra seconds of setup for each guest who arrives at the same moment. `alive`: copies still warm from before. */
export function setups(mode: Start, guests: number, alive: number): number[] {
  const ready = Math.max(alive, mode === 'provisioned' ? HOT : 0)
  return Array.from({ length: guests }, (_, i) => (i < ready ? 0 : mode === 'snapstart' ? INIT.snap : INIT.cold))
}

// ---------- CloudFront in front of a download server ----------
export const SITES = 20
/** Each edge site fetches the file once. A sample server handles 100 downloads a minute. */
export function downloads(perMinute: number, cdn: boolean) {
  const origin = cdn ? Math.min(perMinute, SITES) : perMinute
  return { origin, edge: perMinute - origin, servers: Math.max(1, Math.ceil(origin / 100)) }
}

// ---------- Database connections ----------
export const MAX_CONNECTIONS = 100
export function connections(copies: number, proxy: boolean) {
  const open = proxy ? Math.min(copies, 20) : copies
  return { open: Math.min(open, MAX_CONNECTIONS), refused: Math.max(0, open - MAX_CONNECTIONS) }
}

// ---------- A Step Functions workflow ----------
export type Trouble = 'none' | 'once' | 'always'
export type Stage = 'stock' | 'pay' | 'hold' | 'big' | 'boss' | 'ship' | 'cancel'
export interface Order { trouble: Trouble; amount: number; approved: boolean }

export function workflow({ trouble, amount, approved }: Order) {
  const tries = trouble === 'none' ? 1 : trouble === 'once' ? 2 : 3
  const path: Partial<Record<Stage, 'ok' | 'bad'>> = { stock: 'ok', hold: 'ok' }
  const log = ['Check the stock: enough.', 'Two branches start at once: take the payment, hold the goods.']
  if (trouble === 'once') log.push('The payment failed. Wait 5 seconds, try again: it worked.')
  if (trouble === 'always') {
    path.pay = 'bad'
    path.cancel = 'ok'
    log.push('The payment failed three times. The workflow catches the error.', 'Release the goods and cancel the order.')
    return { path, tries, log, end: 'cancelled' as const }
  }
  path.pay = 'ok'
  path.big = 'ok'
  if (amount > 5000) {
    log.push(`$${amount.toLocaleString('en')} is above $5,000. The workflow stops and waits for the manager, for days if needed.`)
    path.boss = approved ? 'ok' : 'bad'
    if (!approved) {
      path.cancel = 'ok'
      log.push('The manager says no.', 'Return the money, release the goods and cancel the order.')
      return { path, tries, log, end: 'cancelled' as const }
    }
    log.push('The manager says yes. The workflow continues.')
  } else log.push(`$${amount.toLocaleString('en')} is not above $5,000. No manager needed.`)
  path.ship = 'ok'
  log.push('Ship the parcel.')
  return { path, tries, log, end: 'shipped' as const }
}

// ---------- Finding items in DynamoDB ----------
export interface Ticket { who: string; day: number; late: boolean }
export const TICKETS: Ticket[] = ['Ana', 'Ben', 'Cleo', 'Dev', 'Eva', 'Finn'].flatMap((who, w) => [1, 2, 3].map((day) => ({ who, day, late: (w * 3 + day) % 7 === 4 })))
export type Ask = 'item' | 'customer' | 'late' | 'index'

/** Which tickets are read, and which are wanted. A scan reads all of them. */
export function find(ask: Ask) {
  const wanted = TICKETS.map((t) => (ask === 'item' ? t.who === 'Ben' && t.day === 2 : ask === 'customer' ? t.who === 'Ben' : t.late))
  const read = ask === 'late' ? TICKETS.map(() => true) : wanted
  return { wanted, read, reads: read.filter(Boolean).length, hits: wanted.filter(Boolean).length }
}

// ---------- Capacity modes ----------
export const TRAFFIC = {
  steady: [58, 60, 62, 60, 59, 61, 60, 62, 60, 58, 60, 61],
  daily: [15, 20, 28, 38, 50, 62, 74, 80, 72, 58, 40, 25],
  wild: [0, 0, 4, 0, 0, 100, 95, 6, 0, 0, 0, 3],
}
export type Traffic = keyof typeof TRAFFIC
export type Mode = 'fixed' | 'auto' | 'demand'
/** One on-demand request costs about 3.5 times as much as a fully used provisioned one. */
export const DEMAND_FACTOR = 3.5

export function capacity(traffic: Traffic, mode: Mode, fixed = 70) {
  const demand = TRAFFIC[traffic]
  const aim = (d: number) => Math.min(120, Math.max(10, Math.ceil(d / 0.7)))
  let ready = mode === 'auto' ? aim(demand[0]) : fixed
  const rows = demand.map((d) => {
    const have = mode === 'demand' ? d : ready
    const served = Math.min(d, have)
    // Auto scaling reacts after the change, one step later.
    if (mode === 'auto') ready = aim(d)
    return { served, refused: d - served, idle: have - served, have }
  })
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((a, r) => a + f(r), 0)
  return { rows, refused: sum((r) => r.refused), idle: sum((r) => r.idle), cost: Math.round(sum((r) => r.have) * (mode === 'demand' ? DEMAND_FACTOR : 1)) }
}

// ---------- A mistake, and the copies that can undo it ----------
/** Monthly backups were taken 10, 40, 70, ... days ago. */
export const BACKUPS = [10, 40, 70, 100]
export function rescue(daysAgo: number, tools: { pitr: boolean; backup: boolean }) {
  if (tools.pitr && daysAgo <= 35) return { by: 'pitr' as const, lost: 0, from: daysAgo }
  const from = BACKUPS.find((b) => b >= daysAgo)
  if (tools.backup && from !== undefined) return { by: 'backup' as const, lost: from - daysAgo, from }
  return { by: 'none' as const, lost: 0, from: 0 }
}

// ---------- What API Gateway keeps away from Lambda ----------
export interface Guard { limit: number; login: boolean; cache: boolean }
/** Sample: one request in ten has no valid login, and four answers in five are already in the cache. */
export function gate(perSecond: number, { limit, login, cache }: Guard) {
  const throttled = Math.max(0, perSecond - limit)
  const inside = perSecond - throttled
  const rejected = login ? Math.round(inside * 0.1) : 0
  const cached = cache ? Math.round((inside - rejected) * 0.8) : 0
  return { throttled, rejected, cached, lambda: inside - rejected - cached }
}

// ---------- What does the key from the identity pool open? ----------
export type Who = 'ana' | 'ben' | 'guest'
export type Thing = 'ana/photo.jpg' | 'ben/photo.jpg' | 'menu.pdf'
export function opens(who: Who, thing: Thing) {
  return thing === 'menu.pdf' || (who !== 'guest' && thing.startsWith(`${who}/`))
}
