import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'

/** Two purses, one switch. */
export function Requester() {
  const [on, setOn] = useState<'off' | 'on'>('off')
  const [who, setWho] = useState<'aws' | 'anon'>('aws')
  const [tb, setTb] = useState(5)
  const storage = 230
  const refused = on === 'on' && who === 'anon'
  const transfer = refused ? 0 : tb * 90
  const owner = storage + (on === 'off' ? transfer : 0)
  const box = (label: string, icon: string, lines: string[], total: number) => (
    <div className="result" style={{ display: 'grid', gap: 4, justifyItems: 'center', textAlign: 'center' }}>
      <svg width="56" height="56" viewBox="0 0 48 48" aria-hidden="true"><Glyph name={icon} /></svg>
      <b>{label}</b>{lines.map((l) => <span key={l}>{l}</span>)}
      <strong style={{ fontSize: 26 }}>${total}</strong>
    </div>
  )
  return (
    <>
      <p className="try">Someone downloads from your 10 TB dataset. Who gets the bill?</p>
      <Choice label="Requester Pays" value={on} onChange={setOn} options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }]} />
      <Choice label="The visitor" value={who} onChange={setWho} options={[{ value: 'aws', label: 'Has an AWS account' }, { value: 'anon', label: 'Is anonymous' }]} />
      <label className="slider"><span>Downloaded this month: {tb} TB</span><input type="range" min="0" max="20" value={tb} onChange={(e) => setTb(Number(e.target.value))} /></label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 10 }}>
        {box('You, the owner', 'user', ['Storage $230', on === 'off' ? `Download $${transfer}` : 'Download $0'], owner)}
        {box('The visitor', who === 'aws' ? 'users' : 'thief', [refused ? 'Refused' : on === 'on' ? `Download $${transfer}` : 'Download $0'], on === 'on' ? transfer : 0)}
      </div>
      <p className={`result ${refused ? 'bad' : ''}`} aria-live="polite">{refused
        ? <><b>Refused. </b>AWS does not know whom to charge, so an anonymous visitor cannot download.</>
        : on === 'on' ? <><b>Split bill. </b>You pay to keep the data. They pay to take it.</> : <><b>You pay everything. </b>The more people download, the more it costs you.</>}</p>
      <p className="note">Sample prices: $23 per TB stored and $90 per TB sent to the internet.</p>
    </>
  )
}
