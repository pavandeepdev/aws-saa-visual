import { useEffect, useState } from 'react'

/** Sent on `window` when sync has put newer progress in storage. */
export const PULLED = 'progress-pulled'
/** Sent on `window` when this page has changed something in storage. */
export const WRITTEN = 'progress-written'

export function readStored<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? initial : (JSON.parse(raw) as T)
  } catch {
    return initial
  }
}

export function writeStored(key: string, value: unknown) {
  try {
    const raw = JSON.stringify(value)
    if (localStorage.getItem(key) === raw) return
    localStorage.setItem(key, raw)
    dispatchEvent(new Event(WRITTEN))
  } catch {
    // Private mode or full storage: progress lasts until the tab closes.
  }
}

/** Calls back when sync or another tab has changed the storage. */
export function useOutsideChange(callback: () => void) {
  useEffect(() => {
    addEventListener(PULLED, callback)
    addEventListener('storage', callback)
    return () => { removeEventListener(PULLED, callback); removeEventListener('storage', callback) }
  })
}

/** State kept in this browser. Falls back to memory if storage is blocked. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => readStored(key, initial))
  useEffect(() => writeStored(key, value), [key, value])
  useOutsideChange(() => setValue((now) => {
    const stored = readStored(key, now)
    return JSON.stringify(stored) === JSON.stringify(now) ? now : stored
  }))
  return [value, setValue] as const
}
