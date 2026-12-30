import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { visible, type Copy } from '../logic.ts'

const START = { stack: [{ id: '1' }] as Copy[], n: 1, say: 'One copy of plan.pdf is in the bucket.' }
const FIRST = 'The shelf was empty. This is now the only copy.'

/** One file with and without versioning. The newest copy stands in front. */
export function Versions() {
  const [on, setOn] = useState<'on' | 'off'>('off')
  const [{ stack, n, say }, set] = useState(START)
  const front = visible(stack)
  const newest = stack.at(-1)
  const upload = () => on === 'on'
    ? set({ stack: [...stack, { id: String(n + 1) }], n: n + 1, say: newest ? 'The new copy goes in front. The earlier copies stay behind it.' : FIRST })
    : set({ stack: [{ id: String(n + 1) }], n: n + 1, say: newest ? 'The new file replaced the old one. The old content is gone for good.' : FIRST })
  const remove = () => on === 'on'
    ? set({ stack: [...stack, { id: `m${n + 1}`, marker: true }], n: n + 1, say: 'S3 hung a delete marker in front. Every copy is still there.' })
    : set({ stack: [], n, say: 'The file is gone for good. Nothing can bring it back.' })
  const strip = () => set({ stack: stack.slice(0, -1), n, say: newest?.marker ? 'You removed the marker. The file is back.' : `You deleted this version by its ID. That copy is gone for good. ${stack.length > 1 ? 'What stood behind it is now current.' : 'No other copy is left.'}` })
  const shown = stack.slice(-5)
  return (
    <>
      <p className="try">Upload a new copy, then delete the file. Try it without versioning first.</p>
      <Choice label="Versioning" value={on} onChange={(v) => { setOn(v); set(START) }} options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }]} />
      <svg className="role-art" viewBox="0 0 600 220" role="img" aria-label={say}>
        <rect className="s-wood" x="20" y="196" width="560" height="14" />
        {shown.length === 0 && <text className="s-text" x="300" y="120">Empty shelf</text>}
        {shown.map((c, i) => {
          const x = 210 + (i - (shown.length - 1)) * 44 + (shown.length - 1) * 20
          const y = 40 + i * 6 - (shown.length - 1) * 6 + 20
          return (
            <g key={c.id} transform={`translate(${x} ${y})`}>
              <rect className={c.marker ? 's-red' : 's-paper s-edge'} width="120" height={196 - y} rx="4" />
              {c.marker
                ? <><path className="s-mark s-light" d="M42 24l36 36m0-36l-36 36" /><text className="s-text s-on-ink" x="60" y="92">Deleted</text></>
                : <><path className="s-line" d="M16 58h88M16 76h88M16 94h60" /><text className="s-text s-on-paper s-left" x="12" y="30">v{c.id}</text></>}
            </g>
          )
        })}
      </svg>
      <div className="row-buttons">
        <button type="button" onClick={upload}>Upload a new copy</button>
        <button type="button" onClick={remove} disabled={!front}>Delete the file</button>
        {on === 'on' && <button type="button" onClick={strip} disabled={!stack.length}>{newest?.marker ? 'Remove the delete marker' : 'Delete the newest version by ID'}</button>}
        <button type="button" onClick={() => set(START)}>Start again</button>
      </div>
      <p className={`result ${front ? 'ok' : 'bad'}`} aria-live="polite"><b>{front ? `A reader gets version ${front.id}. ` : 'A reader gets "404 not found". '}</b>{say}</p>
      <p className="note">You pay for {stack.filter((c) => !c.marker).length} full {stack.filter((c) => !c.marker).length === 1 ? 'copy' : 'copies'}.</p>
    </>
  )
}
