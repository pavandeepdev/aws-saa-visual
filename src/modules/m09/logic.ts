/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Uploading to a guarded bucket ----------
export type Header = 'none' | 'AES256' | 'aws:kms'
export interface Upload { https: boolean; header: Header }
export interface Guard { needHttps: boolean; needKms: boolean; standard: 'AES256' | 'aws:kms' }
export type Outcome = { stored: 'AES256' | 'aws:kms'; by: 'header' | 'default' } | { refused: 'http' | 'header' }

/** The bucket policy speaks first. Default encryption only fills a gap afterwards. */
export function receive(u: Upload, g: Guard): Outcome {
  if (g.needHttps && !u.https) return { refused: 'http' }
  if (g.needKms && u.header !== 'aws:kms') return { refused: 'header' }
  return u.header === 'none' ? { stored: g.standard, by: 'default' } : { stored: u.header, by: 'header' }
}

// ---------- CORS ----------
/** Protocol, host and port decide. Paths do not count. */
export function origin(url: string) {
  return new URL(url).origin
}
export function corsAllows(rules: string[], page: string) {
  const from = origin(page)
  return rules.some((r) => {
    if (r === '*') return true
    const [head, tail, extra] = r.split('*')
    if (tail === undefined) return r === from
    return extra === undefined && from.startsWith(head) && from.endsWith(tail) && from.length > head.length + tail.length
  })
}

// ---------- Object Lock ----------
export type Mode = 'none' | 'governance' | 'compliance'
export type Who = 'user' | 'bypass' | 'root'
export interface Locked { mode: Mode; daysLeft: number; hold: boolean }

/** May this person permanently delete the version? Everybody here has the normal delete permission. */
export function mayDelete(who: Who, l: Locked): { ok: boolean; why: 'hold' | 'compliance' | 'governance' | 'bypass' | 'free' } {
  if (l.hold) return { ok: false, why: 'hold' }
  if (l.mode === 'none' || l.daysLeft <= 0) return { ok: true, why: 'free' }
  if (l.mode === 'compliance') return { ok: false, why: 'compliance' }
  return who === 'user' ? { ok: false, why: 'governance' } : { ok: true, why: 'bypass' }
}

// ---------- Pre-signed links ----------
export function passWorks(p: { minutes: number; lasts: number; signerAllowed: boolean; sameKey: boolean }) {
  if (!p.sameKey) return 'other-key' as const
  if (p.minutes >= p.lasts) return 'expired' as const
  return p.signerAllowed ? ('open' as const) : ('signer' as const)
}

// ---------- Logging loop ----------
/** Log lines written per step. In a loop every delivered log file causes further lines. */
export function logLines(steps: number, visits: number, loop: boolean) {
  const out = [visits]
  for (let i = 1; i <= steps; i++) out.push(visits + (loop ? out[i - 1] : 0))
  return out
}

// ---------- KMS requests ----------
export const KMS_QUOTA = 10000
export const kmsCalls = (requests: number, bucketKey: boolean) => (bucketKey ? Math.ceil(requests / 100) : requests)
