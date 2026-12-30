import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { devices, sayDays, transferDays, useTruck } from '../logic.ts'

const SIZES = [0.1, 1, 5, 10, 20, 50, 100, 200, 500, 1000, 5000]
const sizeText = (tb: number) => (tb < 1 ? `${tb * 1000} GB` : tb < 1000 ? `${tb} TB` : `${tb / 1000} PB`)
const LINES = [{ value: '100', label: '100 Mbps' }, { value: '1000', label: '1 Gbps' }, { value: '10000', label: '10 Gbps' }] as const

/** Data size against bandwidth. The calendar shows how long the line is busy. */
export function Race() {
  const [size, setSize] = useState(6)
  const [line, setLine] = useState<'100' | '1000' | '10000'>('100')
  const [share, setShare] = useState(80)
  const tb = SIZES[size]
  const days = transferDays(tb, Number(line), share / 100)
  const truck = useTruck(days)
  const boxes = devices(tb)
  // Few devices are drawn large, many are drawn small, so that the truck always looks loaded.
  const [per, s] = boxes <= 2 ? [2, 84] : boxes <= 8 ? [4, 42] : [7, 24]
  return (
    <>
      <p className="try">Change the amount of data and the line. When does the truck win?</p>
      <label className="slider"><span>Data to move: {sizeText(tb)}</span><input type="range" min="0" max={SIZES.length - 1} value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>
      <Choice label="Speed of the line" value={line} onChange={setLine} options={[...LINES]} />
      <label className="slider"><span>Part of the line you may use: {share}%</span><input type="range" min="10" max="100" step="10" value={share} onChange={(e) => setShare(Number(e.target.value))} /></label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div>
          <p><strong>Days the line is busy</strong></p>
          <svg viewBox="0 0 294 178" style={{ width: '100%', maxWidth: 340 }} role="img" aria-label={`The line is busy for ${sayDays(days)}`}>
            {Array.from({ length: 28 }, (_, i) => {
              const [x, y] = [2 + (i % 7) * 42, 2 + Math.floor(i / 7) * 42]
              const part = Math.min(1, Math.max(0, days - i))
              return (
                <g key={i}>
                  <rect className="s-paper" x={x} y={y} width="37" height="37" rx="4" />
                  <rect className={i < 7 ? 's-shirt' : 's-red'} x={x} y={y + 37 - 37 * Math.max(part, i === 0 ? 0.06 : 0)} width="37" height={37 * Math.max(part, i === 0 ? 0.06 : 0)} rx="3" />
                  <rect className="s-edge" x={x} y={y} width="37" height="37" rx="4" style={{ fill: 'none' }} />
                </g>
              )
            })}
          </svg>
          <p>{days > 28 ? <>Four full weeks, and it goes on: <strong>{sayDays(days)}</strong> in total.</> : <><strong>{sayDays(days)}</strong> in total.</>}</p>
        </div>
        <div>
          <p><strong>By truck</strong></p>
          <svg viewBox="0 0 294 178" style={{ width: '100%', maxWidth: 340 }} role="img" aria-label={`${boxes} Snowball devices`}>
            <rect className="s-road" y="136" width="294" height="40" />
            <g transform="translate(8 8)">
              <rect className="s-ink" width="190" height="116" rx="4" /><rect className="s-room" x="8" y="8" width="174" height="98" />
              {Array.from({ length: boxes }, (_, i) => <Glyph key={i} name="disk" x={12 + (i % per) * s} y={106 - s - Math.floor(i / per) * s} size={s} />)}
              <path className="s-orange" d="M194 40h46l34 40v44h-80z" /><path className="s-glass" d="M204 50h32l24 30h-56z" />
              <circle className="s-ink" cx="46" cy="130" r="20" /><circle className="s-paper" cx="46" cy="130" r="8" /><circle className="s-ink" cx="226" cy="130" r="20" /><circle className="s-paper" cx="226" cy="130" r="8" />
            </g>
          </svg>
          <p><strong>{boxes} {boxes === 1 ? 'device' : 'devices'}</strong> of 210 TB. About a week with delivery and import.</p>
        </div>
      </div>
      <p className="result" aria-live="polite">
        <b>{truck ? 'More than a week: Snowball. ' : 'A week or less: use the network. '}</b>
        {truck ? 'Every red day is past the one-week rule of the exam.' : 'DataSync can do it, once or on a schedule.'}
      </p>
      <p className="note">The line is calculated: terabytes times 8, divided by speed and usable part. The week for the truck is a rule of thumb. Several devices are filled at the same time.</p>
    </>
  )
}
