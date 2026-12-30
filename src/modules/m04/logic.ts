/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Up, out, two AZs ----------
export type Design = 'up' | 'out' | 'ha'
export type Failure = 'none' | 'server' | 'zone'
/** The largest single server, in units of work. */
export const BIGGEST = 8
export function strength(design: Design, bought: number, failure: Failure) {
  const all = design === 'up' ? Math.min(bought, BIGGEST) : bought
  const left = failure === 'none' ? all
    : design === 'up' ? 0
      : failure === 'server' ? all - 1
        : design === 'ha' ? Math.floor(all / 2) : 0
  return { all, left }
}

/** Servers to run so that `need` are left after one AZ is lost. */
export function serversToRun(need: number, zones: number) {
  const each = Math.ceil(need / (zones - 1))
  return { each, total: each * zones }
}

// ---------- Sending guests ----------
/** The next healthy server after the last one, in turn. -1 if there is none. */
export function nextTarget(last: number, healthy: boolean[]): number {
  for (let i = 1; i <= healthy.length; i++) {
    const t = (last + i) % healthy.length
    if (healthy[t]) return t
  }
  return -1
}

// ---------- Health checks ----------
export type Check = 'tcp' | 'http'
export type Trouble = 'fine' | 'crashed' | 'blocked' | 'path'
/** serves: the application itself works, whatever the check says. */
export function examine(check: Check, trouble: Trouble): { answer: string; healthy: boolean; serves: boolean } {
  const serves = trouble !== 'crashed'
  if (trouble === 'blocked') return { answer: 'No answer', healthy: false, serves }
  if (check === 'tcp') return { answer: 'Port open', healthy: true, serves }
  const answer = { fine: '200 OK', crashed: '500 Error', path: '404 Not found' }[trouble]
  return { answer, healthy: trouble === 'fine', serves }
}

/** Answers in a row that bring a server back. The ALB default. */
const BACK_AFTER = 5
export const CRASH_AT = 20
export const WATCH_FOR = 400
/** Asks every `interval` seconds. The server is broken from CRASH_AT to `until`. */
export function watch(interval: number, limit: number, until: number) {
  const checks: { t: number; ok: boolean }[] = []
  const away: { from: number; to: number }[] = []
  let [good, bad, out] = [0, 0, false]
  for (let t = interval; t <= WATCH_FOR; t += interval) {
    const ok = t <= CRASH_AT || t > until
    checks.push({ t, ok })
    if (ok) { good++; bad = 0 } else { bad++; good = 0 }
    if (!out && bad >= limit) { out = true; away.push({ from: t, to: WATCH_FOR }) }
    else if (out && good >= BACK_AFTER) { out = false; away[away.length - 1].to = t }
  }
  const errorsUntil = Math.min(until, away[0]?.from ?? until)
  return { checks, away, errors: errorsUntil - CRASH_AT, errorsUntil, missing: away.reduce((n, a) => n + a.to - a.from, 0) }
}

// ---------- ALB rules ----------
export type RuleId = 'host' | 'path' | 'query'
export interface Url { host: string; path: string; query?: string }
export const matches: Record<RuleId, (u: Url) => boolean> = {
  host: (u) => u.host === 'api.example.com',
  path: (u) => u.path.startsWith('/images/'),
  query: (u) => u.query === 'lang=fr',
}
/** First match wins. Without a match the default rule is used. */
export const route = (order: RuleId[], u: Url): RuleId | 'default' => order.find((r) => matches[r](u)) ?? 'default'

// ---------- Sticky sessions ----------
export type Memory = 'none' | 'sticky' | 'shared'
/** Who sends the twelve requests. Ana clicks a lot. */
export const CLICKS = ['Ana', 'Ben', 'Eva', 'Ana', 'Ana', 'Ben', 'Ana', 'Ana', 'Eva', 'Ana', 'Ana', 'Ana'] as const
/** Three servers. A cart lives on the server of the first click, or in a shared store. */
export function serve(memory: Memory) {
  const home: Record<string, number> = {}
  const load = [0, 0, 0]
  let forgotten = 0
  let turn = 0
  for (const guest of CLICKS) {
    const known = home[guest] !== undefined
    const server = memory === 'sticky' && known ? home[guest] : turn++ % 3
    if (!known) home[guest] = server
    else if (memory === 'none' && server !== home[guest]) forgotten++
    load[server]++
  }
  return { load, forgotten, home }
}

// ---------- Cross-zone ----------
/** Percent of all traffic for one server in each AZ. */
export function share(a: number, b: number, cross: boolean) {
  return cross ? { a: 100 / (a + b), b: 100 / (a + b) } : { a: 50 / a, b: 50 / b }
}

// ---------- Certificates ----------
export const SITES = ['shop.com', 'blog.com', 'news.com'] as const
export type Site = (typeof SITES)[number]
/** Which certificate the visitor sees. The first site is the default certificate. */
export function certificate(balancer: 'classic' | 'alb', wanted: Site): { shown: Site; ok: boolean } {
  const shown = balancer === 'alb' ? wanted : SITES[0]
  return { shown, ok: shown === wanted }
}

// ---------- Draining ----------
/** Seconds the open requests still need. */
export const MEALS = [2, 25, 90, 280, 900]
export function drain(delay: number) {
  const done = MEALS.filter((s) => s <= delay).length
  return { done, cut: MEALS.length - done, gone: Math.min(delay, Math.max(...MEALS)) }
}

// ---------- One day in the Auto Scaling group ----------
/** Servers needed, every two hours. */
export const DAY = [1, 1, 1, 3, 6, 9, 12, 8, 7, 11, 5, 2]
export function staff(min: number, max: number) {
  return DAY.map((need) => {
    const run = Math.min(max, Math.max(min, need))
    return { need, run, short: Math.max(0, need - run), idle: Math.max(0, run - need) }
  })
}

// ---------- Policies ----------
export type Policy = 'fixed' | 'tracking' | 'scheduled' | 'predictive' | 'both'
/** Servers needed from 6:00 to 21:00. The crowd at 9:00 comes every day, the one at 16:00 is a surprise. */
export const USUAL = [2, 2, 3, 9, 9, 8, 7, 7, 6, 6, 6, 5, 4, 3, 2, 2]
export const TODAY = USUAL.map((n, i) => (i === 10 || i === 11 ? n + 5 : n))
export function plan(policy: Policy): number[] {
  return TODAY.map((_, i) => {
    const follow = TODAY[Math.max(0, i - 1)]
    if (policy === 'fixed') return 6
    if (policy === 'tracking') return follow
    if (policy === 'scheduled') return i >= 2 && i <= 11 ? 9 : 3
    // The forecast alone only adds servers. Scaling in needs another policy.
    if (policy === 'predictive') return Math.max(...USUAL.slice(0, i + 1))
    return Math.max(USUAL[i], follow)
  })
}
export function judge(run: number[]) {
  return {
    short: run.reduce((n, r, i) => n + (r < TODAY[i] ? 1 : 0), 0),
    hours: run.reduce((n, r) => n + r, 0),
  }
}

// ---------- Cooldown ----------
/** Minute by minute: 2 servers, work for 6. Over 65 percent CPU adds 2, under 25 percent removes 1. */
export function calm(cooldown: number, boot: number) {
  const work = 3
  const ready: number[] = [0, 0]
  let last = -99
  let changes = 0
  const minutes: { active: number; total: number; hot: boolean }[] = []
  for (let t = 0; t < 40; t++) {
    const active = ready.filter((r) => r <= t).length
    const cpu = Math.min(100, (work / active) * 100)
    minutes.push({ active, total: ready.length, hot: cpu > 65 })
    if (t - last >= cooldown) {
      if (cpu > 65) { ready.push(t + boot, t + boot); last = t; changes++ }
      else if (cpu < 25) { ready.pop(); last = t; changes++ }
    }
  }
  return { minutes, changes, peak: Math.max(...minutes.map((m) => m.total)), hot: minutes.filter((m) => m.hot).length }
}
