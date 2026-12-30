import { useState } from 'react'
import { Choice, Flow, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { compliant, HAPPENINGS, matches, TIMELINE, whereFound } from '../logic.ts'

/** Write a rule and see which happenings reach the target. */
export function PlugIt() {
  const [source, setSource] = useState('ec2')
  const [detail, setDetail] = useState('any')
  const hits = HAPPENINGS.filter((h) => matches(h, source, detail))
  const details = ['any', ...HAPPENINGS.filter((h) => source === 'any' || h.source === source).map((h) => h.detail)]
  const pick = (s: string) => { setSource(s); setDetail('any') }
  return (
    <>
      <p className="try">Write a rule. Only events that match the pattern are plugged into the target.</p>
      <Choice label="Source" value={source} onChange={pick} options={['any', 'ec2', 's3', 'signin'].map((v) => ({ value: v, label: v }))} />
      <Choice label="State" value={detail} onChange={setDetail} options={details.map((v) => ({ value: v, label: v }))} />
      <svg viewBox="0 0 460 232" role="img" aria-label={`${hits.length} of ${HAPPENINGS.length} events match`} style={{ width: '100%' }}>
        {HAPPENINGS.map((h, i) => {
          const on = hits.includes(h)
          return (
            <g key={h.what}>
              {on && <path d={`M246 ${26 + i * 45}C306 ${26 + i * 45} 300 112 346 112`} style={{ fill: 'none', stroke: 'var(--orange-text)', strokeWidth: 5 }} />}
              <rect x="6" y={7 + i * 45} width="240" height="38" rx="6" style={{ fill: on ? 'var(--orange)' : 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 1.5 }} />
              <text x="18" y={33 + i * 45} style={{ font: '600 20px var(--body)', fill: on ? 'var(--orange-ink)' : 'var(--ink)' }}>{h.what}</text>
            </g>
          )
        })}
        <rect x="346" y="66" width="110" height="102" rx="8" style={{ fill: 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 2 }} />
        <Glyph name="mail" x={374} y={76} size={54} /><text x="401" y="157" textAnchor="middle" style={{ font: '600 21px var(--head)', fill: 'var(--ink)' }}>SNS email</text>
      </svg>
      <p className={`result ${hits.length === HAPPENINGS.length ? 'bad' : 'ok'}`} aria-live="polite"><b>{hits.length} of {HAPPENINGS.length} events pass. </b>{hits.length === HAPPENINGS.length ? 'Without a pattern you get an email for everything.' : 'The other events are ignored and cost no email.'}</p>
    </>
  )
}

export function BridgeWays() {
  return (
    <Flow
      try="EventBridge starts work in three ways. Learn one example of each."
      choose="Started by"
      modes={[
        {
          label: 'The clock',
          nodes: [{ id: 'c', at: [0.2, 0], label: 'Every hour', icon: 'clock' }, { id: 'e', at: [1.5, 0], label: 'EventBridge', icon: 'balancer' }, { id: 'f', at: [2.8, 0], label: 'Lambda', icon: 'function' }],
          edges: [['c>e'], ['e>f']],
          steps: [
            { text: 'You write a schedule: every hour, or a cron expression such as 02:00 every night.', on: ['c', 'e', 'c>e'] },
            { text: 'EventBridge starts the function on time. No server waits for the clock.', on: ['e', 'f', 'e>f'], tone: 'ok' },
          ],
        },
        {
          label: 'An AWS event',
          nodes: [{ id: 'r', at: [0.2, 0], label: 'Root sign-in', icon: 'key' }, { id: 'e', at: [1.5, 0], label: 'EventBridge', icon: 'balancer' }, { id: 's', at: [2.8, 0], label: 'SNS email', icon: 'mail' }],
          edges: [['r>e'], ['e>s']],
          steps: [
            { text: 'Somebody signs in as root. That should almost never happen.', on: ['r', 'e', 'r>e'] },
            { text: 'The rule matches and SNS sends an email.', on: ['e', 's', 'e>s'], tone: 'ok' },
          ],
        },
        {
          label: 'Any API call',
          nodes: [
            { id: 'u', at: [0, 0], label: 'User', icon: 'user' }, { id: 'd', at: [1, 0], label: 'DeleteTable', icon: 'database' }, { id: 't', at: [2, 0], label: 'CloudTrail', icon: 'camera' }, { id: 'e', at: [3, 0], label: 'EventBridge', icon: 'balancer' }, { id: 's', at: [3, 1.2], label: 'SNS email', icon: 'mail' },
          ],
          edges: [['u>d'], ['d>t'], ['t>e'], ['e>s']],
          steps: [
            { text: 'A user deletes a DynamoDB table. Deleting is an API call.', on: ['u', 'd', 'u>d'] },
            { text: 'CloudTrail records the call, because deleting a table is a management event.', on: ['d', 't', 'd>t'] },
            { text: 'EventBridge sees the record. A rule waits for DeleteTable.', on: ['t', 'e', 't>e'] },
            { text: 'SNS tells the team. The same works for AssumeRole, or for a change to a security group.', on: ['e', 's', 'e>s'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu']

/** The bug on Tuesday, repaired by a replay. */
export function RewindTuesday() {
  const [archive, setArchive] = useState(false)
  const [step, setStep] = useState(0)
  const lost = step === 0 || (step >= 1 && !(step === 2 && archive))
  const label = ['Repair the bug', 'Replay Tuesday', 'Start again'][step]
  return (
    <>
      <p className="try">On Tuesday a bug lost all orders. Repair it with and without an archive.</p>
      <label className="check"><input type="checkbox" checked={archive} onChange={(e) => { setArchive(e.target.checked); setStep(0) }} /> The bus had an archive from the start</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
        {DAYS.map((d) => {
          const bad = d === 'Tue' && lost
          return (
            <div key={d} style={{ background: bad ? 'var(--bad-bg)' : 'var(--panel)', border: `2px solid ${bad ? 'var(--bad)' : 'var(--ok)'}`, borderRadius: 8, padding: 8, display: 'grid', justifyItems: 'center', fontSize: 14 }}>
              <svg viewBox="0 0 48 48" width="52" style={{ maxWidth: '100%', opacity: bad ? 0.35 : 1 }} aria-hidden="true"><Glyph name="box" /></svg>
              <b>{d}</b><span>{bad ? 'orders lost' : d === 'Tue' ? 'replayed' : 'done'}</span>
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--panel)', borderRadius: 8, padding: 10, opacity: archive ? 1 : 0.4 }}>
        <svg viewBox="0 0 48 48" width="44" aria-hidden="true"><Glyph name="camerafilm" /></svg><span><b>Archive. </b>{archive ? 'Holds the events of Mon, Tue, Wed and Thu.' : 'Empty. Nobody switched it on.'}</span>
      </div>
      <div className="row-buttons"><button type="button" className="primary" onClick={() => setStep((step + 1) % 3)}>{label}</button></div>
      <p className={`result ${step === 2 && archive ? 'ok' : step === 0 ? '' : lost ? 'bad' : 'ok'}`} aria-live="polite">
        {step === 0 ? 'The events of Tuesday reached a program with a bug.' : step === 1 ? <><b>The bug is gone, but the orders are still missing. </b>New events work. Old ones do not come back by themselves.</> : archive ? <><b>Tuesday happens again. </b>The archived events travel over the bus once more, and the repaired program handles them.</> : <><b>There is nothing to replay. </b>Only archived events can be sent again.</>}
      </p>
    </>
  )
}

const CALLS = [
  { time: '09:02', who: 'ana', call: 'DescribeInstances', kind: 'management', what: 'looked at a list' },
  { time: '09:15', who: 'ben', call: 'CreateSubnet', kind: 'management', what: 'made a subnet' },
  { time: '09:41', who: 'web-role', call: 'GetObject', kind: 'data', what: 'read plan.pdf' },
  { time: '09:44', who: 'cleo', call: 'DeleteSecurityGroup', kind: 'management', what: 'deleted a firewall' },
  { time: '09:50', who: 'ben', call: 'DeleteObject', kind: 'data', what: 'deleted plan.pdf' },
]
const CASES = {
  sg: { label: 'Who deleted the firewall?', call: 'DeleteSecurityGroup' },
  file: { label: 'Who deleted plan.pdf?', call: 'DeleteObject' },
} as const

/** Play the detective with the camera records. */
export function WhoDidIt() {
  const [c, setC] = useState<keyof typeof CASES>('sg')
  const [data, setData] = useState(false)
  const rows = CALLS.filter((r) => data || r.kind === 'management')
  const found = rows.find((r) => r.call === CASES[c].call)
  return (
    <>
      <p className="try">Solve both cases with the CloudTrail records. One of them needs a switch.</p>
      <Choice label="Case" value={c} onChange={setC} options={Object.entries(CASES).map(([value, v]) => ({ value: value as keyof typeof CASES, label: v.label }))} />
      <label className="check"><input type="checkbox" checked={data} onChange={(e) => setData(e.target.checked)} /> Data events were turned on</label>
      <div style={{ background: 'var(--panel)', borderRadius: 6, padding: '4px 12px', overflowX: 'auto' }}>
        <table aria-live="polite">
          <thead><tr><th>Time</th><th>Who</th><th>API call</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.time} style={r === found ? { background: 'var(--orange)', color: 'var(--orange-ink)', fontWeight: 700 } : undefined}><td>{r.time}</td><td>{r.who}</td><td>{r.call.replace(/([a-z])([A-Z])/g, '$1\u200b$2')}</td></tr>)}</tbody>
        </table>
      </div>
      <p className={`result ${found ? 'ok' : 'bad'}`} aria-live="polite">{found ? <><b>It was {found.who}, at {found.time}. </b>The record also holds the IP address and the program that was used.</> : <><b>No record. </b>Deleting a file in S3 is a data event. These are off by default, and you cannot turn them on for the past.</>}</p>
      <p className="note">Names and times are samples.</p>
    </>
  )
}

export function EventKinds() {
  return (
    <Sorter
      try="Does CloudTrail record it by default? Sort the calls."
      bins={[{ id: 'm', label: 'Management event', hint: 'On by default' }, { id: 'd', label: 'Data event', hint: 'Off by default' }]}
      items={[
        { name: 'CreateSubnet', does: 'Makes part of a network', bin: 'm', why: 'It changes the account.' },
        { name: 'GetObject', does: 'Reads a file in S3', bin: 'd', why: 'It touches the contents of a bucket.' },
        { name: 'AttachRolePolicy', does: 'Gives permissions to a role', bin: 'm', why: 'It changes IAM. This is one of the most important calls to watch.' },
        { name: 'Invoke', does: 'Runs a Lambda function', bin: 'd', why: 'It can happen millions of times a day.' },
        { name: 'PutItem', does: 'Writes a row in DynamoDB', bin: 'd', why: 'It touches the contents of a table.' },
        { name: 'DeleteTable', does: 'Removes a whole DynamoDB table', bin: 'm', why: 'It removes the resource, not a row in it.' },
        { name: 'StopInstances', does: 'Stops an EC2 server', bin: 'm', why: 'It works on the resource.' },
      ]}
    />
  )
}

/** How old is the event, and where is it still kept? */
export function TapeShelf() {
  const [days, setDays] = useState(30)
  const [kind, setKind] = useState<'management' | 'data'>('management')
  const [trail, setTrail] = useState(false)
  const f = whereFound(days, kind, trail)
  const place = (name: string, note: string, icon: string, on: boolean) => (
    <div className={on ? 'group in' : 'group'} style={{ justifyItems: 'center', textAlign: 'center' }}>
      <svg viewBox="0 0 48 48" width="60" style={{ opacity: on ? 1 : 0.3 }} aria-hidden="true"><Glyph name={icon} /></svg><b>{name}</b><span>{on ? 'The record is here' : note}</span>
    </div>
  )
  return (
    <>
      <p className="try">An auditor asks about an old API call. Move the age and see where the record still is.</p>
      <label className="slider"><span>The call was made {days} days ago</span><input type="range" min="1" max="730" value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
      <Choice label="It was a" value={kind} onChange={setKind} options={[{ value: 'management', label: 'Management event' }, { value: 'data', label: 'Data event' }]} />
      <label className="check"><input type="checkbox" checked={trail} onChange={(e) => setTrail(e.target.checked)} /> A trail has saved these events to S3 for years</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 10 }}>
        {place('Event history', kind === 'data' ? 'Never holds data events' : 'Older than 90 days', 'camerafilm', f.history)}
        {place('S3 bucket', 'No trail, no files', 'bucket', f.bucket)}
      </div>
      <p className={`result ${f.any ? 'ok' : 'bad'}`} aria-live="polite">{f.any ? <><b>Found. </b>{f.history ? 'Search it in the console, without any setup.' : 'Ask Athena with SQL, right on the bucket.'}</> : <><b>Gone. </b>Create a trail to S3 before you need it.</>}</p>
    </>
  )
}

const USUAL = [6, 8, 7, 5, 9, 7, 8, 6, 7, 8]

/** Insights learns what is normal. */
export function OddBurst() {
  const [burst, setBurst] = useState(8)
  const all = [...USUAL, burst]
  const mean = USUAL.reduce((a, b) => a + b, 0) / USUAL.length
  const odd = burst > mean * 3
  return (
    <>
      <p className="try">CloudTrail Insights knows a normal day. Raise the number of IAM changes in the last hour.</p>
      <svg viewBox="0 0 460 150" role="img" aria-label={`${burst} IAM changes in the last hour, normal is ${Math.round(mean)}`} style={{ width: '100%', background: 'var(--panel)', borderRadius: 8 }}>
        {all.map((v, i) => <rect key={i} x={14 + i * 40} y={136 - v * 1.95} width="28" height={v * 1.95} style={{ fill: i === 10 ? (odd ? '#e2483a' : 'var(--orange)') : '#1f6fae' }} />)}
        <path d={`M8 ${136 - mean * 1.95}h444`} style={{ stroke: 'var(--ink)', strokeWidth: 2, strokeDasharray: '7 5' }} />
        <text x="14" y={136 - mean * 1.95 - 24} style={{ font: '20px var(--body)', fill: 'var(--soft)' }}>normal level, learned by itself</text>
      </svg>
      <label className="slider"><span>{burst} IAM changes in the last hour</span><input type="range" min="1" max="65" value={burst} onChange={(e) => setBurst(Number(e.target.value))} /></label>
      <p className={`result ${odd ? 'bad' : 'ok'}`} aria-live="polite">{odd ? <><b>Unusual activity. </b>An Insights event appears in the console, is saved to S3, and EventBridge can alert you.</> : <><b>Normal. </b>Nothing is reported.</>}</p>
      <p className="note">Sample numbers. The real service calculates the limit itself.</p>
    </>
  )
}

/** The photo album of one security group. */
export function PhotoAlbum() {
  const [i, setI] = useState(2)
  const t = TIMELINE[i]
  const ok = compliant(t.open)
  return (
    <>
      <p className="try">Rule: port 22 (SSH) must not be open to the world. Turn the pages of the album.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 6 }}>
        {TIMELINE.map((x, k) => {
          const good = compliant(x.open)
          return <button key={x.day} type="button" aria-pressed={k === i} onClick={() => setI(k)} aria-label={`${x.day}, ${good ? 'compliant' : 'non-compliant'}`} style={{ padding: '8px 2px', borderWidth: 3, borderColor: good ? 'var(--ok)' : '#e2483a', background: k === i ? 'var(--ink)' : 'var(--panel)', color: k === i ? 'var(--bg)' : 'var(--ink)' }}>{x.day}</button>
        })}
      </div>
      <svg viewBox="0 0 460 130" role="img" aria-label={`Open ports on ${t.day}: ${t.open.join(', ')}`} style={{ width: '100%', background: 'var(--sky)', borderRadius: 8 }}>
        <Glyph name="globe" x={16} y={30} size={70} /><Glyph name="server" x={376} y={26} size={78} />
        <rect x="196" y="10" width="68" height="110" style={{ fill: '#e2483a' }} />
        {['443', '22'].map((port, k) => {
          const open = t.open.includes(port)
          return (
            <g key={port}>
              {open && <rect x="196" y={22 + k * 48} width="68" height="38" style={{ fill: 'var(--panel)' }} />}
              <text x="230" y={47 + k * 48} textAnchor="middle" style={{ font: '700 18px var(--head)', fill: open ? 'var(--ink)' : '#fff' }}>{port}</text>
              <path d={open ? `M96 ${41 + k * 48}h96M270 ${41 + k * 48}h94M352 ${33 + k * 48}l12 8-12 8` : `M96 ${41 + k * 48}h92`} style={{ fill: 'none', stroke: port === '22' && open ? '#b81f14' : '#10223a', strokeWidth: 4 }} />
            </g>
          )
        })}
      </svg>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{ok ? 'COMPLIANT. ' : 'NON_COMPLIANT. '}</b>{t.change}{t.who && ` by ${t.who}`}. {ok ? '' : 'Config marks the group and can report it. It did not stop the change.'}</p>
      <p className="note">The name of the person comes from CloudTrail. The timeline in Config links to it.</p>
    </>
  )
}

export function WatchTrailConfig() {
  return (
    <Sorter
      try="The big three. Who can answer each question?"
      bins={[{ id: 'w', label: 'CloudWatch', hint: 'How does it run?' }, { id: 't', label: 'CloudTrail', hint: 'Who did it?' }, { id: 'c', label: 'Config', hint: 'How is it set up?' }]}
      items={[
        { name: 'Is the CPU too high?', bin: 'w', why: 'A number over time is a metric.' },
        { name: 'Who stopped the server?', bin: 't', why: 'A person and an API call.' },
        { name: 'Are all disks encrypted?', bin: 'c', why: 'A setting checked against a rule.' },
        { name: 'What did the firewall allow last month?', bin: 'c', why: 'Settings over time are the photo album of Config.' },
        { name: 'How many 5xx errors does the load balancer send?', bin: 'w', why: 'Error rates are performance data.' },
        { name: 'From which IP address was the user created?', bin: 't', why: 'The record of the call has the address.' },
        { name: 'Send an email when a queue gets long', bin: 'w', why: 'A metric with an alarm.' },
        { name: 'Does every load balancer have a certificate?', bin: 'c', why: 'Compliance of a setting.' },
        { name: 'Which API calls did this role make?', bin: 't', why: 'Calls are recorded per identity.' },
      ]}
    />
  )
}

export function InspectAndRepair() {
  return (
    <Flow
      try="The inspector found a fault. See who repairs it, who is told, and why nobody was stopped."
      choose="Then"
      modes={[
        {
          label: 'Repair it',
          nodes: [
            { id: 'k', at: [0, 0], label: 'Old access\nkey', icon: 'key' }, { id: 'c', at: [1, 0], label: 'Config rule', icon: 'eye' }, { id: 's', at: [2, 0], label: 'SSM\nAutomation', icon: 'gear' }, { id: 'd', at: [3, 0], label: 'Key is off', icon: 'lock' },
          ],
          edges: [['k>c'], ['c>s'], ['s>d']],
          steps: [
            { text: 'The rule says: no key older than 90 days. Config marks this key as non-compliant.', on: ['k', 'c', 'k>c'] },
            { text: 'Automatic remediation starts an SSM Automation document. It is a ready recipe of steps.', on: ['c', 's', 'c>s'] },
            { text: 'The document switches the key off. If it fails, it can try again, for example 5 times.', on: ['s', 'd', 's>d'], tone: 'ok' },
          ],
        },
        {
          label: 'Tell someone',
          nodes: [
            { id: 'g', at: [0, 0.6], label: 'Firewall', icon: 'wall' }, { id: 'c', at: [1, 0.6], label: 'Config', icon: 'eye' }, { id: 'e', at: [2, 0], label: 'EventBridge', icon: 'balancer' }, { id: 'n', at: [2, 1.3], label: 'SNS', icon: 'topic' }, { id: 'u', at: [3, 0.6], label: 'Admin', icon: 'user' },
          ],
          edges: [['g>c'], ['c>e'], ['c>n'], ['e>u'], ['n>u']],
          steps: [
            { text: 'Only non-compliant resources: an EventBridge rule picks this event and starts Lambda, SNS or SQS.', on: ['g', 'c', 'e', 'u', 'g>c', 'c>e', 'e>u'], tone: 'ok' },
            { text: 'All changes: Config sends everything to an SNS topic. Filter it, or the inbox is full.', on: ['g', 'c', 'n', 'u', 'g>c', 'c>n', 'n>u'], tone: 'ok' },
          ],
        },
        {
          label: 'Stop it before',
          nodes: [
            { id: 'u', at: [0, 0.6], label: 'Developer', icon: 'user' }, { id: 'p', at: [1.4, 0], label: 'SCP or IAM', icon: 'shield' }, { id: 'c', at: [1.4, 1.3], label: 'Config', icon: 'eye' }, { id: 'b', at: [2.9, 0.6], label: 'Public\nbucket', icon: 'bucket' },
          ],
          edges: [['u>p'], ['p>b'], ['u>c'], ['c>b']],
          steps: [
            { text: 'With Config alone the bucket is created. The report comes afterwards.', on: ['u', 'c', 'b', 'u>c', 'c>b'], tone: 'bad' },
            { text: 'With a service control policy or an IAM deny, the call is refused. Nothing is created.', on: ['u', 'p', 'u>p'], off: ['p>b'], tone: 'ok' },
            { text: 'So read the verb. "Detect" or "report" is Config. "Prevent" or "must not be able to" is SCP or IAM.', on: ['p', 'c'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}
