import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { passWorks } from '../logic.ts'

const SAY = {
  open: ['The file opens.', 'No login, no AWS account. The signature in the link is enough.'],
  expired: ['403. The pass has expired.', 'Ask for a new link. Nobody has to clean anything up.'],
  signer: ['403. The signer lost the right.', 'The link lends the rights of its maker. When the maker may not read the file any more, neither may the link.'],
  'other-key': ['403. Wrong door.', 'The signature covers one key. Changing the file name in the link breaks it.'],
} as const

/** One link, one door, one clock. */
export function Pass() {
  const [minutes, setMinutes] = useState(10)
  const [lasts, setLasts] = useState<'30' | '60'>('30')
  const [signerAllowed, setSigner] = useState(true)
  const [file, setFile] = useState<'film.mp4' | 'other.mp4'>('film.mp4')
  const state = passWorks({ minutes, lasts: Number(lasts), signerAllowed, sameKey: file === 'film.mp4' })
  const left = Math.max(0, Number(lasts) - minutes)
  const angle = (left / 60) * 2 * Math.PI
  const [x, y] = [70 + 44 * Math.sin(angle), 90 - 44 * Math.cos(angle)]
  const open = state === 'open'
  return (
    <>
      <p className="try">A customer holds a pre-signed link for film.mp4. Try to break it.</p>
      <Choice label="The link lasts" value={lasts} onChange={setLasts} options={[{ value: '30', label: '30 minutes' }, { value: '60', label: '60 minutes' }]} />
      <Choice label="The customer opens" value={file} onChange={setFile} options={[{ value: 'film.mp4', label: 'film.mp4' }, { value: 'other.mp4', label: 'other.mp4 (edited link)' }]} />
      <label className="slider"><span>Minutes since the link was made: {minutes}</span><input type="range" min="0" max="75" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} /></label>
      <label className="check"><input type="checkbox" checked={!signerAllowed} onChange={(e) => setSigner(!e.target.checked)} /> The person who made the link has lost access to the bucket</label>
      <svg className="role-art" viewBox="0 0 600 180" role="img" aria-label={SAY[state][0]}>
        <path className="s-cord" d="M110 8l52 24 52-24" />
        <rect className="s-orange" x="10" y="26" width="300" height="140" rx="10" />
        <rect className="s-paper" x="18" y="34" width="284" height="124" rx="6" />
        <circle className="s-glass" cx="70" cy="90" r="46" />
        {left > 0 && (left >= 60 ? <circle className="s-orange" cx="70" cy="90" r="44" /> : <path className="s-orange" d={`M70 90V46A44 44 0 ${left > 30 ? 1 : 0} 1 ${x} ${y}z`} />)}
        <circle className="s-mark" cx="70" cy="90" r="46" />
        <text className="s-text s-on-paper" x="212" y="70">film.mp4</text>
        <text className="s-text s-small s-on-paper" x="212" y="98" style={{ fontWeight: 400 }}>download only</text>
        <text className="s-text s-on-paper" x="212" y="132">{left} min left</text>
        <path className={`s-arrow${open ? ' on' : ''}`} d="M326 96h82m-14-10l14 10-14 10" />
        <Glyph name="door" x={430} y={24} size={140} />
        {open ? <path className="s-tick" d="M478 92l18 18 34-40" style={{ strokeWidth: 10 }} /> : <path d="M478 68l48 48m0-48l-48 48" stroke="#b81f14" strokeWidth="10" />}
      </svg>
      <p className={`result ${open ? 'ok' : 'bad'}`} aria-live="polite"><b>{SAY[state][0]} </b>{SAY[state][1]}</p>
    </>
  )
}
