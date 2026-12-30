import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { levelVerdict, scpAccess, SCPS, type Scp, type Service } from '../logic.ts'

type Node = 'root' | 'sandbox' | 'workloads' | 'mgmt' | 'play' | 'shop'
const NODES: Record<Node, { name: string; kind: string; box: [number, number]; parent?: Node }> = {
  root: { name: 'Root', kind: 'whole organization', box: [250, 4] },
  mgmt: { name: 'Management', kind: 'account', box: [82, 120], parent: 'root' },
  sandbox: { name: 'Sandbox', kind: 'OU', box: [250, 120], parent: 'root' },
  workloads: { name: 'Workloads', kind: 'OU', box: [418, 120], parent: 'root' },
  play: { name: 'Play', kind: 'account', box: [250, 236], parent: 'sandbox' },
  shop: { name: 'Shop', kind: 'account', box: [418, 236], parent: 'workloads' },
}
const CHOICES: Record<string, Scp[]> = { full: ['full'], s3: ['full', 'deny-s3'], ec2: ['full', 'deny-ec2'], only: ['only-ec2'] }
const LABEL: Record<string, string> = { full: 'Everything', s3: 'Deny S3', ec2: 'Deny EC2', only: 'Only EC2' }
const NAMES: Record<Service, string> = { s3: 'S3', ec2: 'EC2', athena: 'Athena' }

const pathTo = (n: Node): Node[] => (NODES[n].parent ? [...pathTo(NODES[n].parent), n] : [n])

export function ScpTree() {
  const [scp, setScp] = useState<Record<Node, string>>({ root: 'full', mgmt: 'full', sandbox: 's3', workloads: 'only', play: 'full', shop: 'full' })
  const [edit, setEdit] = useState<Node>('sandbox')
  const [account, setAccount] = useState<'mgmt' | 'play' | 'shop'>('play')
  const [service, setService] = useState<Service>('s3')
  const [iam, setIam] = useState(true)
  const path = pathTo(account)
  const r = scpAccess(path.map((n) => CHOICES[scp[n]]), service, account === 'mgmt', iam)
  const at = r.at === undefined ? '' : NODES[path[r.at]].name
  return (
    <>
      <p className="try">Change the SCP on any level. Then ask whether an account can use a service.</p>
      <svg viewBox="0 0 500 320" role="img" aria-label={`Tree of the organization. ${NODES[account].name} asks for ${NAMES[service]}: ${r.allowed ? 'allowed' : 'denied'}`} style={{ width: '100%', maxWidth: 580 }}>
        {(Object.keys(NODES) as Node[]).filter((n) => NODES[n].parent).map((n) => {
          const [x, y] = NODES[n].box
          const [px, py] = NODES[NODES[n].parent!].box
          return <path key={n} className={`s-arrow${path.includes(n) ? ' on' : ''}`} d={`M${px} ${py + 80}V${y - 18}H${x}V${y}`} />
        })}
        {(Object.keys(NODES) as Node[]).map((n) => {
          const { name, kind, box: [x, y] } = NODES[n]
          const on = path.includes(n)
          const verdict = levelVerdict(CHOICES[scp[n]], service)
          const blocked = on && account !== 'mgmt' && verdict !== 'allow'
          return (
            <g key={n} opacity={on ? 1 : 0.6}>
              <rect className="s-paper s-edge" x={x - 79} y={y} width="158" height="80" rx="8" />
              <rect className={blocked ? 's-red' : on ? 's-orange' : 's-steel'} x={x - 79} y={y} width="11" height="80" rx="4" />
              <text className="s-text s-on-paper" x={x + 5} y={y + 24}>{name}</text>
              <text className="s-text s-small s-on-paper" x={x + 5} y={y + 46} style={{ fontWeight: 400 }}>{kind}</text>
              <text className="s-text s-on-paper" x={x + 5} y={y + 69}>{n === 'mgmt' ? 'no SCP applies' : LABEL[scp[n]]}</text>
            </g>
          )
        })}
      </svg>
      <Choice label="Change the SCP on" value={edit} onChange={setEdit} options={(['root', 'sandbox', 'workloads', 'play', 'shop'] as Node[]).map((n) => ({ value: n, label: NODES[n].name }))} />
      <Choice label={`SCP on ${NODES[edit].name}`} value={scp[edit]} onChange={(v) => setScp({ ...scp, [edit]: v })} options={Object.keys(CHOICES).map((k) => ({ value: k, label: LABEL[k] }))} />
      <Choice label="Who asks?" value={account} onChange={setAccount} options={[{ value: 'mgmt', label: 'Management' }, { value: 'play', label: 'Play' }, { value: 'shop', label: 'Shop' }]} />
      <Choice label="For which service?" value={service} onChange={setService} options={(Object.keys(NAMES) as Service[]).map((s) => ({ value: s, label: NAMES[s] }))} />
      <label className="check"><input id="scp-iam" type="checkbox" checked={iam} onChange={(e) => setIam(e.target.checked)} /> The user has an IAM policy that allows it</label>
      <p className={`result ${r.allowed ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{NODES[account].name}, {NAMES[service]}: {r.allowed ? 'allowed. ' : 'denied. '}</b>
        {r.reason === 'management' && 'SCPs never touch the management account, whatever you attach.'}
        {r.reason === 'ok' && 'Every level allows it, and an IAM policy gives the permission.'}
        {r.reason === 'no-iam' && 'The ceiling is no problem. But no IAM policy gives the permission, and an SCP never does.'}
        {r.reason === 'deny' && `The Deny on ${at} counts for everybody there, even administrators.`}
        {r.reason === 'missing' && `${at} does not allow ${NAMES[service]}. One silent level is enough to block it.`}
      </p>
      <p className="note">"Deny S3" means {SCPS.full.name} plus a Deny, which is how a blocklist is built.</p>
    </>
  )
}

const LIST = ['S3', 'EC2', 'RDS', 'Redshift', 'A brand-new service'] as const

export function ListStrategy() {
  const [mode, setMode] = useState<'block' | 'allow'>('block')
  const [marked, setMarked] = useState<string[]>(['Redshift'])
  const usable = LIST.filter((s) => (mode === 'block' ? !marked.includes(s) : marked.includes(s)))
  const named = marked.includes('A brand-new service')
  return (
    <>
      <p className="try">Two ways to write SCPs. Switch between them and watch the brand-new service.</p>
      <Choice label="Strategy" value={mode} onChange={(m) => { setMode(m); setMarked(m === 'block' ? ['Redshift'] : ['S3', 'EC2']) }} options={[{ value: 'block', label: 'Blocklist' }, { value: 'allow', label: 'Allowlist' }]} />
      <div className="choice" role="group" aria-label="Services on your list">
        <span className="choice-label">{mode === 'block' ? 'FullAWSAccess stays. Add a Deny for:' : 'FullAWSAccess is removed. Add an Allow for:'}</span>
        {LIST.map((s) => <button key={s} type="button" aria-pressed={marked.includes(s)} onClick={() => setMarked(marked.includes(s) ? marked.filter((m) => m !== s) : [...marked, s])}>{s}</button>)}
      </div>
      <ul className="gates" aria-live="polite" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))' }}>
        {LIST.map((s) => <li key={s} className={usable.includes(s) ? 'hit ok' : 'skipped'}><span>{s}</span><b>{usable.includes(s) ? 'Can be used' : 'Blocked'}</b></li>)}
      </ul>
      <p className="result">
        <b>{named ? (mode === 'block' ? 'You blocked the new service by name. ' : 'You allowed the new service by name. ') : mode === 'block' ? 'New services open by themselves. ' : 'New services stay closed. '}</b>
        {mode === 'block' ? 'A blocklist is less work and is the usual start.' : 'An allowlist is stricter and needs care. The exam words are "only approved services".'}
      </p>
    </>
  )
}
