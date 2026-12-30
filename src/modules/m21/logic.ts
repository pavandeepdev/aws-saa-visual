/* The rules behind the interactive pictures of module 21, kept apart so they can be tested. */

// ---------- CloudFormation ----------
export type StackPart = 'fw' | 'bucket' | 'db' | 'web' | 'lb'
export const PARTS: StackPart[] = ['fw', 'bucket', 'db', 'web', 'lb']
const NEEDS: Record<StackPart, StackPart[]> = { fw: [], bucket: [], db: ['fw'], web: ['fw', 'db'], lb: ['fw', 'web'] }

/** Parts in one wave are built at the same time. A part waits for everything it needs, if that is in the template. */
export function buildOrder(template: StackPart[]): StackPart[][] {
  const waves: StackPart[][] = []
  const done = new Set<StackPart>()
  while (done.size < template.length) {
    const wave = PARTS.filter((p) => template.includes(p) && !done.has(p) && NEEDS[p].every((n) => !template.includes(n) || done.has(n)))
    wave.forEach((p) => done.add(p))
    waves.push(wave)
  }
  return waves
}

export function changeSet(template: StackPart[], built: StackPart[]) {
  return { add: PARTS.filter((p) => template.includes(p) && !built.includes(p)), remove: PARTS.filter((p) => !template.includes(p) && built.includes(p)) }
}

export interface RoleSetup {
  /** The user may call cloudformation:CreateStack. */
  stack: boolean
  /** CloudFormation works with a service role instead of the user's own permissions. */
  withRole: boolean
  /** The user may pass the role (iam:PassRole). */
  pass: boolean
  roleS3: boolean
  userS3: boolean
}
export type RoleResult = 'ok' | 'no-stack' | 'no-pass' | 'role-weak' | 'user-weak'
export function buildBucket(s: RoleSetup): RoleResult {
  if (!s.stack) return 'no-stack'
  if (!s.withRole) return s.userS3 ? 'ok' : 'user-weak'
  if (!s.pass) return 'no-pass'
  return s.roleS3 ? 'ok' : 'role-weak'
}

// ---------- Patching in a maintenance window ----------
/** New groups start only until one hour before the end. A group takes 20 minutes. */
export function patchRun(servers: number, together: number, hours: number) {
  const rounds = Math.max(0, hours - 1) * 3
  const done = Math.min(servers, rounds * together)
  return { rounds, done, missing: servers - done }
}

// ---------- Batch or Lambda ----------
/** The exam counts with 15 minutes. today: AWS has allowed up to 30 minutes since November 2026, too new for the exam. */
export type LambdaFit = 'yes' | 'today' | 'time' | 'memory'
export function lambdaFit(minutes: number, memoryGb: number): LambdaFit {
  if (memoryGb > 10) return 'memory'
  if (minutes > 30) return 'time'
  return minutes > 15 ? 'today' : 'yes'
}

// ---------- Costs ----------
/** Sample bill, dollars a month. */
export const SPEND = [820, 860, 840, 900, 930, 910, 980, 1640, 1010, 1040, 1060, 1100]
/** What was normal so far: the middle value of the last three months. */
export const usual = (i: number) => [...SPEND.slice(Math.max(0, i - 3), i)].sort((a, b) => a - b)[Math.floor(Math.min(3, i) / 2)] ?? SPEND[0]
/** Months that are far above what was normal. Nobody typed in a limit. */
export const anomalies = () => SPEND.map((_, i) => i).filter((i) => i > 0 && SPEND[i] > usual(i) * 1.3)
export const overBudget = (limit: number) => SPEND.map((_, i) => i).filter((i) => SPEND[i] > limit)
/** Straight line through the months, without the odd ones. */
export function forecast(ahead: number): number[] {
  const odd = anomalies()
  const pts = SPEND.map((y, x) => ({ x, y })).filter((p) => !odd.includes(p.x))
  const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length
  const my = pts.reduce((s, p) => s + p.y, 0) / pts.length
  const slope = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / pts.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  return Array.from({ length: ahead }, (_, i) => Math.round((my + slope * (SPEND.length + i - mx)) / 10) * 10)
}

/** Hours a week a server runs when it is on from start to end on the given number of days. */
export function weekHours(start: number, end: number, days: number) {
  const on = Math.max(0, end - start) * days
  return { on, saved: Math.round((1 - on / 168) * 100) }
}

// ---------- Email ----------
export type MailFate = 'refused' | 'spam' | 'inbox'
/** In the sandbox SES only sends to addresses you have verified. Without SPF and DKIM the receiver does not trust you. */
export function mailFate(m: { sandbox: boolean; customer: boolean; spf: boolean; dkim: boolean }): MailFate {
  if (m.sandbox && m.customer) return 'refused'
  return m.spf && m.dkim ? 'inbox' : 'spam'
}

// ---------- The exam ----------
const choose = (n: number, k: number): number => (k === 0 ? 1 : (n / k) * choose(n - 1, k - 1))
/** Chance to guess right after ruling out some wrong options. */
export const guessChance = (options: number, correct: number, ruledOut: number) => 1 / choose(options - ruledOut, correct)

export function expectedRight(sure: number, ruledOut: number, guess: boolean) {
  const open = 65 - sure
  return Math.round(sure + (guess ? open * guessChance(4, 1, ruledOut) : 0))
}

export const DOMAINS = [
  { id: 'secure', name: 'Secure', weight: 30 },
  { id: 'resilient', name: 'Resilient', weight: 26 },
  { id: 'performance', name: 'High-performing', weight: 24 },
  { id: 'cost', name: 'Cost-optimized', weight: 20 },
] as const
/** Percent right over the whole exam, from the percent right in each domain. */
export const totalPercent = (each: number[]) => Math.round(DOMAINS.reduce((s, d, i) => s + (d.weight * each[i]) / 100, 0))

export const QUESTIONS = 65
/** What is left after the first round, and what the clock should show at a quarter, half, three quarters and the end. */
export function timePlan(total: number, perQuestion: number, flagged: number) {
  const first = Math.min(total, perQuestion * QUESTIONS)
  const rest = Math.max(0, total - perQuestion * QUESTIONS)
  return {
    first,
    rest,
    late: Math.max(0, perQuestion * QUESTIONS - total),
    /** Questions reached in the first round. */
    reached: Math.min(QUESTIONS, Math.floor(total / perQuestion)),
    each: flagged > 0 ? rest / flagged : rest,
    marks: [16, 33, 49, 65].map((q) => ({ q, left: Math.round(total - q * perQuestion) })),
  }
}

/** You have finished some questions and look at the clock. Positive: minutes ahead of an even pace. */
export function clockCheck(finished: number, left: number, total: number) {
  const even = total - (finished / QUESTIONS) * total
  const open = QUESTIONS - finished
  return { ahead: Math.round(left - even), each: open > 0 ? left / open : left }
}
