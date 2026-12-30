/* Drawings shared by the picture and the visuals. y is the ground line for things that stand. */
import type { ReactNode } from 'react'
interface At { x: number; y: number; size?: number }
const place = (x: number, y: number, size = 1) => `translate(${x} ${y}) scale(${size})`

/** 110 x 50, seen from the side. boot: lid open, with boxes. */
export function Car({ x, y, size, tone = 's-shirt', boot }: At & { tone?: string; boot?: boolean }) {
  return (
    <g transform={place(x, y, size)}>
      {boot && (
        <g>
          <path className="s-wood" d="M-22-50h20v16h-20zM-1-46h17v14H-1z" />
          <path className="s-orange" d="M-14-64h18v14h-18z" />
          <path className={tone} d="M30-46L2-78l-7 5 27 34z" />
        </g>
      )}
      <path className={tone} d={boot ? 'M-26-9v-24h52l8-13h42l17 18 17 5v14z' : 'M0-9v-18l18-4 16-19h42l17 18 17 5v18z'} />
      <path className="s-glass" d="M36-32v-13h17v13zM58-45h15l12 13H58z" />
      {[boot ? 6 : 26, 86].map((cx) => <g key={cx}><circle className="s-ink" cx={cx} cy="-9" r="9" /><circle className="s-paper" cx={cx} cy="-9" r="3.6" /></g>)}
    </g>
  )
}

/** 72 x 66, seen from the front. plate: the number plate, or nothing. */
export function FrontCar({ x, y, size, tone = 's-shirt', plate, asleep }: At & { tone?: string; plate?: boolean; asleep?: boolean }) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-ink" d="M4-14h14V0H4zM54-14h14V0H54z" />
      <path className={tone} d="M0-10v-22l10-6 8-24q18-6 36 0l8 24 10 6v22z" />
      <path className="s-glass" d="M16-38l6-19q14-4 28 0l6 19z" />
      {asleep
        ? <path className="s-mark s-fine" d="M4-30q6 8 13 0M55-30q6 8 13 0" />
        : <><circle className="s-paper" cx="10" cy="-27" r="6" /><circle className="s-paper" cx="62" cy="-27" r="6" /></>}
      <rect className={plate ? 's-orange' : 's-ink'} x="20" y="-24" width="32" height="12" rx="2" />
    </g>
  )
}

/** Small car from above, 20 x 34. */
export function TopCar({ x, y, className = 's-shirt' }: { x: number; y: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className={className} width="20" height="34" rx="6" />
      <path className="s-glass" d="M3 9h14l-2 6H5zM4 25h12l1 5H3z" />
    </g>
  )
}

/** Locker door, w x h. open: door swung open and a box inside. */
export function Locker({ x, y, w = 40, h = 50, className = 's-steel', children }: { x: number; y: number; w?: number; h?: number; className?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className={className} width={w} height={h} rx="2" />
      <path className="s-shade" d={`M8 7h${w - 16}v3H8zM8 13h${w - 16}v3H8z`} />
      <circle className="s-ink" cx={w - 8} cy={h / 2 + 4} r="3" />
      {children}
    </g>
  )
}

/** Closed padlock, 32 x 40. */
export function Padlock({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-ink" d="M4 18v-6C4-4 28-4 28 12v6h-6v-6c0-9-12-9-12 0v6z" />
      <rect className="s-orange" y="16" width="32" height="25" rx="4" />
      <path className="s-ink" d="M13 23h6v11h-6z" />
    </g>
  )
}
