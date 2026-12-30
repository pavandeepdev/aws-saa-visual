import { useState } from 'react'
import { Glyph } from '../../../engine/kit/index.ts'
import { tier } from '../logic.ts'

const SHELVES = [
  { name: 'Frequent Access', short: 'Frequent', from: 'Start' },
  { name: 'Infrequent Access', short: 'Infrequent', from: '30 days' },
  { name: 'Archive Instant Access', short: 'Archive Instant', from: '90 days' },
  { name: 'Archive Access', short: 'Archive', from: '90 days, optional' },
  { name: 'Deep Archive Access', short: 'Deep Archive', from: '180 days, optional' },
]

/** Days without a read decide the shelf. */
export function Robot() {
  const [idle, setIdle] = useState(0)
  const [archive, setArchive] = useState(false)
  const [deep, setDeep] = useState(false)
  const now = tier(idle, archive, deep)
  const at = SHELVES.findIndex((s) => s.name === now)
  const slow = at >= 3
  return (
    <>
      <p className="try">Let days pass without anyone reading the file. Then read it.</p>
      <label className="slider"><span>Days since the last read: {idle}</span><input type="range" min="0" max="250" step="5" value={idle} onChange={(e) => setIdle(Number(e.target.value))} /></label>
      <svg className="role-art" viewBox="0 0 600 300" role="img" aria-label={`The object is in ${now}`}>
        {SHELVES.map((s, i) => {
          const off = (i === 3 && !archive) || (i === 4 && !deep)
          return (
            <g key={s.name} opacity={off ? 0.35 : 1}>
              <rect className={i < 3 ? 's-wood' : 's-steel'} x="150" y={50 + i * 56} width="430" height="8" />
              <text className="s-text s-left" x="230" y={38 + i * 56}>{s.short}</text>
              <text className="s-text s-small" x="500" y={38 + i * 56} style={{ fontWeight: 400 }}>{s.from}</text>
            </g>
          )
        })}
        <g transform={`translate(0 ${at * 56})`}>
          <Glyph name="box" x={164} y={6} size={44} />
          <Glyph name="robot" x={62} y={0} size={64} />
          <path className="s-steel" d="M120 28h42v8h-42z" />
        </g>
      </svg>
      <div>
        <label className="check"><input type="checkbox" checked={archive} onChange={(e) => setArchive(e.target.checked)} /> Switch on the Archive Access tier</label>
        <label className="check"><input type="checkbox" checked={deep} onChange={(e) => setDeep(e.target.checked)} /> Switch on the Deep Archive Access tier</label>
      </div>
      <p className={`result ${slow ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{now}. </b>
        {slow ? 'Very cheap, but you must restore the file before you can read it. That takes hours.' : idle === 0 ? 'Just read, so it stays in front.' : at === 0 ? 'Not idle for 30 days yet.' : 'Cheaper to keep, and it still opens in milliseconds. No retrieval fee.'}
      </p>
      <div className="row-buttons"><button type="button" onClick={() => setIdle(0)}>Read the file</button></div>
    </>
  )
}
