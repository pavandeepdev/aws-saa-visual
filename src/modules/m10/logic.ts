/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Truck or line ----------
/** Days to send data over a line. share: the part of the line you can really use, 0 to 1. */
export function transferDays(tb: number, mbps: number, share: number) {
  return (tb * 8e6) / (mbps * share) / 86400
}
export const DEVICE_TB = 210
export const devices = (tb: number) => Math.ceil(tb / DEVICE_TB)
export const WEEK = 7
export const useTruck = (days: number) => days > WEEK

export function sayDays(days: number) {
  if (days * 24 < 1) return `${Math.max(1, Math.round(days * 1440))} minutes`
  if (days < 2) return `${Math.round(days * 24)} hours`
  if (days < 60) return `${Math.round(days)} days`
  if (days < 730) return `${Math.round(days / 30.4)} months`
  return `${(days / 365).toFixed(days < 3650 ? 1 : 0)} years`
}

// ---------- Edge cache ----------
export const TTL = 24
export interface Shop { until: number }
/** A visitor arrives at hour `now`. A hit costs a short trip, a miss a long one and refills the shelf. */
export function visit(shop: Shop, now: number): { hit: boolean; shop: Shop } {
  return now < shop.until ? { hit: true, shop } : { hit: false, shop: { until: now + TTL } }
}

// ---------- Invalidation ----------
/** Paths may end in *. */
export function matches(pattern: string, path: string) {
  return pattern.endsWith('*') ? path.startsWith(pattern.slice(0, -1)) : pattern === path
}
/** What a visitor sees some hours after the origin changed. age: hours the copy was already old then. */
export function seen(path: string, hours: number, ttl: number, age: number, cleared: string[]): 'old' | 'new' {
  return cleared.some((c) => matches(c, path)) || age + hours >= ttl ? 'new' : 'old'
}

// ---------- Geo restriction ----------
export type List = 'none' | 'allow' | 'block'
export const mayEnter = (list: List, countries: string[], from: string) =>
  list === 'none' || countries.includes(from) === (list === 'allow')

// ---------- One address, many places ----------
export type Addressing = 'unicast' | 'anycast'
/** Index of the place that answers. own: the unicast address of each place. */
export const answers = (kind: Addressing, user: number, own: string[], dialled: string) =>
  kind === 'anycast' ? user : own.indexOf(dialled)

// ---------- DataSync ----------
export type Schedule = 'hourly' | 'daily' | 'weekly'
/** First run at or after this hour. Hour 0 is Monday 00:00. Daily runs at 02:00, weekly runs on Sunday at 02:00. */
export function nextRun(s: Schedule, hour: number) {
  if (s === 'hourly') return Math.ceil(hour)
  const [every, first] = s === 'daily' ? [24, 2] : [168, 146]
  return first + Math.max(0, Math.ceil((hour - first) / every)) * every
}

// ---------- Lustre ----------
export function afterCrash(kind: 'scratch' | 'persistent', linked: boolean): 'kept' | 'reload' | 'lost' {
  return kind === 'persistent' ? 'kept' : linked ? 'reload' : 'lost'
}
