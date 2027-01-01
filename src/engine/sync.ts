import { useEffect, useState } from 'react'
import { catalog } from '../modules/catalog.ts'
import { merge, newCode } from './merge.ts'
import { PULLED, WRITTEN } from './useStored.ts'

declare const __SYNC__: boolean
/** False on GitHub Pages, which cannot run the function in api/. */
export const canSync = __SYNC__

const KEYS = catalog.flatMap((m) => [`${m.id}:done`, `${m.id}:cards`, `${m.id}:best`])
const EMPTY = new Set(['[]', '{}', 'null'])

interface Seen { version: number; raw: string }
/** `seen` is what the server had for each key at the last sync. Anything that differs from it still has to be sent. */
interface Link { code: string; seen: Record<string, Seen> }
type Items = Record<string, { value: string; version: number }>
export type Status = 'off' | 'saving' | 'saved' | 'failed' | 'unknown-code'

let status: Status = 'off'
const watchers = new Set<() => void>()
function setStatus(next: Status) {
  status = next
  watchers.forEach((w) => w())
}

function readLink(): Link | null {
  try { return JSON.parse(localStorage.getItem('sync') ?? 'null') as Link | null } catch { return null }
}

function changes(link: Link) {
  const out: Record<string, { value: string; base: number }> = {}
  for (const key of KEYS) {
    const raw = localStorage.getItem(key), seen = link.seen[key]
    if (raw === null || raw === seen?.raw || (!seen && EMPTY.has(raw))) continue
    out[key] = { value: raw, base: seen?.version ?? 0 }
  }
  return out
}

/** Sends local changes and takes over newer ones. `first` means the code is not stored yet, because the server has not accepted it. */
async function exchange(link: Link, first: boolean, create = false): Promise<Status> {
  const sent = changes(link)
  const body = JSON.stringify({ code: link.code, create, changes: sent })
  let items: Items
  try {
    // keepalive lets the request finish when the tab is closed. Browsers allow it up to 64 KB.
    const res = await fetch('/api/progress', { method: 'POST', body, keepalive: body.length < 60_000, signal: AbortSignal.timeout(15_000) })
    if (res.status === 404 && (await res.json()).error === 'unknown-code') return 'unknown-code'
    if (!res.ok) return 'failed'
    items = ((await res.json()) as { items: Items }).items
  } catch {
    return 'failed'
  }
  // Read again: the learner may have changed something, or turned sync off, while the request was running.
  const now = first ? link : readLink()
  if (now?.code !== link.code) return now ? 'saved' : 'off'
  const seen = { ...now.seen }
  let pulled = false
  for (const [key, item] of Object.entries(items)) {
    if (!KEYS.includes(key) || seen[key]?.version === item.version) continue
    const raw = localStorage.getItem(key)
    const mine = sent[key]?.value === item.value && item.version === sent[key].base + 1
    const next = mine || raw === null ? (raw ?? item.value) : merge(key, seen[key]?.raw ?? null, raw, item.value)
    seen[key] = { version: item.version, raw: item.value }
    if (next !== raw) { localStorage.setItem(key, next); pulled = true }
  }
  localStorage.setItem('sync', JSON.stringify({ code: link.code, seen }))
  if (pulled) dispatchEvent(new Event(PULLED))
  return 'saved'
}

let running: Promise<void> | null = null
export function syncNow(): Promise<void> {
  return (running ??= (async () => {
    try {
      let result: Status = 'saved'
      // More than one round only when something changed on another device at the same moment.
      for (let round = 0; round < 4 && result === 'saved'; round++) {
        const link = readLink()
        if (!link) return setStatus('off')
        if (round > 0 && Object.keys(changes(link)).length === 0) break
        setStatus('saving')
        result = await exchange(link, false)
      }
      setStatus(result)
    } finally {
      running = null
    }
  })())
}

/** Without a code: makes a new one. With a code: joins this browser's progress with the saved progress. */
export async function connect(code?: string): Promise<Status> {
  const result = await exchange({ code: code ?? newCode(), seen: {} }, true, code === undefined)
  if (result === 'saved') await syncNow()
  return result
}

export function disconnect() {
  localStorage.removeItem('sync')
  setStatus('off')
}

let timer: ReturnType<typeof setTimeout> | undefined
export function startSync() {
  if (!canSync) return
  const soon = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => void syncNow(), ms) }
  const waiting = () => { const link = readLink(); return link !== null && Object.keys(changes(link)).length > 0 }
  addEventListener(WRITTEN, () => { if (waiting()) soon(1500) })
  addEventListener('online', () => soon(0))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' ? readLink() : waiting()) { clearTimeout(timer); void syncNow() }
  })
  if (readLink()) void syncNow()
}

export function useSync() {
  const [, redraw] = useState(0)
  useEffect(() => {
    const w = () => redraw((n) => n + 1)
    watchers.add(w)
    return () => { watchers.delete(w) }
  }, [])
  return { status, code: readLink()?.code ?? null }
}
