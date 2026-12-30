import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { kmsBill, readable, replicated, shareSnapshot, type Lock, type Replication, type Share, type Spot, type Sse } from '../logic.ts'

// ---------- Who can read the letter ----------
const SPOTS: { id: Spot; name: string; icon: string; reader: string }[] = [
  { id: 'sender', name: 'Your laptop', icon: 'screen', reader: 'You' },
  { id: 'road', name: 'The road', icon: 'globe', reader: 'A listener on the network' },
  { id: 'service', name: 'AWS service', icon: 'server', reader: 'The service' },
  { id: 'disk', name: 'Disk', icon: 'disk', reader: 'A thief with the disk' },
]
const LOCKS: { id: Lock; label: string }[] = [
  { id: 'tls', label: 'TLS on the road' },
  { id: 'server', label: 'Server side' },
  { id: 'client', label: 'Client side' },
]

export function WhoCanRead() {
  const [on, setOn] = useState<Lock[]>(['tls'])
  const r = readable(new Set(on))
  const open = SPOTS.filter((s) => r[s.id] && s.id !== 'sender')
  return (
    <>
      <p className="try">Switch the locks on and off. Who can read the word "salary"?</p>
      <div className="choice" role="group" aria-label="Locks">
        <span className="choice-label">Locks</span>
        {LOCKS.map((l) => <button key={l.id} type="button" aria-pressed={on.includes(l.id)} onClick={() => setOn(on.includes(l.id) ? on.filter((x) => x !== l.id) : [...on, l.id])}>{l.label}</button>)}
      </div>
      <svg viewBox="0 0 600 190" role="img" aria-label={`Readable for: ${open.map((s) => s.reader).join(', ') || 'only you'}`} style={{ width: '100%' }}>
        <path className="s-arrow" d="M110 64h380" />
        {SPOTS.map((s, i) => {
          const x = 75 + i * 150
          return (
            <g key={s.id}>
              <circle className="s-paper" cx={x} cy="64" r="46" />
              <Glyph name={s.icon} x={x - 27} y={37} size={54} />
              <text className="s-text" x={x} y="133" style={{ fontSize: 21 }}>{s.name}</text>
              <rect className={r[s.id] ? 's-paper s-edge' : 's-ink'} x={x - 54} y="146" width="108" height="34" rx="4" />
              <text className={`s-text ${r[s.id] ? 's-on-paper' : 's-on-ink'}`} x={x} y="170" style={{ fontSize: 21 }}>{r[s.id] ? 'salary' : 'x9$k2#'}</text>
            </g>
          )
        })}
      </svg>
      <p className={`result ${open.length > 1 ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{open.length === 0 ? 'Only you can read it. ' : `Can also read it: ${open.map((s) => s.reader.toLowerCase()).join(', ')}. `}</b>
        {on.includes('client') ? 'It was locked before it left your laptop, so even AWS sees only noise.' : r.road ? 'Without TLS, everybody on the way can listen.' : r.disk ? 'The road is safe. On the disk it lies open.' : 'This is the normal, good setup. The service itself still has to read the data to use it.'}
      </p>
    </>
  )
}

// ---------- KMS bill ----------
export function KeyBill() {
  const [keys, setKeys] = useState(3)
  const [years, setYears] = useState(1)
  const [calls, setCalls] = useState(2)
  const b = kmsBill(keys, years, calls)
  const usd = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`
  return (
    <>
      <p className="try">What do your own keys cost each month?</p>
      <label className="slider"><span>{keys} customer managed {keys === 1 ? 'key' : 'keys'}</span><input id="kms-keys" type="range" min="0" max="20" value={keys} onChange={(e) => setKeys(Number(e.target.value))} /></label>
      <label className="slider"><span>Each rotated {years === 0 ? 'never' : years === 1 ? 'once' : `${years} times`} so far</span><input id="kms-years" type="range" min="0" max="6" value={years} onChange={(e) => setYears(Number(e.target.value))} /></label>
      <label className="slider"><span>{calls} million requests a month</span><input id="kms-calls" type="range" min="0" max="20" value={calls} onChange={(e) => setCalls(Number(e.target.value))} /></label>
      <div className="readout" aria-live="polite">
        <div><b>{usd(b.keyCost)}</b> for the keys</div>
        <div><b>{usd(b.calls)}</b> for the requests</div>
        <div><b>{usd(b.total)}</b> together</div>
      </div>
      <p className="note">
        {years > 2 ? 'After the second rotation a key does not get dearer. ' : ''}
        AWS owned and AWS managed keys have no monthly price. $1 per key and month, $0.03 per 10,000 requests. The free tier is left out.
      </p>
    </>
  )
}

// ---------- Sharing with another account ----------
export function ShareLab() {
  const [s, setS] = useState<Share>({ key: 'default', keyPolicy: false, shared: true, iam: true })
  const r = shareSnapshot(s)
  const say = {
    'default-key': 'A snapshot locked with aws/ebs cannot be shared as it is. Make a copy with your own key first.',
    'not-shared': 'Account B does not even see the snapshot. Share it with their account number.',
    'no-key': 'Account B sees the chest but may not use the key. Write account B in the key policy.',
    'no-iam': 'The door is open for account B, but this person has no IAM permission for the key in their own account.',
    ok: 'Account B copies the snapshot and locks the copy with its own key. From now on it does not need yours.',
  }[r]
  const flip = (k: 'keyPolicy' | 'shared' | 'iam', label: string) => (
    <label className="check"><input id={`share-${k}`} type="checkbox" checked={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.checked })} /> {label}</label>
  )
  return (
    <>
      <p className="try">Account A wants account B to use an encrypted snapshot. Make it work.</p>
      <Choice label="Locked with" value={s.key} onChange={(key) => setS({ ...s, key })} options={[{ value: 'default', label: 'Default key aws/ebs' }, { value: 'own', label: 'Customer managed key' }]} />
      <div>
        {flip('keyPolicy', 'Key policy allows account B')}
        {flip('shared', 'Snapshot is shared with account B')}
        {flip('iam', 'The person in B has IAM permission for the key')}
      </div>
      <svg viewBox="0 0 600 130" role="img" aria-label={r === 'ok' ? 'The chest is open in account B' : 'The chest stays locked'} style={{ width: '100%' }}>
        <Glyph name="disk" x={60} y={16} size={80} />
        <text className="s-text" x="100" y="120" style={{ fontSize: 21 }}>Account A</text>
        <path className={`s-arrow${s.shared && s.key === 'own' ? ' on' : ''}`} d="M170 56h230m-16-10l16 10-16 10" />
        <Glyph name="lock" x={262} y={r === 'ok' ? 4 : 18} size={52} />
        {r !== 'ok' && <path d="M262 18l52 52m0-52l-52 52" className="s-arrow on" />}
        <g opacity={r === 'ok' ? 1 : 0.3}><Glyph name="disk" x={430} y={16} size={80} /></g>
        <text className="s-text" x="470" y="120" style={{ fontSize: 21 }}>Account B</text>
      </svg>
      <p className={`result ${r === 'ok' ? 'ok' : 'bad'}`} aria-live="polite"><b>{r === 'ok' ? 'It works. ' : 'Not yet. '}</b>{say}</p>
    </>
  )
}

// ---------- S3 replication with encryption ----------
export function ReplicationLab() {
  const [r, setR] = useState<Replication>({ option: false, targetKey: false, role: false })
  const kinds: { sse: Sse; note: string }[] = [
    { sse: 'SSE-S3', note: 'S3 keeps the key' },
    { sse: 'SSE-C', note: 'You send the key each time' },
    { sse: 'SSE-KMS', note: 'KMS keeps the key' },
  ]
  const all = r.option && r.targetKey && r.role
  const flip = (k: keyof Replication, label: string) => (
    <label className="check"><input id={`rep-${k}`} type="checkbox" checked={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.checked })} /> {label}</label>
  )
  return (
    <>
      <p className="try">Three objects wait in the source bucket. Which ones arrive in the other Region?</p>
      <div>
        {flip('option', 'Replicate objects encrypted with KMS')}
        {flip('targetKey', 'A KMS key is chosen in the target Region')}
        {flip('role', 'The role may decrypt with key A and encrypt with key B')}
      </div>
      <ul className="gates" aria-live="polite">
        {kinds.map((k) => {
          const ok = replicated(k.sse, r)
          return <li key={k.sse} className={ok ? 'hit ok' : 'hit bad'}><span>{k.sse}: {k.note}</span><b>{ok ? 'Copied' : 'Stays behind'}</b></li>
        })}
      </ul>
      <p className={`result ${all ? 'ok' : ''}`}><b>{all ? 'All three arrive. ' : 'SSE-KMS needs all three steps. '}</b>The other two are copied from the start. This is a favourite exam detail.</p>
    </>
  )
}
