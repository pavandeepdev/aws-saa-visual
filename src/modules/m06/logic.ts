/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

export type Policy = 'simple' | 'weighted' | 'latency' | 'failover' | 'geolocation' | 'geoproximity' | 'ip' | 'multivalue'
export type RegionId = 'us' | 'eu' | 'ap'
export type Continent = 'Europe' | 'Asia' | 'North America' | 'South America' | 'Africa' | 'Oceania'

export const SITES: { id: RegionId; name: string; lat: number; lon: number }[] = [
  { id: 'us', name: 'Virginia', lat: 39, lon: -77 },
  { id: 'eu', name: 'Ireland', lat: 53, lon: -6 },
  { id: 'ap', name: 'Singapore', lat: 1, lon: 104 },
]
export interface Visitor {
  id: string
  city: string
  lat: number
  lon: number
  continent: Continent
  ip: string
  /** Sample latency in milliseconds. */
  ms: Record<RegionId, number>
}
export const VISITORS: Visitor[] = [
  { id: 'ny', city: 'New York', lat: 41, lon: -74, continent: 'North America', ip: '198.51.100.9', ms: { us: 10, eu: 75, ap: 230 } },
  { id: 'sp', city: 'São Paulo', lat: -23, lon: -46, continent: 'South America', ip: '192.0.2.44', ms: { us: 115, eu: 185, ap: 330 } },
  { id: 'be', city: 'Berlin', lat: 52, lon: 13, continent: 'Europe', ip: '192.0.2.80', ms: { us: 95, eu: 25, ap: 170 } },
  { id: 'ct', city: 'Cape Town', lat: -34, lon: 18, continent: 'Africa', ip: '198.51.100.70', ms: { us: 225, eu: 155, ap: 240 } },
  { id: 'mu', city: 'Mumbai', lat: 19, lon: 73, continent: 'Asia', ip: '203.0.113.7', ms: { us: 190, eu: 120, ap: 60 } },
  { id: 'sy', city: 'Sydney', lat: -34, lon: 151, continent: 'Oceania', ip: '198.51.100.33', ms: { us: 200, eu: 260, ap: 92 } },
]

/** Distance over the ground in kilometres. */
export function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const r = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
/** The formula from the Route 53 guide. */
export const biased = (distance: number, bias: number) => distance * (1 - bias / 100)

export interface World {
  /** Regions that fail their health check. */
  down: RegionId[]
  weights: Record<RegionId, number>
  /** Bias of Virginia. */
  bias: number
  hasDefault: boolean
  /** 0 to 1, the luck of this visitor. */
  roll: number
}

const GEO: { place: Continent; to: RegionId }[] = [{ place: 'Europe', to: 'eu' }, { place: 'Asia', to: 'ap' }]

/** What Route 53 answers. An empty list means that the visitor gets no address. */
export function route(policy: Policy, v: Visitor, w: World): { answer: RegionId[]; why: string } {
  const name = (id: RegionId) => SITES.find((s) => s.id === id)!.name
  const healthy = SITES.map((s) => s.id).filter((id) => !w.down.includes(id))
  // If every record is unhealthy, Route 53 treats all of them as healthy.
  const pool = healthy.length ? healthy : SITES.map((s) => s.id)
  const rescue = healthy.length ? '' : 'No site is healthy, so Route 53 acts as if all of them were. '
  const best = (score: (id: RegionId) => number) => pool.reduce((a, b) => (score(b) < score(a) ? b : a))
  if (policy === 'simple') return { answer: ['us'], why: `Everybody gets Virginia.${w.down.includes('us') ? ' Simple routing has no health check, so it still names a broken site.' : ''}` }
  if (policy === 'weighted') {
    const all = pool.reduce((sum, id) => sum + w.weights[id], 0)
    let left = w.roll * (all || pool.length)
    const hit = pool.find((id) => (left -= all ? w.weights[id] : 1) < 0) ?? pool.at(-1)!
    const zero = SITES.some((s) => w.weights[s.id]) ? 'Every record with a weight above 0 is unhealthy, so Route 53 turns to weight 0.' : 'All weights are 0, so all records are equal.'
    return { answer: [hit], why: all ? `${rescue}This visitor drew ${name(hit)}, which has weight ${w.weights[hit]} of ${all}.` : `${zero} This visitor drew ${name(hit)}.` }
  }
  if (policy === 'latency') {
    const hit = best((id) => v.ms[id])
    return { answer: [hit], why: `${rescue}${name(hit)} answers in ${v.ms[hit]} ms. No other ${rescue ? '' : 'healthy '}Region is faster from ${v.city}.` }
  }
  if (policy === 'failover') {
    const usDown = w.down.includes('us')
    const both = usDown && w.down.includes('eu')
    const hit: RegionId = usDown && !both ? 'eu' : 'us'
    return { answer: [hit], why: both ? 'Both are unhealthy. Route 53 answers with the primary.' : usDown ? 'The primary, Virginia, is unhealthy. Everybody gets the secondary, Ireland.' : 'The primary, Virginia, is healthy, so everybody gets it. Ireland waits. Singapore is not part of the pair.' }
  }
  if (policy === 'geolocation') {
    const rule = GEO.find((g) => g.place === v.continent)
    if (rule && !w.down.includes(rule.to)) return { answer: [rule.to], why: `The rule for ${rule.place} says ${name(rule.to)}.` }
    // If no record that applies is healthy, Route 53 answers with the one for the smallest area.
    if (rule && (!w.hasDefault || w.down.includes('us'))) return { answer: [rule.to], why: `The site for ${rule.place} is unhealthy, and no healthy rule covers this visitor. Route 53 still names ${name(rule.to)}.` }
    if (w.hasDefault) return { answer: ['us'], why: rule ? `The site for ${rule.place} is unhealthy, so the default rule answers: Virginia.` : `No rule for ${v.continent}. The default rule says Virginia, even if another site is closer${w.down.includes('us') ? ' and Virginia is unhealthy' : ''}.` }
    return { answer: [], why: `No rule for ${v.continent}, and no default rule. The visitor gets no address.` }
  }
  if (policy === 'geoproximity') {
    const dist = (id: RegionId) => biased(km(v, SITES.find((s) => s.id === id)!), id === 'us' ? w.bias : 0)
    const hit = best(dist)
    return { answer: [hit], why: `${rescue}${name(hit)} is closest: it counts as ${Math.round(dist(hit) / 100) * 100} km away${hit === 'us' && w.bias ? `, with a bias of ${w.bias}` : ''}.` }
  }
  if (policy === 'ip') {
    const listed = v.ip.startsWith('203.0.113.')
    const hit: RegionId = listed ? 'eu' : 'us'
    if (listed && w.down.includes('eu') && !w.down.includes('us')) return { answer: ['us'], why: 'The site for this address block is unhealthy, so the default location answers: Virginia.' }
    return { answer: [hit], why: `${listed ? `${v.ip} is in your list 203.0.113.0/24, which leads to Ireland.` : `${v.ip} is not in your list. The default location leads to Virginia.`}${w.down.includes(hit) ? ' It is unhealthy, but no healthy record covers this visitor.' : ''}` }
  }
  if (rescue) return { answer: pool, why: `${rescue}It returns all ${pool.length} addresses, and the browser picks one.` }
  return { answer: pool, why: `Route 53 returns ${pool.length === 1 ? '1 healthy address, and the browser uses it.' : `${pool.length} healthy addresses, and the browser picks one.`}${pool.length < 3 ? ' Broken sites are left out.' : ''}` }
}

// ---------- TTL ----------
/** Share of users that still use the old address, minutes after the change. Answers were fetched evenly over time. */
export function stillOld(ttlMin: number, minutesAfter: number): number {
  return minutesAfter >= ttlMin ? 0 : Math.round((1 - minutesAfter / ttlMin) * 100)
}

// ---------- Health checks ----------
/** More than 18% of the checkers must report healthy. */
export const isHealthy = (good: number, total = 15) => good / total > 0.18
/** Worst case in seconds until a user reaches the spare site. */
export const failoverSeconds = (interval: number, threshold: number, ttl: number) => interval * threshold + ttl

// ---------- Which record ----------
export type RecordKind = 'A' | 'CNAME' | 'Alias'
export type Target = 'alb' | 'cloudfront' | 'partner' | 'ec2name' | 'ip'
export function checkRecord(kind: RecordKind, root: boolean, target: Target): { ok: boolean; why: string } {
  const aws = target === 'alb' || target === 'cloudfront'
  if (kind === 'A') return target === 'ip' ? { ok: true, why: 'An A record holds an IPv4 address. It works at the root and below it.' } : { ok: false, why: aws ? 'An A record needs a fixed address, and the addresses of this service change. Use Alias.' : 'An A record holds an address, not a name.' }
  if (kind === 'CNAME') {
    if (target === 'ip') return { ok: false, why: 'A CNAME holds a name, never an address. Use an A record.' }
    if (root) return { ok: false, why: 'DNS does not allow a CNAME at the root of a domain.' }
    return { ok: true, why: aws ? 'It works. An Alias would be better: free queries, and it follows the target directly.' : 'A CNAME can point to any name in the world.' }
  }
  if (aws) return { ok: true, why: 'Alias leads straight to the AWS resource. It works at the root, and the queries are free.' }
  return { ok: false, why: target === 'ec2name' ? 'EC2 names are not a possible Alias target. Use an A record with an Elastic IP.' : 'An Alias leads only to certain AWS resources, or to a record in the same zone.' }
}
