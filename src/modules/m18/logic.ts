/* The rules behind the interactive pictures of module 18, kept apart so they can be tested. */

// ---------- Where data is readable ----------
export type Lock = 'none' | 'tls' | 'server' | 'client'
export type Spot = 'sender' | 'road' | 'service' | 'disk'

/** true: whoever stands here can read the data. */
export function readable(locks: Set<Lock>): Record<Spot, boolean> {
  const client = locks.has('client')
  return {
    sender: true,
    road: !client && !locks.has('tls'),
    service: !client,
    disk: !client && !locks.has('server'),
  }
}

// ---------- KMS bill ----------
/** Dollars a month. Each of the first two rotations of a key adds one dollar, later ones add nothing. */
export function kmsBill(keys: number, rotations: number, millionCalls: number) {
  const keyCost = keys * (1 + Math.min(rotations, 2))
  const calls = millionCalls * 100 * 0.03
  return { keyCost, calls, total: keyCost + calls }
}

// ---------- Sharing an encrypted snapshot ----------
export interface Share {
  key: 'default' | 'own'
  keyPolicy: boolean
  shared: boolean
  iam: boolean
}
export type ShareResult = 'default-key' | 'not-shared' | 'no-key' | 'no-iam' | 'ok'
export function shareSnapshot(s: Share): ShareResult {
  if (s.key === 'default') return 'default-key'
  if (!s.shared) return 'not-shared'
  if (!s.keyPolicy) return 'no-key'
  return s.iam ? 'ok' : 'no-iam'
}

// ---------- S3 replication ----------
export interface Replication {
  option: boolean
  targetKey: boolean
  role: boolean
}
export type Sse = 'SSE-S3' | 'SSE-C' | 'SSE-KMS'
export const replicated = (sse: Sse, r: Replication): boolean => sse !== 'SSE-KMS' || (r.option && r.targetKey && r.role)

// ---------- Certificates ----------
export type Front = 'cloudfront' | 'edge-api' | 'regional-api' | 'alb' | 'ec2'
export const certRegion = (front: Front, appRegion: string): string | null =>
  front === 'ec2' ? null : front === 'cloudfront' || front === 'edge-api' ? 'us-east-1' : appRegion

export type CertState = 'fine' | 'renewed' | 'warned' | 'expired'
/** Day counted from issue. ACM certificates renew 45 days before the end if DNS still answers. */
export function certState(day: number, kind: 'acm' | 'imported', dns: boolean, life = 198): CertState {
  if (day < life - 45) return 'fine'
  if (kind === 'acm' && dns) return 'renewed'
  return day < life ? 'warned' : 'expired'
}

// ---------- WAF ----------
export interface Letter {
  id: string
  text: string
  from: string
  country: string
  count: number
  bad?: 'sqli' | 'xss'
}
export const LETTERS: Letter[] = [
  { id: 'a', text: 'GET /shoes?size=42', from: '203.0.113.7', country: 'France', count: 3 },
  { id: 'b', text: "POST /login  name=' OR 1=1 --", from: '198.51.100.9', country: 'France', count: 2, bad: 'sqli' },
  { id: 'c', text: 'POST /review  <script>steal()</script>', from: '203.0.113.80', country: 'Spain', count: 1, bad: 'xss' },
  { id: 'd', text: 'GET /  again and again', from: '192.0.2.44', country: 'Spain', count: 4000 },
  { id: 'e', text: 'GET /prices', from: '192.0.2.200', country: 'Narnia', count: 5 },
]
export type WafRule = 'sqli' | 'xss' | 'rate' | 'geo'
export function blockedBy(l: Letter, rules: WafRule[]): WafRule | null {
  if (l.bad && rules.includes(l.bad)) return l.bad
  if (rules.includes('rate') && l.count > 1000) return 'rate'
  if (rules.includes('geo') && l.country === 'Narnia') return 'geo'
  return null
}

// ---------- A flood ----------
export type FloodKind = 'network' | 'http'
export interface Defence {
  cloudfront: boolean
  waf: boolean
  scaling: boolean
  advanced: boolean
}
/** Traffic that reaches the servers, in units of 1,000 requests. Sample model, not a measurement. */
export function flood(kind: FloodKind, size: number, d: Defence) {
  const shield = kind === 'network' ? size : 0
  let left = size - shield
  const edge = d.cloudfront ? Math.round(left * 0.7) : 0
  left -= edge
  const waf = d.waf || d.advanced ? Math.round(left * 0.9) : 0
  left -= waf
  const capacity = d.scaling ? 30 : 10
  return { shield, edge, waf, left, capacity, up: left <= capacity }
}
