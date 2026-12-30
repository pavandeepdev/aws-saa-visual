import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { outcome, type Disaster } from '../logic.ts'

const EVENTS: { value: Disaster; label: string }[] = [
  { value: 'none', label: 'Normal day' },
  { value: 'zone', label: 'Zone A loses power' },
  { value: 'mistake', label: 'Someone deletes rows' },
  { value: 'rush', label: 'Ten times more readers' },
  { value: 'region', label: 'The Region fails' },
]

function Db({ x, y, title, sub, dead, bright, sealed }: { x: number; y: number; title: string; sub: string; dead?: boolean; bright?: boolean; sealed?: boolean }) {
  return (
    <g>
      <rect className={bright ? 's-orange' : 's-paper'} x={x - 48} y={y - 38} width="96" height="78" rx="8" />
      <g opacity={dead ? 0.35 : 1}><Glyph name="database" x={x - 30} y={y - 30} size={60} /></g>
      {sealed && !dead && <Glyph name="lock" x={x + 14} y={y + 2} size={34} />}
      {dead && <path d={`M${x - 36} ${y - 28}l72 56m0-56l-72 56`} fill="none" stroke="#e2483a" strokeWidth="7" />}
      <text className="s-text" x={x} y={y + 60}>{title}</text>
      <text className="s-text" x={x} y={y + 79}>{sub}</text>
    </g>
  )
}

/** The most important picture of the module: choose a design, then break it. */
export function FailureLab() {
  const [standby, setStandby] = useState(false)
  const [replica, setReplica] = useState(true)
  const [event, setEvent] = useState<Disaster>('none')
  const r = outcome({ standby, replica }, event)
  const zone = event === 'zone'
  const region = event === 'region'
  const mainDead = zone || region
  const took = zone && standby
  const arrow = (d: string, on: boolean) => <path className={`s-arrow${on ? ' on' : ''}`} d={d} />
  return (
    <>
      <p className="try">Build a database, then choose a disaster. Try each combination.</p>
      <div className="choice" role="group" aria-label="Your database has">
        <span className="choice-label">Besides the main database you have</span>
        <button type="button" aria-pressed={standby} onClick={() => setStandby(!standby)}>Multi-AZ standby</button>
        <button type="button" aria-pressed={replica} onClick={() => setReplica(!replica)}>Read replica</button>
      </div>
      <Choice label="Today" value={event} onChange={setEvent} options={EVENTS} />
      <svg className="flow" viewBox="0 0 600 372" role="img" aria-label={`${r.head}${r.lesson}`}>
        <rect className="s-far" x="10" y="104" width="180" height="258" rx="8" opacity={mainDead ? 0.25 : 0.6} />
        <rect className="s-far" x="206" y="104" width="384" height="258" rx="8" opacity={region ? 0.25 : 0.6} />
        <text className="s-text" x="100" y="352">{mainDead ? 'Zone A: dark' : 'Zone A'}</text>
        <text className="s-text" x="398" y="352">{region ? 'Zone B: dark' : 'Zone B'}</text>
        <Glyph name={event === 'rush' ? 'users' : 'server'} x={270} y={4} size={58} />
        <text className="s-text" x="396" y="40">Application</text>
        {/* where the application writes and reads */}
        {took ? arrow('M300 68V172m-9-13l9 13 9-13', true) : !mainDead && arrow('M262 58L132 168m4-17l-4 17 17-4', true)}
        {replica && !region && (!zone || standby) && arrow('M338 58L470 168m-17-4l17 4-4-17', event === 'rush')}
        <text className="s-text" x="206" y="92" style={{ textAnchor: 'end' }}>{took ? '' : mainDead ? 'no answer' : replica ? 'writes' : 'reads and writes'}</text>
        {replica && !region && (!zone || standby) && <text className="s-text" x="446" y="92">reads</text>}
        <Db x={92} y={212} title="Main" sub={mainDead ? 'down' : event === 'mistake' ? 'rows deleted' : event === 'rush' && !replica ? 'overloaded' : 'working'} dead={mainDead} bright={!mainDead} />
        {standby && <Db x={300} y={212} title={took ? 'New main' : 'Standby'} sub={region ? 'down' : took ? 'same address' : event === 'mistake' ? 'rows deleted' : 'no reads'} dead={region} bright={took} sealed={!took} />}
        {replica && <Db x={500} y={212} title="Replica" sub={region ? 'down' : zone ? (standby ? 'still copying' : 'waits for you') : event === 'mistake' ? 'rows deleted' : 'reads only'} dead={region} bright={event === 'rush'} />}
        {standby && !mainDead && <><path className="s-arrow on" d="M146 200h96m-12-9l12 9-12 9M146 200l12-9m-12 9l12 9" /><text className="s-text" x="197" y="186">SYNC</text></>}
        {replica && !mainDead && <><path className="s-arrow" style={{ opacity: 1, strokeDasharray: '7 6' }} d="M100 312H500V300" /><text className="s-text" x="300" y="330">ASYNC, a moment later</text></>}
        {!standby && !replica && <text className="s-text" x="398" y="216">Nothing here</text>}
      </svg>
      <div className="readout" aria-live="polite">
        <div><b style={{ fontSize: 19 }}>{r.back}</b> time to recover</div>
        <div><b style={{ fontSize: 19 }}>{r.lost}</b> data lost</div>
        <div><b style={{ fontSize: 19 }}>{r.who}</b> who acts</div>
      </div>
      <p className={`result ${r.ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{r.head}</b>{r.lesson}</p>
    </>
  )
}
