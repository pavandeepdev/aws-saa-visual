import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { bills, cheapest } from '../logic.ts'

const STAY = [15, 30, 60, 90, 180, 365, 1095, 3650]
const READS = [0, 0.05, 0.33, 1, 3, 10]
const stayText = (d: number) => (d < 365 ? `${d} days` : d === 365 ? '1 year' : `${d / 365} years`)
const readText = ['Never', 'A small part (5%) each month', 'A third of it each month', 'All of it once a month', 'All of it 3 times a month', 'All of it 10 times a month']
const usd = (v: number) => (v < 10 ? `$${v.toFixed(2)}` : `$${Math.round(v).toLocaleString('en')}`)

/** Total price of keeping one TB, class by class. */
export function Cost() {
  const [stay, setStay] = useState(5)
  const [reads, setReads] = useState(1)
  const [wait, setWait] = useState<'0' | '5' | '12'>('0')
  const [recreate, setRecreate] = useState(false)
  const all = bills({ gb: 1000, days: STAY[stay], readsPerMonth: READS[reads], maxWait: Number(wait), recreate })
  const win = cheapest(all)
  const max = Math.max(...all.map((b) => b.total))
  /** Classes that fit, cost less to keep than the winner, and lose anyway. */
  const colder = all.filter((b) => !b.out && b.storage - b.early < win.storage - win.early)
  return (
    <>
      <p className="try">You store 1 TB. Move the sliders and watch the cheapest class change.</p>
      <label className="slider"><span>Kept for: {stayText(STAY[stay])}</span><input type="range" min="0" max={STAY.length - 1} value={stay} onChange={(e) => setStay(Number(e.target.value))} /></label>
      <label className="slider"><span>Read: {readText[reads]}</span><input type="range" min="0" max={READS.length - 1} value={reads} onChange={(e) => setReads(Number(e.target.value))} /></label>
      <Choice label="Longest wait you accept" value={wait} onChange={setWait} options={[{ value: '0', label: 'None' }, { value: '5', label: '5 hours' }, { value: '12', label: '12 hours' }]} />
      <label className="check"><input type="checkbox" checked={recreate} onChange={(e) => setRecreate(e.target.checked)} /> The data can be created again if a building is lost</label>
      <ul className="hbars" aria-live="polite">
        {all.map((b) => (
          <li key={b.id} style={{ opacity: b.out ? 0.5 : 1 }}>
            <span><b>{b.name}</b> {b.out ? `Out: ${b.out}` : usd(b.total)}{b.id === win.id && <strong> Cheapest that fits</strong>}</span>
            <div className="track" style={{ display: 'flex' }}>
              <div style={{ width: `${((b.storage - b.early) / max) * 100}%` }} />
              <div style={{ width: `${(b.early / max) * 100}%`, background: '#e2483a' }} />
              <div style={{ width: `${(b.retrieval / max) * 100}%`, background: 'var(--orange)' }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="note">Blue: storage. Orange: fee for reading. Red: days you pay for although the data is already gone.</p>
      <p className="result" aria-live="polite">
        <b>{win.name}. </b>
        {colder.some((b) => b.total - b.early < win.total)
          ? 'The stay is short. A colder class would still bill its minimum of 30, 90 or 180 days (red), and that costs more.'
          : colder.length > 0
            ? 'With this much reading, the reading fee of a colder class outweighs its cheaper shelf.'
            : win.early > 0
              ? 'You pay for the minimum stay (red), and it is still the cheapest.'
              : wait === '0' ? 'With no waiting allowed, Flexible Retrieval and Deep Archive are out.' : 'Little reading and a long stay favour the coldest class you can wait for.'}
      </p>
      <p className="note">Approximate us-east-1 prices, reading at standard speed. Slow bulk reading from Flexible Retrieval is free. Request fees, small-object minimums and temporary restored copies are left out. Learn the pattern, not the dollars.</p>
    </>
  )
}
