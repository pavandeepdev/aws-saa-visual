import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { afterCrash } from '../logic.ts'

const SAY = {
  kept: ['The data is still there. ', 'A second copy in the same zone took over. AWS replaces the failed server within minutes. You pay more for this.'],
  reload: ['The files are gone, but not lost for good. ', 'The input is still in S3 and can be loaded again. Results that were not exported yet must be calculated again.'],
  lost: ['The files are lost. ', 'Scratch keeps one copy only. Use it for data that you can get again.'],
} as const

/** The racing car in two forms. Break one server and look. */
export function Scratch() {
  const [kind, setKind] = useState<'scratch' | 'persistent'>('scratch')
  const [linked, setLinked] = useState(true)
  const [broken, setBroken] = useState(false)
  const end = afterCrash(kind, linked)
  const safe = kind === 'persistent'
  return (
    <>
      <p className="try">FSx for Lustre in two forms. Break a file server and see what is left.</p>
      <Choice label="Deployment type" value={kind} onChange={(v) => { setKind(v); setBroken(false) }} options={[{ value: 'scratch', label: 'Scratch' }, { value: 'persistent', label: 'Persistent' }]} />
      <label className="check"><input type="checkbox" checked={linked} onChange={(e) => setLinked(e.target.checked)} /> The file system is linked to an S3 bucket</label>
      <svg className="role-art" viewBox="0 0 600 230" role="img" aria-label={broken ? SAY[end][0] : 'The file system works'}>
        <rect className="s-paper s-edge" x="10" y="10" width="400" height="210" rx="8" />
        <text className="s-text s-on-paper s-left" style={{ fontSize: 20 }} x="24" y="36">One Availability Zone</text>
        <Glyph name="server" x={40} y={54} size={104} />
        {broken ? <path d="M44 58l96 96m0-96l-96 96" stroke="#b81f14" strokeWidth="9" /> : <Glyph name="file" x={128} y={104} size={52} />}
        <text className="s-text s-on-paper" style={{ fontSize: 20 }} x="92" y="184">File server</text>
        {safe && <><path className={`s-arrow${broken ? ' on' : ''}`} d="M190 106h52m-14-10l14 10-14 10" /><Glyph name="server" x={252} y={54} size={104} /><Glyph name="file" x={340} y={104} size={52} /><text className="s-text s-on-paper" style={{ fontSize: 20 }} x="304" y="184">Second copy</text></>}
        {!safe && <text className="s-text s-on-paper" style={{ fontSize: 20 }} x="304" y="112">No second copy</text>}
        {linked && <><path className={`s-arrow${broken && !safe ? ' on' : ''}`} d="M480 106h-60m14-10l-14 10 14 10" /><Glyph name="bucket" x={490} y={60} size={92} /><text className="s-text" style={{ fontSize: 20 }} x="536" y="184">S3 bucket</text></>}
      </svg>
      <div className="row-buttons"><button type="button" className={broken ? '' : 'primary'} onClick={() => setBroken(!broken)}>{broken ? 'Repair everything' : 'The file server fails'}</button></div>
      <p className={`result ${broken ? (end === 'kept' ? 'ok' : 'bad') : ''}`} aria-live="polite">
        {broken ? <><b>{SAY[end][0]}</b>{SAY[end][1]}</> : safe ? <><b>Persistent: </b>for work that runs for weeks or months, and for sensitive data.</> : <><b>Scratch: </b>for short jobs. Up to six times the base speed for a while, and you do not pay for a second copy.</>}
      </p>
    </>
  )
}
