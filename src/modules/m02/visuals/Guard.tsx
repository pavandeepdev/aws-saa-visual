import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Chooser, Flow, Sorter } from '../../../engine/kit/index.ts'
import { knock, type Rule, type Visit } from '../logic.ts'

const VISITS: Record<string, { label: string; visit: Visit }> = {
  web: { label: 'Customer opens the website', visit: { port: 80, from: 'internet' } },
  admin: { label: 'Admin in the office uses SSH', visit: { port: 22, from: 'office' } },
  thief: { label: 'Stranger tries SSH', visit: { port: 22, from: 'internet' } },
}
const RULES: { id: string; label: string; rule: Rule }[] = [
  { id: 'web', label: 'Port 80 from anywhere', rule: { port: 80, from: 'anywhere' } },
  { id: 'office', label: 'Port 22 from the office', rule: { port: 22, from: 'office' } },
  { id: 'open', label: 'Port 22 from anywhere', rule: { port: 22, from: 'anywhere' } },
]

/** Write the guard's list, then send visitors. */
export function VisitorList() {
  const [on, setOn] = useState<string[]>([])
  const [who, setWho] = useState('web')
  const [app, setApp] = useState(true)
  const { visit } = VISITS[who]
  const result = knock(RULES.filter((r) => on.includes(r.id)).map((r) => r.rule), visit, app || visit.port === 22)
  const bad = who === 'thief' && result === 'works'
  const x = result === 'timeout' ? 205 : result === 'refused' ? 372 : 418
  return (
    <>
      <p className="try">The list starts empty. Add rules until the customer and the admin get in, and the stranger does not.</p>
      <div className="choice" role="group" aria-label="Inbound rules on the list">
        <span className="choice-label">Inbound rules on the list</span>
        {RULES.map((r) => <button key={r.id} type="button" aria-pressed={on.includes(r.id)} onClick={() => setOn(on.includes(r.id) ? on.filter((i) => i !== r.id) : [...on, r.id])}>{r.label}</button>)}
      </div>
      <Choice label="Who comes" value={who} onChange={setWho} options={Object.entries(VISITS).map(([value, v]) => ({ value, label: v.label }))} />
      <label className="check"><input id="app-running" type="checkbox" checked={app} onChange={(e) => setApp(e.target.checked)} /> The website program is running</label>
      <svg className="role-art" viewBox="0 0 600 200" role="img" aria-label={`Result: ${result}`}>
        <rect className="s-ground" y="166" width="600" height="34" />
        {/* Guard */}
        <g transform="translate(262 92) scale(1.45)">
          <path className="s-ink" d="M-20 52V38c0-16 8-22 20-22s20 6 20 22v14z" />
          <circle className="s-skin" cx="0" cy="2" r="12" />
          <path className="s-shirt" d="M-14-3q14-18 28 0l6 1v4h-34z" />
        </g>
        <text className="s-text" x="262" y="190">Security group</text>
        {/* Server */}
        <rect className="s-steel" x="430" y="30" width="130" height="136" rx="6" />
        {[42, 70, 98, 126].map((y) => <rect key={y} className="s-ink" x="440" y={y} width="110" height="21" />)}
        {[42, 70, 98, 126].map((y) => <circle key={y} className={app ? 's-orange' : 's-steel'} cx="538" cy={y + 10.5} r="5" />)}
        <text className="s-text" x="495" y="190">Server</text>
        <path className="s-arrow on" d={`M90 120H${x}m-14-10l14 10-14 10`} style={{ stroke: result === 'works' ? undefined : '#e2483a' }} />
        {result === 'timeout' && <path style={{ stroke: '#e2483a', strokeWidth: 7 }} d="M208 104v32" />}
        <g transform="translate(52 110)">
          <path className={who === 'thief' ? 's-ink' : who === 'admin' ? 's-orange' : 's-shirt'} d="M-26 56c0-26 10-36 26-36s26 10 26 36z" />
          <circle className="s-skin" cx="0" cy="4" r="15" />
          {who === 'thief' && <path className="s-ink" d="M-15 0h30v8h-30zM-16-2c0-12 7-16 16-16s16 4 16 16z" />}
          {who !== 'thief' && <path className="s-ink" d="M-15 2c0-12 6-18 15-18s15 6 15 18c-7-1-11-5-14-9-4 5-9 8-16 9z" />}
        </g>
        <text className="s-text" x="300" y="26" style={{ textAnchor: 'middle' }}>Port {visit.port}, from {visit.from === 'office' ? 'the office' : 'the internet'}</text>
      </svg>
      <p className={`result ${result === 'works' && !bad ? 'ok' : result === 'timeout' && who === 'thief' ? 'ok' : 'bad'}`} aria-live="polite">
        {bad ? <><b>The stranger reaches the login. </b>Port 22 is open to the whole internet. Allow only the office.</>
          : result === 'works' ? <><b>Gets in. </b>One rule matches the port and the source. The reply may leave without its own rule, because security groups are stateful: they remember.</>
            : result === 'refused' ? <><b>Connection refused. </b>The guard let the visitor pass, but no program listens at this port. The problem is the application, not the security group.</>
              : <><b>Timeout. </b>No rule allows this, so the guard ignores the visitor. {who === 'thief' ? 'That is what you want here.' : 'The visitor waits and gives up. The server never notices.'}</>}
      </p>
    </>
  )
}

/** Naming a group as the source instead of an address. */
export function GroupAsSource() {
  const nodes = [
    { id: 'user', at: [0, 0.75] as [number, number], label: 'Customer', icon: 'user' },
    { id: 'web1', at: [1.45, 0.25] as [number, number], label: 'Web 1', icon: 'server' },
    { id: 'web2', at: [1.45, 1.4] as [number, number], label: 'Web 2', icon: 'server' },
    { id: 'db', at: [3, 0.75] as [number, number], label: 'Database', icon: 'database' },
  ]
  const groups = [
    { label: 'Group "web"', box: [1.35, 0, 1.2, 2.55] as [number, number, number, number] },
    { label: 'Group "db"', box: [2.85, 0.45, 1.15, 1.4] as [number, number, number, number] },
  ]
  const edges: [string, string?][] = [['user>web1'], ['user>web2'], ['web1>db'], ['web2>db']]
  return <Flow try="The database must accept only the web servers. Compare the two ways to write that rule." choose="Source in the rule" modes={[
    {
      label: 'Their IP addresses', nodes, groups, edges, steps: [
        { text: 'The rule on the database lists two IP addresses, one for each web server. Both get in.', on: ['web1', 'web2', 'db', 'web1>db', 'web2>db'], tone: 'ok' },
        { text: 'Web 2 fails and is replaced. The new server has a new address, and the list does not know it.', on: ['web1', 'db', 'web1>db', 'web2'], off: ['web2>db'], tone: 'bad' },
        { text: 'Somebody has to edit the rule each time. That is the wrong answer when servers come and go.', on: ['web1', 'web2'], off: ['web2>db'], tone: 'bad' },
      ],
    },
    {
      label: 'The group "web"', nodes, groups, edges, steps: [
        { text: 'The rule says: allow the group "web". Every server that carries this group gets in.', on: ['web1', 'web2', 'db', 'web1>db', 'web2>db'], tone: 'ok' },
        { text: 'Web 2 is replaced. The new one also carries the group, so the database accepts it at once.', on: ['web2', 'db', 'web2>db'], tone: 'ok' },
        { text: 'The customer cannot reach the database, because the customer carries no group. Nobody edited a rule.', on: ['user', 'web1', 'user>web1', 'web1>db', 'db'], tone: 'ok' },
      ],
    },
  ]} />
}

export function KnockAtTheGate() {
  return <Sorter try="A visitor arrives. Send them to the right gate." items={[
    { name: 'Browser, normal website', does: 'HTTP', bin: '80', why: 'HTTP uses 80. The traffic is not encrypted.' },
    { name: 'Browser, page with a lock', does: 'HTTPS', bin: '443', why: 'The s stands for secure. 443.' },
    { name: 'Admin of a Linux server', does: 'SSH', bin: '22', why: 'SSH uses 22.' },
    { name: 'Admin of a Windows server', does: 'Remote Desktop (RDP)', bin: '3389', why: 'The longest number belongs to Windows.' },
    { name: 'Safe file copy', does: 'SFTP', bin: '22', why: 'The trap. SFTP travels inside SSH, so it is 22 as well. Plain FTP would be 21.' },
    { name: 'EC2 Instance Connect', does: 'command line in the browser', bin: '22', why: 'It runs in a browser but still speaks SSH, so port 22 must be open.' },
  ]} bins={[{ id: '22', label: '22' }, { id: '80', label: '80' }, { id: '443', label: '443' }, { id: '3389', label: '3389' }]} />
}

export function WhichLogin() {
  return <Chooser try="You need to work on a server. Answer these questions, as you would for an exam story." start="a" tree={{
    a: { ask: 'May an inbound port be open?', options: [{ label: 'No, the security team forbids it', go: 'ssm' }, { label: 'Yes, for our office', go: 'os' }] },
    os: { ask: 'Which system runs on the server?', options: [{ label: 'Windows', go: 'rdp' }, { label: 'Linux', go: 'key' }] },
    key: { ask: 'Do you want to keep and protect a key file?', options: [{ label: 'Yes, we have one', go: 'ssh' }, { label: 'No, use the browser', go: 'eic' }] },
    ssm: { answer: 'Session Manager', why: 'Part of AWS Systems Manager. The server connects outwards, so nothing inbound is open. Sessions can be logged.', clue: 'no inbound ports, no bastion, no SSH keys, audit the sessions' },
    rdp: { answer: 'Remote Desktop, port 3389', why: 'Allow 3389 only from the office address.', clue: 'Windows, graphical desktop' },
    ssh: { answer: 'SSH, port 22', why: 'Your key file proves who you are. Allow 22 only from the office address. On old Windows laptops the free tool PuTTY does the same.', clue: 'key pair, Linux, port 22' },
    eic: { answer: 'EC2 Instance Connect', why: 'AWS places a key on the server that is valid for one minute, and opens the command line in your browser. Port 22 must be open for it.', clue: 'browser, temporary key, no key file to manage' },
  }} />
}
