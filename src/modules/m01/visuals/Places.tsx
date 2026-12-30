import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'

const ZONES = ['a', 'b', 'c']

export function Places() {
  const [spread, setSpread] = useState<'1' | '3'>('1')
  const [down, setDown] = useState<string[]>([])
  const runs = spread === '1' ? ['a'] : ZONES
  const alive = runs.filter((z) => !down.includes(z))
  const allDown = down.length === ZONES.length
  const toggle = (z: string) => setDown((d) => (d.includes(z) ? d.filter((x) => x !== z) : [...d, z]))
  return (
    <>
      <p className="try">Your website is the orange block. Select a building to flood it.</p>
      <Choice label="Website runs in" value={spread} onChange={setSpread} options={[{ value: '1', label: 'One AZ' }, { value: '3', label: 'Three AZs' }]} />
      <div className="region">
        <p className="region-name">Region <code>us-east-1</code></p>
        <div className="zones">
          {ZONES.map((z) => {
            const flooded = down.includes(z)
            return (
              <button key={z} type="button" className={`zone${flooded ? ' flooded' : ''}`} aria-pressed={flooded} onClick={() => toggle(z)}>
                <span className="zone-body">
                  {runs.includes(z) && <span className="site">Website</span>}
                </span>
                <code>us-east-1{z}</code>
                <small>{flooded ? 'Flooded' : 'Working'}</small>
              </button>
            )
          })}
        </div>
      </div>
      <p className={`result ${alive.length ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{alive.length ? 'Website is up. ' : 'Website is down. '}</b>
        {allDown
          ? 'The whole Region is gone. Only a copy in a second Region would help here.'
          : alive.length === 0
            ? 'It lived in one building only. Switch to three AZs.'
            : down.length > 0 && spread === '3'
              ? `Visitors are served from the ${alive.length === 1 ? 'one building' : 'two buildings'} still working.`
              : down.length > 0
                ? 'You were lucky. The flood hit a building you do not use.'
                : 'Nothing has failed yet.'}
      </p>
      <div className="row-buttons">
        <button type="button" onClick={() => setDown(ZONES)}>Flood the whole Region</button>
        <button type="button" onClick={() => setDown([])}>Repair everything</button>
      </div>
    </>
  )
}
