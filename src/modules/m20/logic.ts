/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- RPO and RTO ----------
/** Hours. Backups run at 0, every, 2 x every ... */
export function timeline(every: number, disasterAt: number, repair: number) {
  const lastCopy = Math.floor(disasterAt / every) * every
  return { lastCopy, lost: disasterAt - lastCopy, back: disasterAt + repair }
}

// ---------- The four strategies ----------
export type StrategyId = 'backup' | 'pilot' | 'warm' | 'hot'
/** Sample figures in minutes, and a relative monthly price. The order is what matters.
    Pilot light and warm standby both copy data all the time, so only their RTO differs. */
export const STRATEGIES: { id: StrategyId; name: string; rpo: number; rto: number; price: number }[] = [
  { id: 'backup', name: 'Backup and restore', rpo: 24 * 60, rto: 24 * 60, price: 5 },
  { id: 'pilot', name: 'Pilot light', rpo: 1, rto: 60, price: 20 },
  { id: 'warm', name: 'Warm standby', rpo: 1, rto: 10, price: 45 },
  { id: 'hot', name: 'Multi-site', rpo: 0, rto: 1, price: 100 },
]
/** The cheapest strategy that keeps both promises. They are sorted by price. */
export const cheapest = (rpo: number, rto: number) => STRATEGIES.find((s) => s.rpo <= rpo && s.rto <= rto) ?? null

// ---------- Same engine or not ----------
export const ENGINES = { mysql: 'MySQL', postgres: 'PostgreSQL', oracle: 'Oracle', sqlserver: 'SQL Server' } as const
export type Engine = keyof typeof ENGINES
/** RDS and Aurora are places. The engine is what counts. */
export const TARGETS = [
  { id: 'rdsmysql', label: 'RDS for MySQL', engine: 'mysql' },
  { id: 'aumysql', label: 'Aurora MySQL', engine: 'mysql' },
  { id: 'rdspg', label: 'RDS for PostgreSQL', engine: 'postgres' },
  { id: 'aupg', label: 'Aurora PostgreSQL', engine: 'postgres' },
] as const satisfies { id: string; label: string; engine: Engine }[]
export const needsSct = (from: Engine, to: Engine) => from !== to

// ---------- Into Aurora: bucket or pipe ----------
export type Way = 'snapshot' | 'replica'
/** Minutes until the new cluster exists. Sample figures. */
export const READY = { snapshot: 30, replica: 20 } as const
/** You switch over after `minute` minutes. stop: writing is stopped first.
    Levels are water levels: 60 at the start, one more for each minute of writing. */
export function intoAurora(way: Way, minute: number, stop: boolean) {
  const ready = minute >= READY[way]
  const frozen = way === 'snapshot' && stop
  const rds = 60 + (frozen ? 0 : minute)
  // A snapshot never catches up. A replica starts 20 minutes behind and closes the gap.
  const lag = way === 'snapshot' ? (stop ? 0 : minute) : Math.max(0, 2 * READY.replica - minute)
  const lost = ready ? (stop ? 0 : lag) : 0
  const offline = !ready ? 0 : way === 'snapshot' ? (stop ? minute : 1) : stop ? lag + 1 : 1
  return { ready, lag: ready ? lag : 0, lost, offline, rds, aurora: ready ? rds - lost : Math.round((60 * minute) / READY[way]) }
}

// ---------- Moving data ----------
/** Days to send this many terabytes (decimal) over a line that is fully used. */
export const lineDays = (tb: number, mbps: number) => (tb * 1e6 * 8) / mbps / 86400
export const DX_SETUP_DAYS = 30
export const SNOWBALL_DAYS = 7

// ---------- Vault Lock ----------
export type LockMode = 'none' | 'governance' | 'compliance'
export type Who = 'user' | 'admin' | 'root'
/** Can this person delete a backup before its time? */
export function canDelete(mode: LockMode, who: Who, graceOver: boolean): { ok: boolean; why: string } {
  if (mode === 'none') return who === 'user' ? { ok: false, why: 'This user has no IAM permission. The vault itself protects nothing.' } : { ok: true, why: 'Nothing but IAM stands in the way, and this person has the permission.' }
  if (mode === 'governance') return who === 'user' ? { ok: false, why: 'The lock is on, and this user may not remove it.' } : { ok: true, why: 'With the right IAM permission this person can remove a governance lock first, and then delete.' }
  if (!graceOver) return who === 'user' ? { ok: false, why: 'The lock is on, and this user may not remove it.' } : { ok: true, why: 'The grace time is still running. The lock can be removed until it ends.' }
  return { ok: false, why: 'The grace time is over. Nobody can remove the lock or shorten the retention, not even root or AWS.' }
}

// ---------- Which copy saves you ----------
export type Shield = 'local' | 'region' | 'account' | 'lock'
export type Incident = 'mistake' | 'region' | 'hacked'
export function saves(shields: Shield[], incident: Incident): { ok: boolean; why: string } {
  const has = (s: Shield) => shields.includes(s)
  if (incident === 'mistake') return has('local') || has('region') || has('account') ? { ok: true, why: 'Restore the table from any backup.' } : { ok: false, why: 'There is no backup at all.' }
  if (incident === 'region') return has('region') ? { ok: true, why: 'A copy lives in another Region. Restore it there.' } : { ok: false, why: 'All copies are in the Region that failed.' }
  if (has('lock') && (has('local') || has('region') || has('account'))) return { ok: true, why: 'The attacker has full rights, but a compliance lock lets nobody delete the backups.' }
  return has('account') ? { ok: true, why: 'The attacker controls one account. The copy is in another account.' } : { ok: false, why: 'The attacker deletes the data and the backups, because both are in the same account.' }
}

// ---------- Blocking an address ----------
export type Design = 'ec2' | 'alb' | 'nlb' | 'cf'
export type Tool = 'nacl' | 'sg' | 'waf' | 'software'
/** Whose address does each door see? */
export type Face = 'visitor' | 'cloudfront' | 'balancer'
export const SEES: Record<Design, Partial<Record<'cf' | 'nacl' | 'lb' | 'ec2', Face>>> = {
  ec2: { nacl: 'visitor', ec2: 'visitor' },
  alb: { nacl: 'visitor', lb: 'visitor', ec2: 'balancer' },
  nlb: { nacl: 'visitor', lb: 'visitor', ec2: 'visitor' },
  cf: { cf: 'visitor', nacl: 'cloudfront', lb: 'cloudfront', ec2: 'balancer' },
}
export function blocks(design: Design, tool: Tool): { ok: boolean; why: string } {
  if (tool === 'sg') return { ok: false, why: 'Security groups have allow rules only. You cannot write "everyone except this address".' }
  if (tool === 'nacl') return design === 'cf'
    ? { ok: false, why: 'The network ACL sees the addresses of CloudFront, not the address of the visitor.' }
    : { ok: true, why: design === 'ec2' ? 'A deny rule at the subnet stops the address before it reaches the server.' : 'Put the deny rule on the subnets of the load balancer. There the real address is still visible.' }
  if (tool === 'waf') return design === 'alb' || design === 'cf'
    ? { ok: true, why: design === 'cf' ? 'Attach WAF to CloudFront. An IP rule blocks the visitor at the edge, far away from your VPC.' : 'WAF attaches to the load balancer. It has rules for IP addresses, countries and request rates.' }
    : { ok: false, why: design === 'nlb' ? 'WAF reads web requests. A Network Load Balancer works one level below and cannot carry it.' : 'WAF cannot be attached to an EC2 instance. It needs CloudFront, an Application Load Balancer or an API.' }
  return design === 'ec2' ? { ok: true, why: 'It works, but the request has already reached the server and costs CPU time.' }
    : design === 'nlb' ? { ok: true, why: 'It works if the load balancer keeps the client address. The server still has to do the work.' }
      : { ok: false, why: 'The connection of the visitor ends at the load balancer. The server sees a private address of the load balancer.' }
}

// ---------- A queue with one bad message ----------
export type Q = { waiting: number[]; done: number[]; tray: number[]; tries: number }
export const BAD = 2
export const MAX_TRIES = 3
/** Messages 1 to 5, number 2 always fails. A standard queue lets others go on, a FIFO queue keeps the order. */
export function queueRun(fifo: boolean, dlq: boolean, steps: number): Q {
  const q: Q = { waiting: [1, 2, 3, 4, 5], done: [], tray: [], tries: 0 }
  for (let i = 0; i < steps && q.waiting.length; i++) {
    const m = q.waiting.shift()!
    if (m !== BAD) q.done.push(m)
    else if (++q.tries >= MAX_TRIES && dlq) q.tray.push(m)
    else if (fifo) q.waiting.unshift(m)
    else q.waiting.push(m)
  }
  return q
}

// ---------- Caches along the way ----------
export type Layer = 'edge' | 'api' | 'memory'
export const LAYERS: { id: Layer; name: string; ms: number; share: number }[] = [
  { id: 'edge', name: 'CloudFront', ms: 10, share: 0.9 },
  { id: 'api', name: 'API Gateway cache', ms: 60, share: 0.7 },
  { id: 'memory', name: 'ElastiCache', ms: 80, share: 0.8 },
]
export const DB_MS = 200
/** Sample model: how many of 1,000 reads each layer answers. */
export function cacheRun(on: Layer[]) {
  let left = 1000
  let time = 0
  const answered = LAYERS.map((l) => {
    const hits = on.includes(l.id) ? Math.round(left * l.share) : 0
    left -= hits
    time += hits * l.ms
    return { ...l, hits }
  })
  return { answered, db: left, ms: Math.round((time + left * DB_MS) / 1000) }
}
/** One hour. The cache takes a fresh copy at 0, ttl, 2 x ttl ... The price changes once.
    old: how many minutes visitors see the old price. */
export function priceRun(ttl: number, change: number, clear: boolean) {
  const times: number[] = []
  for (let t = 0; t < 60 && !(clear && t >= change); t += ttl) times.push(t)
  if (clear) for (let t = change; t < 60; t += ttl) times.push(t)
  const until = times.find((t) => t >= change) ?? 60
  return { times, until, old: until - change }
}

// ---------- One server only ----------
export type Rescue = 'recovery' | 'group' | 'disk' | 'spare'
export type Failure = 'host' | 'zone'
export type Luggage = 'id' | 'private' | 'elastic' | 'disk' | 'memory'
/** What comes along when the single server is replaced? */
export function oneServer(rescue: Rescue, failure: Failure) {
  const works = !(rescue === 'recovery' && failure === 'zone')
  const kept: Luggage[] = !works ? [] : rescue === 'recovery' ? ['id', 'private', 'elastic', 'disk'] : rescue === 'disk' ? ['elastic', 'disk'] : ['elastic']
  return { works, kept, servers: rescue === 'spare' ? 2 : 1 }
}
