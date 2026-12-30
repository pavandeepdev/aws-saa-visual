/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- What happens when something fails ----------
export type Disaster = 'none' | 'zone' | 'mistake' | 'rush' | 'region'
export interface Setup {
  standby: boolean
  replica: boolean
}
export interface Outcome {
  /** ok: users notice little. bad: users notice. */
  ok: boolean
  head: string
  back: string
  lost: string
  who: string
  lesson: string
}

export function outcome({ standby, replica }: Setup, event: Disaster): Outcome {
  if (event === 'none') return { ok: true, head: 'All is well. ', back: 'No outage', lost: 'Nothing', who: 'Nobody', lesson: 'Now choose a disaster.' }
  if (event === 'zone') {
    if (standby) return { ok: true, head: 'The standby took over. ', back: '1 to 2 minutes', lost: 'Nothing', who: 'RDS does it', lesson: 'The address stays the same, so the application finds the new database by itself.' }
    if (replica) return { ok: false, head: 'You are awake at night. ', back: 'When you act', lost: 'Last moments', who: 'You promote it', lesson: 'The replica survived, but it does not take over by itself. You promote it and give the application its address.' }
    return { ok: false, head: 'The application is down. ', back: 'After a restore', lost: 'About 5 minutes', who: 'You restore', lesson: 'There is no second copy. You restore a backup to a new database.' }
  }
  if (event === 'mistake') {
    const copies = standby && replica ? 'The standby and the replica' : standby ? 'The standby' : replica ? 'The replica' : ''
    return { ok: false, head: 'The rows are gone. ', back: 'After a restore', lost: 'Changes since then', who: 'You restore', lesson: `${copies ? `${copies} repeated the delete. Copies do not protect you from mistakes. ` : ''}Restore to the minute before the mistake.` }
  }
  if (event === 'rush') {
    if (replica) return { ok: true, head: 'The replica answers the readers. ', back: 'No outage', lost: 'Nothing', who: 'Application reads there', lesson: 'Reads go to the replica. The main database is free for writes.' }
    return { ok: false, head: 'The database is slow. ', back: 'When the rush ends', lost: 'Nothing', who: 'You add a replica', lesson: standby ? 'The standby is healthy and idle, but nobody may read from it.' : 'One database has to answer everybody.' }
  }
  return { ok: false, head: 'Everything here is gone. ', back: 'Depends on you', lost: 'Depends on that copy', who: 'You', lesson: 'Both zones are in the same Region. Only a cross-Region replica or a copied snapshot helps.' }
}

// ---------- Six copies ----------
/** Aurora needs 4 of 6 copies to write and 3 of 6 to read. */
export const quorum = (alive: number) => ({ write: alive >= 4, read: alive >= 3 })

// ---------- Storage auto scaling, one step per hour ----------
export interface Disk {
  size: number
  used: number
  /** Hours since the last change of size. */
  since: number
}
/** The rule used in the exam: under 10% free, 6 hours since the last change, never above the maximum. */
export function growDisk(disk: Disk, add: number, max: number): Disk & { grew: boolean; full: boolean } {
  const used = Math.min(disk.size, disk.used + add)
  const low = (disk.size - used) / disk.size < 0.1
  const step = Math.max(10, Math.ceil(disk.size * 0.1))
  const size = low && disk.since >= 6 ? Math.min(max, disk.size + step) : disk.size
  const grew = size > disk.size
  return { size, used, since: grew ? 1 : disk.since + 1, grew, full: used >= size }
}

// ---------- Going back in time ----------
/** Can we restore to a moment this many minutes ago? Logs are saved every 5 minutes. */
export function canRestore(minutesAgo: number, retentionDays: number): 'ok' | 'off' | 'too-new' | 'too-old' {
  if (retentionDays === 0) return 'off'
  if (minutesAgo < 5) return 'too-new'
  return minutesAgo <= retentionDays * 24 * 60 ? 'ok' : 'too-old'
}

// ---------- Connections ----------
export const DB_LIMIT = 100
export function connections(callers: number, proxy: boolean) {
  const open = proxy ? Math.min(callers, 40) : callers
  return { open: Math.min(open, DB_LIMIT), refused: Math.max(0, open - DB_LIMIT), waiting: proxy ? Math.max(0, callers - open) : 0 }
}

// ---------- A cache with two strategies ----------
export type Strategy = 'lazy' | 'through'
export interface Shop {
  db: number
  cache: number | null
  /** What the last visitor saw. */
  seen: { price: number; from: 'cache' | 'db'; stale: boolean } | null
  dbReads: number
}
export const newShop = (): Shop => ({ db: 20, cache: null, seen: null, dbReads: 0 })
export function readPrice(s: Shop): Shop {
  if (s.cache !== null) return { ...s, seen: { price: s.cache, from: 'cache', stale: s.cache !== s.db } }
  return { ...s, cache: s.db, dbReads: s.dbReads + 1, seen: { price: s.db, from: 'db', stale: false } }
}
export function writePrice(s: Shop, how: Strategy): Shop {
  const db = s.db + 5
  return { ...s, db, cache: how === 'through' ? db : s.cache, seen: null }
}
