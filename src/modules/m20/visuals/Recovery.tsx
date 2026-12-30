import { useState } from 'react'
import { Choice, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { cheapest, STRATEGIES, timeline, type StrategyId } from '../logic.ts'

const hours = (h: number) => (h === 1 ? '1 hour' : `${h} hours`)

export function TimelineLab() {
  const [every, setEvery] = useState(6)
  const [at, setAt] = useState(16)
  const [repair, setRepair] = useState(4)
  const { lastCopy, lost, back } = timeline(every, at, repair)
  const x = (h: number) => 14 + (h / 36) * 412
  const copies = Array.from({ length: Math.floor(lastCopy / every) + 1 }, (_, i) => i * every)
  const size = Math.min(24, x(every) - x(0) - 1)
  return (
    <>
      <p className="try">The small disks are backups. Move the fire. Then find out which slider makes the red part shorter, and which one the blue part.</p>
      <label className="slider"><span>A backup every {hours(every)}</span><input id="rpo-every" type="range" min="1" max="12" value={every} onChange={(e) => setEvery(Number(e.target.value))} /></label>
      <label className="slider"><span>Fire at {at}:00</span><input id="rpo-at" type="range" min="1" max="23" value={at} onChange={(e) => setAt(Number(e.target.value))} /></label>
      <label className="slider"><span>Repair takes {hours(repair)}</span><input id="rpo-repair" type="range" min="1" max="12" value={repair} onChange={(e) => setRepair(Number(e.target.value))} /></label>
      <svg className="flow" viewBox="0 0 440 142" role="img" aria-label={`${hours(lost)} of data lost, ${hours(repair)} offline`}>
        <rect className="s-steel" opacity="0.6" x={x(0)} y="58" width={x(36) - x(0)} height="24" rx="4" />
        <rect className="s-red" x={x(lastCopy)} y="58" width={x(at) - x(lastCopy)} height="24" />
        <rect className="s-shirt" x={x(at)} y="58" width={x(back) - x(at)} height="24" />
        {copies.map((h) => <Glyph key={h} name="disk" x={Math.max(2, x(h) - size / 2)} y={86} size={size} />)}
        <Glyph name="fire" x={x(at) - 24} y={6} size={48} />
        <Glyph name="clock" x={x(back) - 14} y={26} size={28} />
        <text className="s-text s-small s-left" x="4" y="134">0:00</text>
        <text className="s-text s-small" x={x(12)} y="134">12:00</text>
        <text className="s-text s-small" x={x(24)} y="134">Day 2</text>
      </svg>
      <div className="readout" aria-live="polite">
        <div className={lost ? 'k-short' : undefined}><b>{lost} h</b> of data lost</div>
        <div><b>{repair} h</b> offline</div>
        <div className="k-idle"><b>{every} h</b> lost in the worst case</div>
      </div>
      <p className="result" aria-live="polite">
        {lost === 0 ? <><b>Lucky. </b>The fire came right after a backup. A plan must count on the worst case: {hours(every)}.</>
          : <><b>Work since {lastCopy}:00 is gone. </b>More backups shorten the red part, the RPO. Only a faster repair shortens the blue part, the RTO.</>}
      </p>
    </>
  )
}

export const NumberSort = () => (
  <Sorter
    try="Read each sentence. Is it about lost data or about the time to return?"
    bins={[{ id: 'rpo', label: 'RPO', hint: 'how much you lose' }, { id: 'rto', label: 'RTO', hint: 'how long you are down' }]}
    items={[
      { name: 'We can type in the last 10 minutes again', bin: 'rpo', why: 'Ten minutes of data may be lost.' },
      { name: 'The shop must open again by noon', bin: 'rto', why: 'This is about the time until everything works.' },
      { name: 'Keep the servers in the other Region switched on', bin: 'rto', why: 'Nothing has to be started, so the return is faster.' },
      { name: 'Take snapshots every hour, not every day', bin: 'rpo', why: 'More frequent copies mean less lost data.' },
      { name: 'No payment may ever disappear', bin: 'rpo', why: 'No lost data means an RPO of zero.' },
      { name: 'Build the network with a CloudFormation template', bin: 'rto', why: 'Automation shortens the rebuild. It does not bring back data.' },
    ]}
  />
)

const RPO = [{ value: '1440', label: '1 day' }, { value: '15', label: '15 minutes' }, { value: '0', label: 'Almost nothing' }]
const RTO = [{ value: '1440', label: '1 day' }, { value: '60', label: '1 hour' }, { value: '15', label: '15 minutes' }, { value: '1', label: '1 minute' }]
/** What already stands in the second place: copies only or a running database, and how many of three servers. */
const HOMES: Record<StrategyId, { state: string; servers: number }> = {
  backup: { state: 'Only copies', servers: 0 },
  pilot: { state: 'Only the core runs', servers: 0 },
  warm: { state: 'All runs, but small', servers: 1 },
  hot: { state: 'All runs, full size', servers: 3 },
}
const WHY: Record<StrategyId, string> = {
  backup: 'Copies in storage are enough. Everything else is built after the disaster.',
  pilot: 'The database must already run and receive every change. There is time to start the servers later.',
  warm: 'There is no time to start servers. A small copy must already work, and then grow.',
  hot: 'Almost nothing may be lost, or nobody may wait. Both places must work at full size, also called active-active.',
}

export function SpareHomes() {
  const [rpo, setRpo] = useState('1440')
  const [rto, setRto] = useState('1440')
  const pick = cheapest(Number(rpo), Number(rto))!
  return (
    <>
      <p className="try">Say what the company can bear. The cheapest home that keeps both promises gets the orange frame.</p>
      <Choice label="Data we may lose" value={rpo} onChange={setRpo} options={RPO} />
      <Choice label="Time we may be offline" value={rto} onChange={setRto} options={RTO} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))', gap: 8 }}>
        {STRATEGIES.map((s) => {
          const { state, servers } = HOMES[s.id]
          const on = s.id === pick.id
          return (
            <div key={s.id} style={{ display: 'grid', gridTemplateRows: 'auto 1fr auto auto', gap: 6, padding: 8, borderRadius: 8, textAlign: 'center', fontSize: 14, lineHeight: 1.25, background: 'var(--panel)', border: `3px solid ${on ? 'var(--orange)' : 'var(--line)'}` }}>
              <svg viewBox="0 0 132 88" role="img" aria-label={`${s.name}: ${state}`}>
                {[0, 1, 2].map((i) => i < servers
                  ? <Glyph key={i} name="server" x={6 + i * 42} y={0} size={38} />
                  : <rect key={i} x={10 + i * 42} y="3" width="30" height="33" rx="4" fill="none" stroke="var(--soft)" strokeWidth="2" strokeDasharray="5 4" />)}
                <Glyph name={s.id === 'backup' ? 'bucket' : 'database'} x={46} y={46} size={40} />
              </svg>
              <b>{s.name}</b>
              <span>{state}</span>
              <div className="track" title="Relative price"><div style={{ width: `${s.price}%` }} /></div>
            </div>
          )
        })}
      </div>
      <p className="result ok" aria-live="polite"><b>{pick.name}. </b>{WHY[pick.id]}</p>
      <p className="note">The blue bars show the relative monthly price. Prices and times are samples. Learn the order.</p>
    </>
  )
}
