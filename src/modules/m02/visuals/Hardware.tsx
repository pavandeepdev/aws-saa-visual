import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { RuleOut } from '../../../engine/kit/index.ts'
import { Car } from '../art.tsx'
import { allocate, POOLS, PRICE, type Strategy } from '../logic.ts'

const TARGET = 12
const SAYS: Record<Strategy, string> = {
  lowestPrice: 'All twelve come from the cheapest pool. It is nearly empty, so AWS will want these machines back first.',
  diversified: 'Three from every pool. Losing one pool costs only a quarter of the fleet.',
  capacityOptimized: 'All twelve come from the pool with the most spare machines. Interruptions are rare, the price comes second.',
  priceCapacityOptimized: 'First it keeps the pools with many spare machines, then it takes the cheapest of them. Recommended for most work.',
}
/** Fill a fleet from four pools with different prices and stock. */
export function FillTheTransporter() {
  const [strategy, setStrategy] = useState<Strategy>('lowestPrice')
  const [gone, setGone] = useState(false)
  const got = allocate(POOLS, strategy, TARGET)
  const lost = gone ? got.a : 0
  const cost = POOLS.reduce((s, p) => s + got[p.id] * p.price, 0) / 1000
  const most = Math.max(...POOLS.map((p) => p.spare))
  return (
    <>
      <p className="try">You need 12 servers. Choose a strategy, then let AWS take back the pool that is nearly empty.</p>
      <Choice label="Strategy" value={strategy} onChange={(s) => { setStrategy(s); setGone(false) }} options={(Object.keys(SAYS) as Strategy[]).map((s) => ({ value: s, label: s }))} />
      <ul className="hbars" aria-live="polite">
        {POOLS.map((p) => {
          const taken = gone && p.id === 'a'
          return (
            <li key={p.id} style={{ opacity: got[p.id] ? 1 : 0.6 }}>
              <span><b>{p.type}, {p.az}</b> ${(p.price / 1000).toFixed(3)} per hour, {taken ? 'empty' : `${p.spare} spare`}</span>
              <div className="track"><div style={{ width: `${taken ? 0 : (p.spare / most) * 100}%` }} /></div>
              <svg viewBox="0 0 600 32" aria-hidden="true" style={{ width: '100%', display: 'block' }}>
                {Array.from({ length: got[p.id] }, (_, i) => <g key={i} className={taken ? 'dim' : undefined}><Car x={4 + i * 49} y={29} size={0.4} tone={taken ? 's-steel' : 's-orange'} /></g>)}
              </svg>
            </li>
          )
        })}
      </ul>
      <div className="readout">
        <div className={lost ? 'k-short' : undefined}><b>{TARGET - lost} of 12</b> servers running</div>
        <div><b>${cost.toFixed(2)}</b> per hour for all</div>
        <div><b>${(TARGET * PRICE.demand).toFixed(2)}</b> On-Demand</div>
      </div>
      <p className={`result ${lost > 3 ? 'bad' : 'ok'}`} aria-live="polite"><b>{strategy}. </b>{gone ? (lost === 0 ? 'Nothing lost. The empty pool was not in use.' : lost > 3 ? 'The whole fleet is gone at once. Cheapest first is also interrupted first.' : 'Three servers lost, nine still work. The fleet can replace the three from the other pools.') : SAYS[strategy]}</p>
      <div className="row-buttons"><button type="button" className={gone ? undefined : 'primary'} onClick={() => setGone(!gone)}>{gone ? 'Refill the pool' : 'AWS empties the first pool'}</button></div>
      <p className="note">Sample prices and stock. The bars show spare machines.</p>
    </>
  )
}

type Tenancy = 'shared' | 'instance' | 'host'
const HOMES: Record<Tenancy, { label: string; text: string; bad?: boolean }> = {
  shared: { label: 'Shared (normal)', text: 'Your servers run next to servers of other customers. AWS isolates them. This is the default and the cheapest.' },
  instance: { label: 'Dedicated Instance', text: 'No other customer on the machine. But the lid is closed: you cannot count the cores, and after a stop and start you may be on another machine.' },
  host: { label: 'Dedicated Host', text: 'The whole machine is yours and the lid is open. You count sockets and cores for the license, and you place each server yourself.' },
}
/** Look into the physical machine. */
export function LookInside() {
  const [t, setT] = useState<Tenancy>('shared')
  const mine = t === 'shared' ? [0, 4] : [0, 1, 4]
  return (
    <>
      <p className="try">This is one physical machine at AWS. Who lives in it, and what can you see?</p>
      <Choice label="Tenancy" value={t} onChange={setT} options={(Object.keys(HOMES) as Tenancy[]).map((k) => ({ value: k, label: HOMES[k].label }))} />
      <svg className="role-art" viewBox="0 0 600 270" role="img" aria-label={HOMES[t].text}>
        <rect className="s-steel" x="20" y="14" width="330" height="240" rx="10" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const me = mine.includes(i)
          const other = t === 'shared' && !me
          return (
            <g key={i} transform={`translate(${36 + (i % 3) * 102} ${30 + Math.floor(i / 3) * 108})`}>
              <rect className={me ? 's-orange' : other ? 's-shirt' : 's-room'} width="94" height="98" rx="6" />
              <text className={`s-text s-small${me ? ' s-on-orange' : other ? ' s-on-ink' : ''}`} x="47" y="54">{me ? 'You' : other ? 'Others' : 'Empty'}</text>
            </g>
          )
        })}
        <text className="s-text" x="474" y="34">Processor cores</text>
        {t === 'host' ? (
          [0, 1].map((s) => (
            <g key={s} transform={`translate(${382 + s * 98} 52)`}>
              <rect className="s-ink" width="88" height="130" rx="6" />
              {Array.from({ length: 8 }, (_, c) => <rect key={c} className="s-orange" x={12 + (c % 2) * 36} y={10 + Math.floor(c / 2) * 24} width="28" height="17" rx="2" />)}
              <text className="s-text s-small s-on-ink" x="44" y="122">Socket {s + 1}</text>
            </g>
          ))
        ) : (
          <g transform="translate(382 52)"><rect className="s-ink" width="186" height="130" rx="6" /><text className="s-text s-on-ink" x="93" y="72">Hidden</text></g>
        )}
        <text className="s-text" x="474" y="214">{t === 'host' ? 'You choose the place' : 'AWS chooses'}</text>
        <text className="s-text" x="474" y="238">{t === 'host' ? 'Billed per host' : 'Billed per instance'}</text>
      </svg>
      <p className="result ok" aria-live="polite"><b>{HOMES[t].label}. </b>{HOMES[t].text}</p>
    </>
  )
}

export function WhichHardware() {
  return <RuleOut try="Switch on the demands of the question and see who is left." needs={[
    { id: 'alone', label: 'No other customers', on: true },
    { id: 'core', label: 'License per core' },
    { id: 'place', label: 'Control the placement' },
    { id: 'effort', label: 'Least effort' },
  ]} options={[
    { name: 'Shared tenancy', note: 'The normal case', fails: { alone: 'other customers use the same machine', core: 'cores are hidden', place: 'AWS chooses' } },
    { name: 'Dedicated Instance', note: 'Unshared, AWS places it', fails: { core: 'cores are hidden', place: 'AWS chooses' } },
    { name: 'Dedicated Host', note: 'You see and control the machine', fails: { effort: 'you manage hosts and placement' } },
    { name: 'Spread placement group', note: 'Your servers on separate racks', fails: { alone: 'other customers may share the hardware', core: 'cores are hidden', effort: 'it does not solve this problem' } },
  ]} />
}

/** Reserved bays: paid whether used or not. */
export function ReservedBays() {
  const [reserved, setReserved] = useState(4)
  const [running, setRunning] = useState(1)
  const [plan, setPlan] = useState<'no' | 'yes'>('no')
  const rate = plan === 'yes' ? PRICE.year1 : PRICE.demand
  const paid = Math.max(reserved, running)
  const beyond = Math.max(0, running - reserved)
  return (
    <>
      <p className="try">Reserve some bays in one AZ. Then park fewer or more cars than that.</p>
      <label className="slider"><span>Reserved bays: {reserved}</span><input id="bays" type="range" min="0" max="6" value={reserved} onChange={(e) => setReserved(Number(e.target.value))} /></label>
      <label className="slider"><span>Servers you want to run: {running}</span><input id="cars" type="range" min="0" max="6" value={running} onChange={(e) => setRunning(Number(e.target.value))} /></label>
      <svg className="role-art" viewBox="0 0 600 120" role="img" aria-label={`${reserved} reserved, ${running} running`}>
        <rect className="s-road" width="600" height="120" rx="8" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} transform={`translate(${8 + i * 98} 0)`}>
            <rect className={i < reserved ? 's-orange' : 's-steel'} x="4" y="96" width="88" height="12" rx="2" />
            <path className="s-paper" d="M0 14h3v94H0zM93 14h3v94h-3z" />
            {i < running && <Car x={10} y={88} size={0.7} />}
            {i >= running && i < reserved && <text className="s-text s-small s-on-ink" x="48" y="66">Held</text>}
            {i >= running && i >= reserved && <text className="s-text s-small s-on-ink" x="48" y="66">Open</text>}
          </g>
        ))}
      </svg>
      <Choice label="Also signed a Savings Plan?" value={plan} onChange={setPlan} options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes, for all of it' }]} />
      <div className="readout">
        <div><b>{paid}</b> bays on the bill</div>
        <div className="k-idle"><b>{Math.max(0, reserved - running)}</b> empty but paid</div>
        <div><b>${(paid * rate).toFixed(2)}</b> per hour</div>
      </div>
      <p className={`result ${beyond ? 'bad' : 'ok'}`} aria-live="polite">
        {beyond ? <><b>{beyond} without a guarantee. </b>If the AZ is full, their launch fails. Only reserved bays are certain.</>
          : reserved > running ? <><b>Certain, but not free. </b>The empty bays cost as much as used ones. {plan === 'yes' ? 'The Savings Plan lowers the price of both.' : 'There is no discount in a reservation itself.'}</>
            : <><b>Every car has a guaranteed place. </b>You can cancel the reservation at any time.</>}
      </p>
      <p className="note">Course example prices per server: $0.10, or $0.062 with a one-year plan.</p>
    </>
  )
}
