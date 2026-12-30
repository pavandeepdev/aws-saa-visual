import { useState, useSyncExternalStore } from 'react'
import { Choice } from '../Choice.tsx'
import { Glyph } from './Glyph.tsx'

export interface FlowNode {
  id: string
  /** Column 0 to 3 and row 0 to 3. Halves are allowed. */
  at: [number, number]
  /** Up to about 12 characters a line. Use \n for a second line. */
  label: string
  icon: string
}
export interface FlowStep {
  text: string
  /** Lit nodes ('app') and arrows ('app>db'). */
  on: string[]
  /** Broken nodes and arrows. Drawn with a red cross. */
  off?: string[]
  tone?: 'ok' | 'bad'
}
export interface FlowMode {
  label: string
  nodes: FlowNode[]
  /** Arrows as 'from>to', with an optional short label. */
  edges: [string, string?][]
  /** Boxes such as a Region, an AZ or a VPC, given as [col, row, columns, rows]. */
  groups?: { label: string; box: [number, number, number, number] }[]
  steps: FlowStep[]
}

const lines = (n: FlowNode) => n.label.split('\n')
const NARROW = '(max-width: 600px)'

/** Follows the screen width, so turning a phone redraws the diagram. */
function useNarrow() {
  return useSyncExternalStore(
    (changed) => {
      const media = matchMedia(NARROW)
      media.addEventListener('change', changed)
      return () => media.removeEventListener('change', changed)
    },
    () => matchMedia(NARROW).matches,
  )
}

interface Layout {
  x: (n: FlowNode) => number
  y: (n: FlowNode) => number
  box: (b: [number, number, number, number]) => { x: number; y: number; w: number; h: number }
}
/** Columns run left to right. */
const flat: Layout = {
  x: (n) => n.at[0] * 150 + 75,
  y: (n) => n.at[1] * 132 + 66,
  box: ([c, r, w, h]) => ({ x: c * 150 + 5, y: r * 132 + 5, w: w * 150 - 10, h: h * 132 - 4 }),
}
/** The same diagram turned: columns run top to bottom. Fewer things side by side means larger words. */
const upright: Layout = {
  x: (n) => n.at[1] * 128 + 64,
  // 14 units lower than in the flat layout, so a group name has room for two lines.
  y: (n) => n.at[0] * 172 + 80,
  box: ([c, r, w, h]) => ({ x: r * 128 + 4, y: c * 172 + 5, w: h * 128 - 8, h: w * 172 - 4 }),
}

/** Rough width of a text. Capitals, digits, m and w are wider. */
const textWidth = (text: string, wide: number, narrow: number) => [...text].reduce((sum, ch) => sum + (/[A-Z0-9mw]/.test(ch) ? wide : narrow), 0)
const labelWidth = (label: string) => textWidth(label, 11, 8.6)
const nameWidth = (name: string) => textWidth(name, 13, 9.4)

interface Rect { left: number; top: number; right: number; bottom: number }
const overlaps = (a: Rect, b: Rect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/** The space a node takes: its tile, then one strip per line of its name. */
function nodeRects(n: FlowNode, l: Layout): Rect[] {
  const [x, y] = [l.x(n), l.y(n)]
  return [
    { left: x - 38, top: y - 40, right: x + 38, bottom: y + 24 },
    ...lines(n).map((text, i) => ({ left: x - nameWidth(text) / 2, top: y + 29 + i * 18, right: x + nameWidth(text) / 2, bottom: y + 48 + i * 18 })),
  ]
}

/** Where a line enters and leaves a rectangle, as multiples of (dx, dy). Null if it misses. */
function through(x: number, y: number, dx: number, dy: number, r: Rect): [number, number] | null {
  let [enter, leave] = [-Infinity, Infinity]
  for (const [at, step, low, high] of [[x, dx, r.left, r.right], [y, dy, r.top, r.bottom]]) {
    if (Math.abs(step) < 1e-9) {
      if (at < low || at > high) return null
      continue
    }
    const [a, b] = [(low - at) / step, (high - at) / step]
    enter = Math.max(enter, Math.min(a, b))
    leave = Math.min(leave, Math.max(a, b))
  }
  return enter < leave ? [enter, leave] : null
}

/** How far from the centre of a node an arrow must stay to clear the tile and the words below it. */
function clearance(n: FlowNode, ux: number, uy: number, l: Layout) {
  const ends = nodeRects(n, l).map((r) => through(l.x(n), l.y(n), ux, uy, r)?.[1] ?? 0)
  return Math.max(...ends) + 3
}

interface Line { x1: number; y1: number; x2: number; y2: number }
const crosses = (a: Line, r: Rect) => {
  const span = through(a.x1, a.y1, a.x2 - a.x1, a.y2 - a.y1, r)
  return span !== null && span[0] < 1 && span[1] > 0
}

/** Draw an arrow from centre to centre. If that hides it behind a tile or a name, go from side to side or from bottom to top. */
function arrow(from: FlowNode, to: FlowNode, l: Layout, nodes: FlowNode[]) {
  const [ax, ay, bx, by] = [l.x(from), l.y(from), l.x(to), l.y(to)]
  const [dx, dy] = [bx - ax, by - ay]
  const len = Math.hypot(dx, dy) || 1
  let [start, end] = [clearance(from, dx / len, dy / len, l), clearance(to, -dx / len, -dy / len, l)]
  // Keep at least a short arrow between close neighbours.
  const missing = Math.max(0, 18 - (len - start - end)) / 2
  start -= missing
  end -= missing
  const ways: Line[] = [{ x1: ax + (dx / len) * start, y1: ay + (dy / len) * start, x2: bx - (dx / len) * end, y2: by - (dy / len) * end }]
  if (Math.abs(dx) > 100) ways.push({ x1: ax + 41 * Math.sign(dx), y1: ay - 8, x2: bx - 41 * Math.sign(dx), y2: by - 8 })
  const below = (n: FlowNode) => l.y(n) + 33 + 18 * lines(n).length
  if (dy > 110) ways.push({ x1: ax, y1: below(from), x2: bx, y2: by - 43 })
  if (dy < -110) ways.push({ x1: ax, y1: ay - 43, x2: bx, y2: below(to) })
  const solid = nodes.flatMap((n) => nodeRects(n, l)).map((r) => ({ left: r.left + 3, top: r.top + 3, right: r.right - 3, bottom: r.bottom - 3 }))
  const cost = (w: Line) => solid.filter((r) => crosses(w, r)).length
  const best = ways.reduce((p, q) => (cost(q) < cost(p) ? q : p))
  const { x1, y1, x2, y2 } = best
  const size = Math.hypot(x2 - x1, y2 - y1) || 1
  // The word stands above a level arrow, and beside any other.
  return { ...best, ux: (x2 - x1) / size, uy: (y2 - y1) / size, mx: (x1 + x2) / 2, my: (y1 + y2) / 2, level: Math.abs(y2 - y1) < 30 }
}

/** Break a text into rows no wider than given. */
function wrap(text: string, room: number, measure: (t: string) => number) {
  const rows = ['']
  for (const word of text.split(' ')) {
    const next = `${rows[rows.length - 1]} ${word}`.trim()
    if (!rows[rows.length - 1] || measure(next) <= room) rows[rows.length - 1] = next
    else rows.push(word)
  }
  return rows
}

interface Placed { x: number; y: number; anchor: 'start' | 'middle' | 'end'; rows: string[]; rect: Rect }

const allArrows = (mode: FlowMode, l: Layout) =>
  mode.edges.map(([id]) => {
    const [from, to] = id.split('>').map((k) => {
      const n = mode.nodes.find((x) => x.id === k)
      if (!n) throw new Error(`Flow has no node "${k}"`)
      return n
    })
    return { id, ...arrow(from, to, l, mode.nodes) }
  })

/** Group boxes. When turned, a box ends below its last node, so a phone shows no long empty space. */
function groupBoxes(mode: FlowMode, l: Layout) {
  const boxes = (mode.groups ?? []).map((g) => ({ label: g.label, ...l.box(g.box) }))
  if (l !== upright) return boxes
  const inside = (o: { x: number; y: number; w: number; h: number }, x: number, y: number) => x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h
  return boxes.map((b) => {
    const nodes = mode.nodes.filter((n) => inside(b, l.x(n), l.y(n)))
    if (!nodes.length) return b
    const nested = boxes.filter((o) => o !== b && inside(b, o.x + 1, o.y + 1) && o.h < b.h).length
    const end = Math.max(...nodes.map((n) => l.y(n) + 40 + 18 * lines(n).length)) + (nested ? 8 : 0)
    return { ...b, h: Math.min(b.h, end - b.y) }
  })
}

/** Fit a group name into its box: one line if it can, else two smaller ones where there is room. */
function groupName(label: string, width: number, twoLines: boolean) {
  const fit = (size: number) => Math.floor((width - 16) / (size * 0.54))
  if (label.length <= fit(17) || !twoLines) return { size: Math.min(17, Math.max(12, (width - 16) / (label.length * 0.54))), rows: [label] }
  for (const size of [15, 14, 13]) {
    const rows = wrap(label, width - 16, (t) => t.length * size * 0.54)
    if (rows.length <= 2 && rows.every((r) => r.length <= fit(size))) return { size, rows }
  }
  return { size: 12, rows: wrap(label, width - 16, (t) => t.length * 6.5) }
}

/** Group boxes with their names. A name moves to the right corner when an arrow would cross it on the left. */
function namedGroups(mode: FlowMode, l: Layout) {
  const arrows = allArrows(mode, l)
  return groupBoxes(mode, l).map((b) => {
    const { size, rows } = groupName(b.label, b.w, l === upright)
    const wide = Math.max(...rows.map((r) => r.length)) * size * 0.54
    const [left, right] = [b.x + 10, b.x + b.w - 10 - wide].map((x) => ({ left: x, top: b.y + 4, right: x + wide, bottom: b.y + 8 + rows.length * 15 }))
    const hits = (r: Rect) => arrows.filter((a) => crosses(a, r)).length
    const atRight = hits(right) < hits(left)
    return { ...b, size, rows, atRight, nameRect: atRight ? right : left }
  })
}

/** Put the word of each arrow where it covers no tile, no other word or name and, if possible, no other arrow. */
function placeLabels(mode: FlowMode, l: Layout): Record<string, Placed> {
  const taken = [...mode.nodes.flatMap((n) => nodeRects(n, l)), ...namedGroups(mode, l).map((g) => g.nameRect)]
  const arrows = allArrows(mode, l)
  const out: Record<string, Placed> = {}
  for (const [id, label] of mode.edges) {
    if (!label) continue
    const { x1, y1, x2, y2, mx, my, level } = arrows.find((a) => a.id === id)!
    const options: Placed[] = []
    if (level) {
      const rows = wrap(label, Math.abs(x2 - x1) + 14, labelWidth)
      const half = Math.max(...rows.map(labelWidth)) / 2
      const tall = 15 * (rows.length - 1)
      const spare = Math.max(0, Math.abs(x2 - x1) / 2 - half)
      for (const x of [mx, mx - spare, mx + spare]) {
        options.push({ x, y: my - 12 - tall, anchor: 'middle', rows, rect: { left: x - half, top: my - 25 - tall, right: x + half, bottom: my - 8 } })
        options.push({ x, y: my + 22, anchor: 'middle', rows, rect: { left: x - half, top: my + 9, right: x + half, bottom: my + 26 + tall } })
      }
    } else {
      const w = labelWidth(label)
      // An arrow that gets a red cross in some step needs more room beside it.
      const gap = mode.steps.some((s) => s.off?.includes(id)) ? 17 : 8
      for (const at of [0.5, 0.35, 0.65, 0.22, 0.78]) {
        const [x, y] = [x1 + (x2 - x1) * at, y1 + (y2 - y1) * at]
        options.push({ x: x + gap, y: y + 6, anchor: 'start', rows: [label], rect: { left: x + 6, top: y - 8, right: x + gap + w, bottom: y + 10 } })
        options.push({ x: x - gap, y: y + 6, anchor: 'end', rows: [label], rect: { left: x - gap - w, top: y - 8, right: x - 6, bottom: y + 10 } })
      }
    }
    // Covering a tile or a word is worse than being crossed by an arrow. The first of the best places wins.
    const cost = (o: Placed) => taken.filter((t) => overlaps(t, o.rect)).length * 10 + arrows.filter((a) => a.id !== id && crosses(a, o.rect)).length
    const best = options.reduce((a, b) => (cost(b) < cost(a) ? b : a))
    taken.push(best.rect)
    out[id] = best
  }
  return out
}

/** The part of the drawing that is used. */
function bounds(mode: FlowMode, l: Layout) {
  const rects = [
    ...mode.nodes.flatMap((n) => nodeRects(n, l)),
    ...groupBoxes(mode, l).map((b) => ({ left: b.x, top: b.y, right: b.x + b.w, bottom: b.y + b.h })),
    ...Object.values(placeLabels(mode, l)).map((p) => p.rect),
  ]
  const left = Math.min(...rects.map((r) => r.left)) - 4
  const top = Math.min(...rects.map((r) => r.top)) - 4
  return { left, top, width: Math.max(...rects.map((r) => r.right)) + 4 - left, height: Math.max(...rects.map((r) => r.bottom)) + 4 - top }
}

/** A diagram the learner walks through step by step. Several modes let them compare designs. */
export function Flow({ try: hint, choose = 'Design', modes }: { try: string; choose?: string; modes: FlowMode[] }) {
  const [m, setM] = useState(0)
  const [s, setS] = useState(0)
  const mode = modes[m]
  const step = mode.steps[s]
  const last = s === mode.steps.length - 1
  const narrow = useNarrow()
  // On a phone, use whichever way round is narrower.
  const layout = narrow && bounds(mode, upright).width < bounds(mode, flat).width ? upright : flat
  const { x: cx, y: cy } = layout
  const used = bounds(mode, layout)
  const words = placeLabels(mode, layout)
  // On wide screens every diagram keeps the same scale, so only the height follows the content.
  const view = narrow ? used : { ...used, left: Math.min(0, used.left), width: Math.max(600, used.left + used.width) - Math.min(0, used.left) }
  const groups = namedGroups(mode, layout)
  const state = (id: string) => (step.off?.includes(id) ? ' off' : step.on.includes(id) ? ' on' : '')
  return (
    <>
      <p className="try">{hint}</p>
      {modes.length > 1 && (
        <Choice label={choose} value={String(m)} onChange={(v) => { setM(Number(v)); setS(0) }} options={modes.map((x, i) => ({ value: String(i), label: x.label }))} />
      )}
      <svg className="flow" viewBox={`${view.left} ${view.top} ${view.width} ${view.height}`} style={{ maxWidth: narrow ? view.width * 1.1 : undefined }} role="img" aria-label={`${mode.label}. ${step.text}`}>
        {groups.map((b) => <rect key={`${b.label}${b.x}${b.y}`} className="flow-group" x={b.x} y={b.y} width={b.w} height={b.h} rx="8" />)}
        {allArrows(mode, layout).map(({ id, x1, y1, x2, y2, ux, uy, mx, my }) => (
          <g key={id} className={`flow-edge${state(id)}`}>
            <path d={`M${x1} ${y1}L${x2} ${y2}M${x2 - ux * 12 - uy * 7} ${y2 - uy * 12 + ux * 7}L${x2} ${y2}L${x2 - ux * 12 + uy * 7} ${y2 - uy * 12 - ux * 7}`} />
            {step.off?.includes(id) && <path className="cross" d={`M${mx - 9} ${my - 9}l18 18m0-18l-18 18`} />}
          </g>
        ))}
        {/* All words come after all lines, so no arrow is ever drawn over a word. */}
        {groups.map((b) => b.rows.map((r, i) => <text key={`${b.label}${b.x}${b.y}${i}`} className="flow-group-label" x={b.atRight ? b.x + b.w - 10 : b.x + 10} y={b.y + 18 + i * 15} textAnchor={b.atRight ? 'end' : 'start'} style={{ fontSize: b.size }}>{r}</text>))}
        {Object.entries(words).map(([id, word]) => <g key={id} className="flow-word">{word.rows.map((r, i) => <text key={i} x={word.x} y={word.y + i * 15} textAnchor={word.anchor}>{r}</text>)}</g>)}
        {mode.nodes.map((n) => {
          return (
            <g key={n.id} className={`flow-node${state(n.id)}`}>
              <rect x={cx(n) - 36} y={cy(n) - 38} width="72" height="60" rx="8" />
              <Glyph name={n.icon} x={cx(n) - 22} y={cy(n) - 30} size={44} />
              {step.off?.includes(n.id) && <path className="cross" d={`M${cx(n) - 30} ${cy(n) - 32}l60 48m0-48l-60 48`} />}
              {lines(n).map((l, i) => <text key={l} x={cx(n)} y={cy(n) + 43 + i * 18}>{l}</text>)}
            </g>
          )
        })}
      </svg>
      <p className={`result ${step.tone ?? ''}`} aria-live="polite"><b>Step {s + 1} of {mode.steps.length}. </b>{step.text}</p>
      <div className="row-buttons">
        <button type="button" disabled={s === 0} onClick={() => setS(s - 1)}>Back</button>
        {!last && <button type="button" className="primary" onClick={() => setS(s + 1)}>Next step</button>}
        {last && modes.length > 1 && <button type="button" className="primary" onClick={() => { setM((m + 1) % modes.length); setS(0) }}>Now see: {modes[(m + 1) % modes.length].label}</button>}
        {last && modes.length === 1 && <button type="button" onClick={() => setS(0)}>Start again</button>}
      </div>
    </>
  )
}
