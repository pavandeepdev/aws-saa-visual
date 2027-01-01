import type { ComponentType, ReactNode } from 'react'
import type { Concept, SceneProps } from '../types.ts'

export const W = 600
export const H = 560

/** Wrap the art of one stop, so it can be dimmed when another stop is in focus. */
export type Part = (stop: number, art: ReactNode) => ReactNode

export interface Half {
  /** Describes the drawing for people who cannot see it. */
  label: string
  /** Centre of each numbered dot, in drawing units (600 x 560). */
  spots: Record<number, [number, number]>
  draw: (part: Part) => ReactNode
}

/** Build a module's picture from two halves. They sit side by side, or stack on a phone. */
export function makeScene(concepts: Concept[], halves: [Half, Half]): ComponentType<SceneProps> {
  return function Scene({ focus, hideWords, onStop, done }) {
    const part: Part = (stop, art) => <g key={stop} data-stop={stop} className={focus && focus !== stop ? 'dim' : undefined}>{art}</g>
    const visible = halves.filter((h) => !focus || focus in h.spots)
    return (
      <div className={`scene${hideWords ? ' no-words' : ''}${visible.length === 1 ? ' one' : ''}`}>
        {visible.map((half) => (
          <div className="scene-half" key={half.label}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={half.label}>{half.draw(part)}</svg>
            {concepts.filter((c) => c.stop in half.spots && (!focus || c.stop === focus)).map((c) => {
              const [x, y] = half.spots[c.stop]
              const style = { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }
              const finished = done?.includes(c.stop)
              return onStop
                ? <button key={c.id} type="button" className={finished ? 'spot done' : 'spot'} style={style} onClick={() => onStop(c.stop)} aria-label={`${c.stop}. ${c.name}${finished ? ', done' : ''}`}><span>{c.stop}</span></button>
                : <span key={c.id} className="spot" style={style}><span>{c.stop}</span></span>
            })}
          </div>
        ))}
      </div>
    )
  }
}

/** Ground (y 436 to 500) and road (y 500 to 560). Every half needs it, so the edges line up on wide screens. */
export function Ground() {
  return (
    <>
      <rect className="s-ground" y="436" width={W} height="64" />
      <rect className="s-road" y="500" width={W} height="60" />
      <path className="s-dash" d="M0 531h600" />
    </>
  )
}

/** Pale skyline behind everything. */
export function Skyline() {
  return <path className="s-far" d="M0 440V330h40v-34h46v60h34v-90h52v64h40V240h50v86h44v-46h60v52h36v-76h58v70h40v-40h50v50h50v110z" />
}

/** A word in the picture. Hidden in Recall. on: what colour it sits on. */
export function Word({ x, y, children, on = 'page', small, left }: { x: number; y: number; children: ReactNode; on?: 'page' | 'light' | 'dark' | 'orange'; small?: boolean; left?: boolean }) {
  const tone = { page: '', light: ' s-on-paper', dark: ' s-on-ink', orange: ' s-on-orange' }[on]
  return <text className={`s-text word${tone}${small ? ' s-small' : ''}${left ? ' s-left' : ''}`} x={x} y={y}>{children}</text>
}

/** A person about 60 units tall. x is the centre, y is near the top of the head. */
export function Person({ x, y, className = 's-shirt' }: { x: number; y: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className={className} d="M-20 46c0-22 8-30 20-30s20 8 20 30z" />
      <circle className="s-skin" cx="0" cy="2" r="12" />
      <path className="s-ink" d="M-12 1c0-9 5-14 12-14s12 5 12 14c-6-1-9-4-11-7-3 4-7 6-13 7z" />
    </g>
  )
}

/** A room inside a cut-open building. */
export function Room({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <><rect className="s-room" x={x} y={y} width={w} height={h} /><rect className="s-floor" x={x} y={y + h - 12} width={w} height="12" /></>
}
