/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Who may read the bucket ----------
export type Caller = 'stranger' | 'colleague' | 'partner'
export interface Rules {
  /** An IAM policy in the caller's own account allows the read. */
  iam: boolean
  /** The bucket policy allows this caller. For a stranger that means everybody. */
  bucket: boolean
  deny: boolean
  blockPublic: boolean
}
export type Access = 'deny' | 'blocked' | 'allow' | 'needs-both' | 'default-deny'

export function access(caller: Caller, r: Rules): Access {
  if (r.deny) return 'deny'
  if (caller === 'stranger') return !r.bucket ? 'default-deny' : r.blockPublic ? 'blocked' : 'allow'
  if (caller === 'partner') return r.iam && r.bucket ? 'allow' : r.iam || r.bucket ? 'needs-both' : 'default-deny'
  return r.iam || r.bucket ? 'allow' : 'default-deny'
}

// ---------- Storage classes ----------
export interface StorageClass {
  id: string
  name: string
  /** US dollars per GB and month, us-east-1. */
  storage: number
  /** US dollars per GB read, standard speed. */
  retrieval: number
  minDays: number
  oneZone?: boolean
  /** Longest wait for a standard retrieval, in hours. 0 means milliseconds. */
  wait: number
}
export const CLASSES: StorageClass[] = [
  { id: 'std', name: 'Standard', storage: 0.023, retrieval: 0, minDays: 0, wait: 0 },
  { id: 'ia', name: 'Standard-IA', storage: 0.0125, retrieval: 0.01, minDays: 30, wait: 0 },
  { id: 'oz', name: 'One Zone-IA', storage: 0.01, retrieval: 0.01, minDays: 30, wait: 0, oneZone: true },
  { id: 'gir', name: 'Glacier Instant', storage: 0.004, retrieval: 0.03, minDays: 90, wait: 0 },
  { id: 'gfr', name: 'Glacier Flexible', storage: 0.0036, retrieval: 0.01, minDays: 90, wait: 5 },
  { id: 'gda', name: 'Deep Archive', storage: 0.00099, retrieval: 0.02, minDays: 180, wait: 12 },
]

export interface Plan {
  gb: number
  days: number
  /** How much of the data is read each month. 1 means all of it, once. */
  readsPerMonth: number
  maxWait: number
  recreate: boolean
}
export interface Bill {
  id: string
  name: string
  storage: number
  retrieval: number
  /** Part of the storage cost that pays for days after the data is gone. */
  early: number
  total: number
  out?: string
}

/** Storage plus retrieval. Requests and temporary restored copies are left out. */
export function bills(p: Plan): Bill[] {
  return CLASSES.map((c) => {
    const storage = (p.gb * c.storage * Math.max(p.days, c.minDays)) / 30
    const early = (p.gb * c.storage * Math.max(0, c.minDays - p.days)) / 30
    const retrieval = (p.gb * p.readsPerMonth * c.retrieval * p.days) / 30
    const out = c.wait > p.maxWait ? 'too slow' : c.oneZone && !p.recreate ? 'one building only' : undefined
    return { id: c.id, name: c.name, storage, early, retrieval, total: storage + retrieval, out }
  })
}
export const cheapest = (b: Bill[]) => b.filter((x) => !x.out).reduce((a, x) => (x.total < a.total ? x : a))

// ---------- Versions of one file ----------
export interface Copy {
  id: string
  marker?: boolean
}
/** What a normal GET returns: the newest copy, unless it is a delete marker. */
export const visible = (stack: Copy[]) => (stack.length && !stack.at(-1)!.marker ? stack.at(-1)! : null)

// ---------- Intelligent-Tiering ----------
export function tier(daysIdle: number, archive: boolean, deep: boolean) {
  if (deep && daysIdle >= 180) return 'Deep Archive Access'
  if (archive && daysIdle >= 90) return 'Archive Access'
  if (daysIdle >= 90) return 'Archive Instant Access'
  if (daysIdle >= 30) return 'Infrequent Access'
  return 'Frequent Access'
}

// ---------- Uploads ----------
/** Parts of 100 MB, as many at once as there are lanes. Seconds, for a line of mbps per lane. */
export function upload(sizeMB: number, lanes: number, mbps: number) {
  const parts = Math.ceil(sizeMB / 100)
  const one = (sizeMB * 8) / mbps
  const rounds = Math.ceil(parts / lanes)
  return { parts, single: one, multi: Math.min(one, (rounds * Math.min(sizeMB, 100) * 8) / mbps) }
}
