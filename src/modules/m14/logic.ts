/** Rules behind the interactive visuals. Kept free of React so they can be tested. */

export const DOLLARS_PER_TB = 5

/** A sample data set: size, columns and days. */
export const SAMPLE = { tb: 12, columns: 20, days: 365 }

export interface ScanPlan {
  columnar: boolean
  compressed: boolean
  partitioned: boolean
  /** Columns the query needs. */
  columns: number
  /** Days the query needs. */
  days: number
}

/** Terabytes one Athena query reads. Compression is assumed to shrink the files to a third. */
export function scannedTb(p: ScanPlan) {
  let tb = SAMPLE.tb
  if (p.compressed) tb /= 3
  if (p.columnar) tb *= p.columns / SAMPLE.columns
  if (p.partitioned) tb *= p.days / SAMPLE.days
  return tb
}
export const queryCost = (p: ScanPlan) => scannedTb(p) * DOLLARS_PER_TB

export type Ask = 'average' | 'order'
/** Which cells of a table must be read, as [row, column]. Column 0 is the order ID, column 3 is the price. */
export function cellsRead(store: 'row' | 'column', ask: Ask, rows: number, cols: number): [number, number][] {
  const all = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => [r, c] as [number, number])).flat()
  if (ask === 'order') return all.filter(([r]) => r === 2)
  return store === 'row' ? all : all.filter(([, c]) => c === 3)
}
/** Separate places on disk that must be visited. */
export function placesVisited(store: 'row' | 'column', ask: Ask, rows: number, cols: number) {
  const cells = cellsRead(store, ask, rows, cols)
  return new Set(cells.map(([r, c]) => (store === 'row' ? r : c))).size
}

export type EmrNode = 'master' | 'core' | 'task'
export function emrAfterSpotLoss(spot: EmrNode[]) {
  if (spot.includes('master')) return 'ended'
  if (spot.includes('core')) return 'data'
  if (spot.includes('task')) return 'slower'
  return 'safe'
}

/** Files a daily Glue job reads on a given day, when one new file lands each day. */
export const filesRead = (day: number, bookmark: boolean) => (bookmark ? 1 : day)
export const filesReadInTotal = (day: number, bookmark: boolean) => (bookmark ? day : (day * (day + 1)) / 2)

export const LAKE_COLUMNS = ['Name', 'Country', 'Salary'] as const
export const LAKE_ROWS = [
  ['Ana', 'Spain', '52,000'],
  ['Ben', 'India', '48,000'],
  ['Cleo', 'Spain', '61,000'],
] as const
export type Reader = 'hr' | 'marketing' | 'spain'
/** What Lake Formation lets each reader see. */
export function lakeAllows(who: Reader, row: number, col: number) {
  if (who === 'marketing') return LAKE_COLUMNS[col] !== 'Salary'
  if (who === 'spain') return LAKE_ROWS[row][1] === 'Spain'
  return true
}
