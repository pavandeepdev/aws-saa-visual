import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { capacityBill, DEMAND } from '../logic.ts'

export function Capacity() {
  const [mode, setMode] = useState<'buy' | 'rent'>('buy')
  const [owned, setOwned] = useState(6)
  const bill = capacityBill(DEMAND, mode === 'buy' ? owned : null)
  const top = 12
  return (
    <>
      <p className="try">One busy day for a small shop. Move the slider, then switch to renting.</p>
      <Choice label="Servers" value={mode} onChange={setMode} options={[{ value: 'buy', label: 'Buy them' }, { value: 'rent', label: 'Rent on AWS' }]} />
      <div className="bars" role="img" aria-label={`${bill.paid} server-hours paid, ${bill.idle} idle, ${bill.missing} short`}>
        {DEMAND.map((need, i) => {
          const have = bill.have[i]
          return (
            <div className="bar" key={i}>
              <div className="bar-short" style={{ height: `${(Math.max(0, need - have) / top) * 100}%` }} />
              <div className="bar-idle" style={{ height: `${(Math.max(0, have - need) / top) * 100}%` }} />
              <div className="bar-used" style={{ height: `${(Math.min(need, have) / top) * 100}%` }} />
              <span>{i % 3 === 0 ? `${i * 2}:00` : ''}</span>
            </div>
          )
        })}
      </div>
      <div className="readout">
        <div><b>{bill.paid}</b> server-hours paid</div>
        <div className="k-idle"><b>{bill.idle}</b> paid but idle</div>
        <div className="k-short"><b>{bill.missing}</b> short, visitors turned away</div>
      </div>
      {mode === 'buy' ? (
        <label className="slider">
          <span>You own {owned} servers</span>
          <input id="owned-servers" type="range" min="1" max="12" value={owned} onChange={(e) => setOwned(Number(e.target.value))} />
        </label>
      ) : (
        <p className="result ok">Servers follow the visitors. Nothing sits idle and nobody is turned away. Real scaling reacts with a short delay.</p>
      )}
    </>
  )
}
