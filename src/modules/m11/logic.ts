/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- A spike hits a slow service ----------
export interface SpikeResult { done: number; lost: number; waiting: number }

/** Jobs per minute that arrive, and a service that handles a fixed number per minute. */
export function spike(arrivals: number[], perMinute: number, queued: boolean): SpikeResult {
  let waiting = 0
  let done = 0
  let lost = 0
  for (const a of arrivals) {
    const todo = waiting + a
    const now = Math.min(todo, perMinute)
    done += now
    if (queued) waiting = todo - now
    else lost += todo - now
  }
  return { done, lost, waiting }
}

// ---------- Will this message survive in SQS? ----------
export type Survival = 'ok' | 'too-big' | 'expired'
export function survives(sizeKb: number, waitDays: number, retentionDays: number): Survival {
  if (sizeKb > 1024) return 'too-big'
  return waitDays > retentionDays ? 'expired' : 'ok'
}

// ---------- Visibility timeout ----------
export interface Attempt { worker: string; start: number; end: number; crashed: boolean; late: boolean }

/**
 * One message, always a free worker ready. Each worker needs `work` seconds.
 * If the timeout ends first, the next worker takes the message as well.
 * The first worker can crash halfway. The queue forgets the message when someone finishes in time.
 */
export function attempts(work: number, timeout: number, crash: boolean, max = 3): Attempt[] {
  const out: Attempt[] = []
  let start = 0
  for (let i = 0; i < max; i++) {
    const crashed = crash && i === 0
    const end = start + (crashed ? work / 2 : work)
    const late = !crashed && work > timeout
    out.push({ worker: 'ABC'[i], start, end, crashed, late })
    // A late worker still deletes the message in the end. No more copies are handed out after that.
    const firstFinish = Math.min(...out.filter((a) => !a.crashed).map((a) => a.end))
    start += timeout
    if (!crashed && !late) break
    if (start >= firstFinish) break
  }
  return out
}

// ---------- Long polling ----------
/** Requests in one hour. Short polling asks once a second. Each message ends one request early, on average halfway. */
export function requestsPerHour(waitSeconds: number, messages: number) {
  if (waitSeconds === 0) return { total: 3600, empty: Math.max(0, 3600 - messages) }
  const busy = Math.min(3600, messages * (waitSeconds / 2))
  const empty = Math.round((3600 - busy) / waitSeconds)
  return { total: empty + messages, empty }
}

// ---------- Queue backlog and scaling ----------
/** New jobs in each of 12 steps of five minutes. */
export const JOBS = [10, 10, 40, 80, 80, 60, 20, 10, 10, 10, 10, 10]
export const PER_WORKER = 10
export type Rule = 'fixed' | 'cpu' | 'queue'

/** Workers wait for another system, so their CPU stays near 30% and a CPU rule never fires. */
export function backlog(rule: Rule, jobs = JOBS, min = 2, max = 10) {
  let waiting = 0
  let workers = min
  return jobs.map((arrive) => {
    waiting += arrive
    const used = workers
    waiting = Math.max(0, waiting - used * PER_WORKER)
    const row = { arrive, workers: used, waiting }
    // The group reacts one step later: it looks at what is still waiting.
    if (rule === 'queue') workers = Math.min(max, Math.max(min, waiting > used * PER_WORKER * 0.5 ? used + 3 : waiting === 0 ? used - 2 : used))
    return row
  })
}

// ---------- FIFO ----------
export interface Msg { group: string; n: number }
/** In a round every free worker takes one message, but a group has at most one message in work. */
export function fifoRounds(messages: Msg[], workers: number): Msg[][] {
  const left = [...messages]
  const rounds: Msg[][] = []
  while (left.length) {
    const round: Msg[] = []
    for (const m of [...left]) {
      if (round.length === workers) break
      if (round.some((r) => r.group === m.group)) continue
      round.push(m)
      left.splice(left.indexOf(m), 1)
    }
    rounds.push(round)
  }
  return rounds
}

// ---------- Kinesis shards ----------
export function shardsNeeded(inMb: number, records: number, apps: number, enhanced: boolean) {
  const forSize = Math.ceil(inMb)
  const forCount = Math.ceil(records / 1000)
  // Every application reads all the data. Without enhanced fan-out they share 2 MB per second per shard.
  const forReading = enhanced ? Math.ceil(inMb / 2) : Math.ceil((inMb * apps) / 2)
  const shards = Math.max(1, forSize, forCount, forReading)
  const reason = shards === forReading && forReading > Math.max(forSize, forCount) ? 'reading' : shards === forCount && forCount > forSize ? 'count' : 'size'
  return { shards, forSize, forCount, forReading, reason }
}

// ---------- Firehose buffer ----------
/** The buffer empties when it is full or when the time is up. Returns seconds until delivery and what caused it. */
export function flush(kbPerSecond: number, sizeMb: number, seconds: number) {
  const full = (sizeMb * 1024) / kbPerSecond
  return full <= seconds ? { after: Math.round(full), by: 'size' as const, mb: sizeMb } : { after: seconds, by: 'time' as const, mb: (kbPerSecond * seconds) / 1024 }
}
