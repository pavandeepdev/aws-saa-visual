import { useState } from 'react'
import { Choice, Person } from '../../../engine/kit/index.ts'
import { evaluateAll, type Facts } from '../logic.ts'

// ---------- The corridor ----------
const GATES = [
  { id: 'deny', name: 'No Deny' },
  { id: 'scp', name: 'SCP' },
  { id: 'allow', name: 'An Allow' },
  { id: 'boundary', name: 'Boundary' },
] as const

export function Corridor() {
  const [f, setF] = useState<Facts>({ deny: false, scp: true, resource: false, identity: true, boundary: 'none' })
  const { allowed, stop } = evaluateAll(f)
  const at = stop === 'deny' ? 0 : stop === 'scp' ? 1 : stop === 'identity' ? 2 : stop === 'boundary' ? 3 : 4
  const skipLast = stop === 'resource'
  const check = (key: 'deny' | 'scp' | 'resource' | 'identity', label: string) => (
    <label className="check"><input id={`eval-${key}`} type="checkbox" checked={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.checked })} /> {label}</label>
  )
  const say = {
    deny: 'An explicit Deny ends the walk at the first gate. No Allow can repair it.',
    scp: 'The account is under a ceiling. Nobody in it can do this, not even root.',
    identity: 'No policy hands out the permission. Silence means no.',
    boundary: 'The user holds an Allow, but the action lies outside the fence.',
    resource: 'The resource policy names this user directly. In the same account that is enough.',
    allowed: 'No Deny, under the ceiling, holding an Allow, inside the fence.',
  }[stop]
  return (
    <>
      <p className="try">Open and close the gates. How far does the request get?</p>
      <svg viewBox="0 0 600 210" role="img" aria-label={allowed ? 'The request passes all gates' : `The request stops at gate ${at + 1}`} style={{ width: '100%' }}>
        <rect className="s-floor" y="160" width="600" height="14" />
        {GATES.map((g, i) => {
          const x = 78 + i * 122
          const closed = i === at
          return (
            <g key={g.id} opacity={i > at || (skipLast && i === 3) ? 0.4 : 1}>
              <path className="s-ink" d={`M${x} 160V46h84v114h-10V58h-64v102z`} />
              {closed
                ? <><rect className="s-red" x={x + 10} y="58" width="64" height="102" /><path className="s-mark s-light" d={`M${x + 27} 92l30 30m0-30l-30 30`} /></>
                : <rect className="s-window" x={x + 10} y="58" width="9" height="102" />}
              <text className="s-text" x={x + 42} y="34" style={{ fontSize: 21 }}>{g.name}</text>
            </g>
          )
        })}
        <Person x={at === 4 ? 580 : 50 + at * 122} y={114} className={allowed ? 's-orange' : 's-shirt'} />
        <text className="s-text" x={at === 4 ? 558 : Math.max(50, 50 + at * 122)} y="200" style={{ fontSize: 21 }}>{allowed ? 'Allowed' : 'Stopped'}</text>
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: '0 16px' }}>
        {check('deny', 'Some policy has a Deny')}
        {check('scp', 'The SCPs allow it')}
        {check('identity', 'The user\'s IAM policy allows it')}
        {check('resource', 'The resource policy names the user')}
      </div>
      <Choice label="Permission boundary" value={f.boundary} onChange={(boundary) => setF({ ...f, boundary })} options={[{ value: 'none', label: 'Not set' }, { value: 'allows', label: 'Includes the action' }, { value: 'silent', label: 'Leaves it out' }]} />
      <p className={`result ${allowed ? 'ok' : 'bad'}`} aria-live="polite"><b>{allowed ? 'Allowed. ' : 'Denied. '}</b>{say}</p>
      <p className="note">An IAM user and a resource in the same account. Across accounts, the IAM policy and the resource policy must both allow.</p>
    </>
  )
}

// ---------- Reading a policy like in the exam ----------
const ASKS = [
  { action: 'sqs:CreateQueue', answer: 'no', why: 'sqs:* in the Deny covers every queue action, so CreateQueue is denied.' },
  { action: 'sqs:DeleteQueue', answer: 'no', why: 'The second statement allows it, but the Deny covers it too. The Deny wins.' },
  { action: 's3:GetObject', answer: 'yes', why: 'The third statement allows it and nothing denies it.' },
  { action: 'ec2:DescribeInstances', answer: 'no', why: 'No statement mentions EC2. Silence means no.' },
] as const

export function ReadPolicy() {
  const [picked, setPicked] = useState<Record<string, string>>({})
  const right = ASKS.filter((a) => picked[a.action] === a.answer).length
  const lines: [string, string][] = [['Deny', 'sqs:*'], ['Allow', 'sqs:DeleteQueue'], ['Allow', 's3:GetObject']]
  return (
    <>
      <p className="try">This is the user's only policy. What can the user do?</p>
      {lines.map(([effect, action]) => (
        // Three pieces that stand in columns on a wide screen and below each other on a phone.
        <pre key={action} className={effect === 'Deny' ? 'stmt deny' : 'stmt'} style={{ display: 'flex', flexWrap: 'wrap', gap: '0 1ch' }}>
          <span style={{ width: '18ch' }}>{`"Effect": "${effect}",`}</span>
          <span style={{ width: '28ch' }}>{`"Action": "${action}",`}</span>
          <span>"Resource": "*"</span>
        </pre>
      ))}
      <ul className="gates">
        {ASKS.map((a) => {
          const p = picked[a.action]
          return (
            <li key={a.action} style={{ gap: 8 }}>
              <code>{a.action}</code>
              <span className="row-buttons">
                {(['yes', 'no'] as const).map((v) => <button key={v} type="button" aria-pressed={p === v} onClick={() => setPicked({ ...picked, [a.action]: v })}>{v === 'yes' ? 'Allowed' : 'Denied'}</button>)}
              </span>
              {p && <span aria-live="polite"><strong className={p === a.answer ? 'say-ok' : 'say-bad'}>{p === a.answer ? 'Right. ' : 'Not right. '}</strong>{a.why}</span>}
            </li>
          )
        })}
      </ul>
      {Object.keys(picked).length === ASKS.length && <p className="result ok"><b>{right} of {ASKS.length} right. </b>Look for the Deny first. Then look for the Allow. Then stop.</p>}
    </>
  )
}

// ---------- Overlap of policy and boundary ----------
const TOOLS = ['S3', 'CloudWatch', 'EC2', 'IAM'] as const

export function Fence() {
  const [policy, setPolicy] = useState<string[]>(['S3', 'EC2', 'IAM'])
  const [fence, setFence] = useState<string[]>(['S3', 'CloudWatch', 'EC2'])
  const flip = (list: string[], set: (l: string[]) => void, t: string) => set(list.includes(t) ? list.filter((x) => x !== t) : [...list, t])
  const both = TOOLS.filter((t) => policy.includes(t) && fence.includes(t))
  const spot = (t: string) => (policy.includes(t) ? (fence.includes(t) ? 'both' : 'policy') : fence.includes(t) ? 'fence' : 'none')
  const place: Record<string, number> = { policy: 186, both: 300, fence: 409 }
  return (
    <>
      <p className="try">Hand out tools with the policy and draw the fence. Only the overlap works.</p>
      <svg viewBox="0 0 600 260" role="img" aria-label={`The user can use: ${both.join(', ') || 'nothing'}`} style={{ width: '100%' }}>
        <circle cx="240" cy="142" r="112" className="s-shirt" opacity="0.3" />
        <circle cx="360" cy="142" r="112" className="s-orange" opacity="0.4" />
        <circle className="s-group" cx="360" cy="142" r="112" />
        <text className="s-text" x="150" y="24" style={{ fontSize: 21 }}>IAM policy</text>
        <text className="s-text" x="450" y="24" style={{ fontSize: 21 }}>Boundary</text>
        {TOOLS.map((t) => {
          const s = spot(t)
          if (s === 'none') return null
          const same = TOOLS.filter((o) => spot(o) === s)
          const x = place[s]
          return <text key={t} className="s-text" x={x} y={149 + (same.indexOf(t) - (same.length - 1) / 2) * 30} style={{ fontSize: 20 }}>{t}</text>
        })}
      </svg>
      <div className="choice" role="group" aria-label="IAM policy allows">
        <span className="choice-label">IAM policy allows</span>
        {TOOLS.map((t) => <button key={t} type="button" aria-pressed={policy.includes(t)} onClick={() => flip(policy, setPolicy, t)}>{t}</button>)}
      </div>
      <div className="choice" role="group" aria-label="Boundary allows">
        <span className="choice-label">Boundary allows</span>
        {TOOLS.map((t) => <button key={t} type="button" aria-pressed={fence.includes(t)} onClick={() => flip(fence, setFence, t)}>{t}</button>)}
      </div>
      <p className={`result ${both.length ? 'ok' : 'bad'}`} aria-live="polite">
        <b>The user can use: {both.join(', ') || 'nothing'}. </b>
        {policy.includes('IAM') && !fence.includes('IAM') ? 'The policy hands out IAM, but it lies outside the fence. The user cannot make themselves administrator.' : both.length === 0 ? 'The two circles share nothing. A boundary alone gives no permission.' : 'Each tool needs both a policy and room inside the fence.'}
      </p>
    </>
  )
}
