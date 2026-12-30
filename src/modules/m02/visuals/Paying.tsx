import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Bars, Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'
import { Car } from '../art.tsx'
import { bills, cheapest, meter, promise, SPOT_PRICES, spotRun, USAGE, type Deal } from '../logic.ts'

const dollars = (n: number) => `$${n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString('en')}`

const RIDES = [20, 60, 300, 900, 1800, 3600, 4500, 7200]
const say = (s: number) => {
  const [n, unit] = s < 60 ? [s, 'second'] : s < 3600 ? [s / 60, 'minute'] : [s / 3600, 'hour']
  return `${n} ${unit}${n === 1 ? '' : 's'}`
}
/** Seconds or hours: what the meter shows. */
export function TaxiMeter() {
  const [i, setI] = useState(3)
  const s = RIDES[i]
  const [sec, hour] = [meter(s, 'second'), meter(s, 'hour')]
  return (
    <>
      <p className="try">Drive for a while. Compare the two kinds of meter.</p>
      <label className="slider">
        <span>The server runs for {say(s)}</span>
        <input id="ride" type="range" min="0" max={RIDES.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} />
      </label>
      <svg className="role-art" viewBox="0 0 600 130" aria-hidden="true">
        <rect className="s-road" y="58" width="600" height="72" /><path className="s-dash" d="M0 116h600" />
        <Car x={20 + (i / (RIDES.length - 1)) * 450} y={106} tone="s-taxi" taxi />
      </svg>
      <ul className="hbars" aria-live="polite">
        <li><span><b>Per second</b> Linux and Windows: billed for {say(sec)}</span><div className="track"><div style={{ width: `${(sec / 7200) * 100}%` }} /></div></li>
        <li><span><b>Per hour</b> some other systems: billed for {say(hour)}</span><div className="track"><div style={{ width: `${(hour / 7200) * 100}%` }} /></div></li>
      </ul>
      <p className={`result ${s < 60 ? 'bad' : 'ok'}`} aria-live="polite">
        {s < 60 ? <><b>The minimum counts. </b>Even {s} seconds are billed as one full minute.</> : hour > sec ? <><b>Per second is fairer here. </b>The hourly meter rounds {say(s)} up to {say(hour)}.</> : <><b>No difference. </b>Whole hours cost the same on both.</>}
      </p>
    </>
  )
}

const DEALS: Record<Deal, { name: string; note: string }> = {
  demand: { name: 'On-Demand', note: 'Only the hours it runs' },
  year1: { name: '1 year, Reserved or Savings Plan', note: 'Every hour of each started year, used or not' },
  year3: { name: '3 years, Reserved or Savings Plan', note: 'Every hour of three years, used or not' },
  spot: { name: 'Spot', note: 'Only the hours it runs' },
}
const WHY: Record<Deal, string> = {
  demand: 'The server rests too much, or lives too briefly, for a contract. You pay only while it runs.',
  year1: 'It runs most of the day and for about a year or two, so the one-year contract pays off.',
  year3: 'It runs for so many hours in these years that the longest contract wins. It has the lowest price per hour, and idle hours are paid too.',
  spot: 'The work survives an interruption, so nothing beats the Spot price.',
}
/** The cost simulator. */
export function CostSimulator() {
  const [hours, setHours] = useState(24)
  const [months, setMonths] = useState(12)
  const [stop, setStop] = useState(false)
  const list = bills(hours, months, stop)
  const win = cheapest(list)
  const max = Math.max(...list.map((b) => b.total))
  return (
    <>
      <p className="try">One server, four deals. Move both sliders and find the points where the winner changes.</p>
      <label className="slider"><span>It runs {hours} hours a day</span><input id="sim-hours" type="range" min="1" max="24" value={hours} onChange={(e) => setHours(Number(e.target.value))} /></label>
      <label className="slider"><span>You need it for {months} {months === 1 ? 'month' : 'months'}</span><input id="sim-months" type="range" min="1" max="36" value={months} onChange={(e) => setMonths(Number(e.target.value))} /></label>
      <label className="check"><input id="sim-stop" type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} /> The work can be interrupted and restarted</label>
      <ul className="hbars" aria-live="polite">
        {list.map((b) => (
          <li key={b.deal} style={{ opacity: b.out ? 0.5 : 1 }}>
            <span><b>{DEALS[b.deal].name}</b> {dollars(b.total)}{b.deal === win && ' · cheapest'}</span>
            <div className="track"><div style={{ width: `${(b.total / max) * 100}%`, background: b.deal === win ? 'var(--orange)' : undefined }} /></div>
            <small>{b.out ?? DEALS[b.deal].note}</small>
          </li>
        ))}
      </ul>
      <p className="result ok"><b>{DEALS[win].name}. </b>{WHY[win]}</p>
      <p className="note">Course example prices for one m4.large: $0.10 On-Demand, $0.062 and $0.043 with a 1 or 3 year contract, about $0.038 Spot. Real prices differ. The pattern does not.</p>
    </>
  )
}

export function LeasePrices() {
  return <Bars try="The same server, priced per hour. See what a longer lease and an early payment do." metrics={[
    { id: 'price', label: 'Price per hour', format: (v) => `$${v.toFixed(3)}` },
    { id: 'off', label: 'Discount', format: (v) => `${v}% off` },
  ]} items={[
    { name: 'On-Demand', values: { price: 0.1, off: 0 }, note: 'No contract' },
    { name: 'Convertible, 1 year, No Upfront', values: { price: 0.071, off: 29 }, note: 'Freedom to change costs a little' },
    { name: 'Standard, 1 year, No Upfront', values: { price: 0.062, off: 38 } },
    { name: 'Standard, 1 year, All Upfront', values: { price: 0.058, off: 42 } },
    { name: 'Standard, 3 years, No Upfront', values: { price: 0.043, off: 57 }, note: 'The long term helps more than early payment' },
    { name: 'Standard, 3 years, All Upfront', values: { price: 0.037, off: 63 }, note: 'The exam answer to "greatest savings" for steady work' },
  ]} />
}

export function WhichLease() {
  return <Sorter try="Four kinds of lease are hiding in these wishes. Which word does each one need?" items={[
    { name: 'Sell it when we stop using it', does: 'on the Reserved Instance Marketplace', bin: 'std', why: 'Only Standard reservations can be sold there.' },
    { name: 'Swap M for R next year', does: 'another instance family', bin: 'conv', why: 'Only Convertible reservations can be exchanged for another family.' },
    { name: 'Hold a place in one AZ', does: 'the launch must not fail', bin: 'zone', why: 'Zonal scope ties the discount to one AZ and keeps the capacity there.' },
    { name: 'Use the discount in any AZ', does: 'servers move between AZs', bin: 'reg', why: 'Regional scope follows your servers through the Region, but holds no capacity.' },
    { name: 'The largest discount', does: 'nothing will change for 3 years', bin: 'std', why: 'Standard gives up to 72 percent. Convertible stops at about 66.' },
    { name: 'Mix sizes of one family', does: 'one xlarge today, two large tomorrow', bin: 'reg', why: 'Regional Linux reservations with shared tenancy spread over the sizes of a family.' },
  ]} bins={[
    { id: 'std', label: 'Standard', hint: 'family fixed' },
    { id: 'conv', label: 'Convertible', hint: 'can be exchanged' },
    { id: 'reg', label: 'Regional', hint: 'scope: whole Region' },
    { id: 'zone', label: 'Zonal', hint: 'scope: one AZ' },
  ]} />
}

export function WhichPromise() {
  return <RuleOut try="The company will run servers for a year or more. Add what the question demands." needs={[
    { id: 'family', label: 'May change the family', on: true },
    { id: 'region', label: 'May change the Region' },
    { id: 'lambda', label: 'Also Fargate and Lambda' },
    { id: 'max', label: 'Largest discount' },
    { id: 'place', label: 'Guaranteed place in one AZ' },
  ]} options={[
    { name: 'Standard Reserved', note: 'Up to 72%. Zonal scope also holds capacity', fails: { family: 'the family is fixed', region: 'tied to one Region', lambda: 'EC2 only' } },
    { name: 'Convertible Reserved', note: 'Up to 66%. Can be exchanged. Zonal scope holds capacity', fails: { region: 'you cannot exchange it into another Region', lambda: 'EC2 only', max: 'freedom costs some discount' } },
    { name: 'EC2 Instance Savings Plan', note: 'Up to 72%. One family, one Region', fails: { family: 'tied to one family', region: 'tied to one Region', lambda: 'EC2 only', place: 'it reserves no capacity' } },
    { name: 'Compute Savings Plan', note: 'Up to 66%. The most flexible', fails: { max: 'freedom costs some discount', place: 'it reserves no capacity' } },
  ]} />
}

/** How large should the hourly promise be? */
export function HourlyPromise() {
  const [commit, setCommit] = useState(0)
  const p = promise(USAGE, commit)
  const top = 22
  const saving = p.without - p.total
  return (
    <>
      <p className="try">One day of server use. Raise the promise until the saving is largest.</p>
      <div className="bars" role="img" aria-label={`Total ${dollars(p.total)}, wasted ${dollars(p.wasted)}`}>
        {p.slots.map((s, i) => (
          <div className="bar" key={i}>
            <div className="bar-short" style={{ height: `${(s.extra / top) * 100}%` }} />
            <div className="bar-idle" style={{ height: `${(s.unused / top) * 100}%` }} />
            <div className="bar-used" style={{ height: `${(s.covered / top) * 100}%` }} />
            <span>{i % 3 === 0 ? `${i * 2}:00` : ''}</span>
          </div>
        ))}
      </div>
      <p className="note">Blue: covered at the reduced price. Red: above the promise, full price. Striped: promised but not used.</p>
      <label className="slider"><span>You promise {dollars(commit)} per hour</span><input id="promise" type="range" min="0" max="14" step="0.5" value={commit} onChange={(e) => setCommit(Number(e.target.value))} /></label>
      <div className="readout">
        <div><b>{dollars(p.total)}</b> bill for the day</div>
        <div><b>{dollars(p.wasted)}</b> paid for nothing</div>
        <div className={saving < 0 ? 'k-short' : undefined}><b>{saving < 0 ? '-' : ''}{dollars(Math.abs(saving))}</b> saved</div>
      </div>
      <p className={`result ${saving < 0 ? 'bad' : commit ? 'ok' : ''}`} aria-live="polite">
        {commit === 0 ? 'Without a promise you pay the On-Demand price for everything.'
          : saving < 0 ? <><b>You promised too much. </b>The coin is due every hour, also at night.</>
            : p.wasted < 0.01 ? <><b>No waste. </b>The promise lies under the lowest hour of the day. This is the safe exam answer.</>
              : <><b>Some night hours are wasted, </b>but the day still saves money. Unused promise never moves to the next hour.</>}
      </p>
      <p className="note">Sample usage. The plan price is 30 percent below On-Demand in this example.</p>
    </>
  )
}

/** A Spot price curve, your maximum and the two-minute warning. */
export function SpotRide() {
  const [max, setMax] = useState(45)
  const [recall, setRecall] = useState<'no' | 'yes'>('no')
  const r = spotRun(SPOT_PRICES, max, recall === 'yes' ? 9 : null)
  const x = (h: number) => 60 + h * 44
  const y = (p: number) => 216 - (p - 25) * 2.35
  return (
    <>
      <p className="try">Set the highest price you accept. Then let AWS ask for the machine back.</p>
      <Choice label="AWS needs the machine at 9:00" value={recall} onChange={setRecall} options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes, tow it' }]} />
      <svg className="role-art" viewBox="0 0 600 270" role="img" aria-label={`The server runs ${r.ran} of 12 hours`}>
        <rect className="s-room" x="8" y="6" width="584" height="256" rx="8" />
        <path className="s-line" d={`M60 ${y(100)}H588`} />
        <text className="s-text s-small s-left" x="66" y={y(100) + 20}>On-Demand price $0.10</text>
        {r.hours.map((h, i) => <rect key={i} className={h === 'runs' ? 's-shirt' : 's-red'} x={x(i)} y={y(SPOT_PRICES[i])} width="40" height={226 - y(SPOT_PRICES[i])} />)}
        <path className="s-arrow on" d={`M56 ${y(max)}H592`} />
        <path className="s-arrow on" d={`M352 ${y(100) + 15}h38`} /><text className="s-text s-small s-left" x="400" y={y(100) + 20}>Maximum ${(max / 1000).toFixed(3)}</text>
        {r.hours.map((h, i) => <text key={i} className="s-text s-small" x={x(i) + 20} y="250">{h === 'recalled' ? 'tow' : i % 2 === 0 ? `${i}h` : ''}</text>)}
      </svg>
      <label className="slider"><span>Your maximum: ${(max / 1000).toFixed(3)} per hour</span><input id="spot-max" type="range" min="30" max="70" value={max} onChange={(e) => setMax(Number(e.target.value))} /></label>
      <div className="readout">
        <div><b>{r.ran} of 12</b> hours of work done</div>
        <div className="k-short"><b>{r.interruptions}</b> {r.interruptions === 1 ? 'interruption' : 'interruptions'}</div>
        <div><b>${(r.cost / 1000).toFixed(2)}</b> instead of $1.20</div>
      </div>
      <p className={`result ${r.interruptions || !r.ran ? 'bad' : 'ok'}`} aria-live="polite">
        {recall === 'yes' && r.hours[8] === 'runs' ? <><b>Two minutes, then it is gone. </b>A higher maximum cannot stop this. AWS takes capacity back whatever you offer.</>
          : r.interruptions ? <><b>The price passed your maximum. </b>The server is stopped, hibernated or terminated, as you chose in the request.</>
            : r.ran === 0 ? <><b>Never started. </b>Your maximum is below the Spot price all day.</>
              : <><b>No interruption by price. </b>Still not safe for a database: AWS may need the machine at any time.</>}
      </p>
      <p className="note">Sample prices.</p>
    </>
  )
}

const CANCEL_NODES = [
  { id: 'you', at: [0, 0.6] as [number, number], label: 'You', icon: 'user' },
  { id: 'req', at: [1.5, 0.6] as [number, number], label: 'Spot request\npersistent', icon: 'file' },
  { id: 'a', at: [3, 0] as [number, number], label: 'Instance 1', icon: 'server' },
  { id: 'b', at: [3, 1.2] as [number, number], label: 'Instance 2', icon: 'server' },
]
const CANCEL_EDGES: [string, string?][] = [['you>req'], ['req>a'], ['req>b']]
export function EndSpot() {
  return <Flow try="You want to end everything. Order matters. Try the wrong one first." choose="You start by" modes={[
    { label: 'Terminating the instances', nodes: CANCEL_NODES, edges: CANCEL_EDGES, steps: [
      { text: 'A persistent request keeps two Spot servers running.', on: ['req', 'a', 'b', 'req>a', 'req>b'] },
      { text: 'You terminate both servers.', on: ['you', 'req'], off: ['a', 'b'] },
      { text: 'The request is still active. It sees that servers are missing and launches new ones. You keep paying.', on: ['req', 'req>a', 'req>b', 'a', 'b'], tone: 'bad' },
    ] },
    { label: 'Cancelling the request', nodes: CANCEL_NODES, edges: CANCEL_EDGES, steps: [
      { text: 'The same request keeps two Spot servers running.', on: ['req', 'a', 'b', 'req>a', 'req>b'] },
      { text: 'You cancel the request. The servers go on running. Cancelling does not end them.', on: ['you', 'you>req', 'a', 'b'], off: ['req'] },
      { text: 'Now you terminate the servers. Nothing replaces them. Request first, instances second.', on: ['you'], off: ['req', 'a', 'b'], tone: 'ok' },
    ] },
  ]} />
}

export function WhichDeal() {
  return <Chooser try="Take a question about EC2 cost and walk through it in this order. It settles nearly all of them." start="license" tree={{
    license: { ask: 'Does the question mention licenses per core, or hardware nobody else may use?', options: [{ label: 'Licenses per socket or core', go: 'host' }, { label: 'Only unshared hardware', go: 'inst' }, { label: 'Neither', go: 'stop' }] },
    stop: { ask: 'May the work be interrupted?', options: [{ label: 'Yes, it can restart', go: 'spot' }, { label: 'No', go: 'cap' }] },
    cap: { ask: 'Must the launch be guaranteed in one AZ, for a limited time?', options: [{ label: 'Yes', go: 'res' }, { label: 'No, price matters', go: 'long' }] },
    long: { ask: 'Does it run nearly all the time, for a year or more?', options: [{ label: 'Yes', go: 'change' }, { label: 'No, or nobody knows', go: 'od' }] },
    change: { ask: 'Will the servers change family or Region, or is Fargate or Lambda included?', options: [{ label: 'Yes', go: 'compute' }, { label: 'No, always the same kind', go: 'ri' }] },
    host: { answer: 'Dedicated Host', why: 'You see sockets and cores and control the placement. It is the most expensive option, so choose it only for this reason.', clue: 'BYOL, per-core license, server-bound' },
    inst: { answer: 'Dedicated Instance', why: 'The hardware is not shared with other customers, and AWS handles the placement.', clue: 'single tenant, no license mentioned' },
    spot: { answer: 'Spot Instances', why: 'Up to 90 percent off. Use a fleet with several pools to lower the risk.', clue: 'fault tolerant, batch, flexible, stateless' },
    res: { answer: 'On-Demand Capacity Reservation', why: 'The place is yours until you cancel. You pay the full price, used or not.', clue: 'short event, specific AZ, must be available' },
    od: { answer: 'On-Demand', why: 'No contract, and AWS does not take the server back.', clue: 'short-term, unpredictable, no commitment' },
    compute: { answer: 'Compute Savings Plan', why: 'Promise dollars per hour. Any family, any Region, Fargate and Lambda included.', clue: 'commitment and flexibility' },
    ri: { answer: 'Reserved Instance or EC2 Instance Savings Plan', why: 'The largest discount for steady use. Three years and All Upfront is the cheapest form.', clue: 'steady state, database, 24/7' },
  }} />
}
