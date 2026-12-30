import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { pickRegion, REGIONS, type City, type Fate, type Law } from '../logic.ts'

const REASON: Record<Fate, string> = {
  law: 'Out: breaks the data law',
  service: 'Out: service not offered',
  far: 'Out: too far from users',
  price: 'Out: as fast, but costs more',
  winner: 'Build here',
}

export function ChooseRegion() {
  const [law, setLaw] = useState<Law>('eu')
  const [users, setUsers] = useState<City>('paris')
  const [service, setService] = useState<'common' | 'new'>('common')
  const fate = pickRegion(law, users, service === 'new')
  return (
    <>
      <p className="try">Change the needs and watch Regions drop out.</p>
      <Choice label="Data must stay in" value={law} onChange={setLaw} options={[{ value: 'none', label: 'No rule' }, { value: 'eu', label: 'EU' }, { value: 'germany', label: 'Germany' }]} />
      <Choice label="Users are in" value={users} onChange={setUsers} options={[{ value: 'paris', label: 'Paris' }, { value: 'mumbai', label: 'Mumbai' }, { value: 'newyork', label: 'New York' }]} />
      <Choice label="You need" value={service} onChange={setService} options={[{ value: 'common', label: 'Common services' }, { value: 'new', label: 'A brand-new one' }]} />
      <ul className="regions" aria-live="polite">
        {REGIONS.map((r) => {
          const f = fate[r.code]
          return (
            <li key={r.code} className={f === 'winner' ? 'win' : 'out'}>
              <span className="r-name"><b>{r.place}</b> <code>{r.code}</code></span>
              <span className="r-nums">{r.delay[users]} ms · price {r.price}</span>
              <span className="r-why">{REASON[f]}</span>
            </li>
          )
        })}
      </ul>
      <p className="note">Delay, price and service availability are rough sample figures. N. Virginia = price 100. Delays within 20 ms count as equal.</p>
    </>
  )
}
