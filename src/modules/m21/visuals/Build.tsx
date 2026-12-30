import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { buildBucket, buildOrder, changeSet, PARTS, type RoleSetup, type StackPart } from '../logic.ts'

const INFO: Record<StackPart, { label: string; key: string; type: string; icon: string }> = {
  fw: { label: 'Security group', key: 'Firewall', type: 'AWS::EC2::SecurityGroup', icon: 'shield' },
  bucket: { label: 'Bucket', key: 'Files', type: 'AWS::S3::Bucket', icon: 'bucket' },
  db: { label: 'Database', key: 'Orders', type: 'AWS::RDS::DBInstance', icon: 'database' },
  web: { label: 'Server', key: 'Web', type: 'AWS::EC2::Instance', icon: 'server' },
  lb: { label: 'Load balancer', key: 'Door', type: 'AWS::ElasticLoadBalancingV2::LoadBalancer', icon: 'balancer' },
}
const names = (parts: StackPart[]) => parts.map((p) => INFO[p].label.toLowerCase()).join(', ')

/** Write a template, create the stack, change it, break it, delete it. */
export function StackLab() {
  const [template, setTemplate] = useState<StackPart[]>(['fw', 'web'])
  const [built, setBuilt] = useState<StackPart[]>([])
  const [typo, setTypo] = useState(false)
  const [said, setSaid] = useState<{ tone: 'ok' | 'bad' | ''; head: string; text: string } | null>(null)
  const change = changeSet(template, built)
  const differs = change.add.length + change.remove.length > 0
  const waves = buildOrder(built)
  const floors = waves.flatMap((wave, i) => wave.map((p) => ({ p, step: i + 1 })))
  const toggle = (p: StackPart) => { setTemplate(PARTS.filter((x) => (x === p ? !template.includes(p) : template.includes(x)))); setSaid(null) }
  const run = () => {
    if (typo) {
      setSaid({ tone: 'bad', head: 'Rollback. ', text: built.length ? 'The update failed, so CloudFormation returned to the last working stack.' : 'One resource failed, so CloudFormation removed the others again. You never keep half a building.' })
      return
    }
    const steps = buildOrder(template).length
    setSaid({ tone: 'ok', head: built.length ? 'Updated. ' : 'Built. ', text: built.length ? 'Only the difference was touched. Everything else kept running.' : `${template.length} resources in ${steps} ${steps === 1 ? 'step' : 'steps'}. You never told it the order.` })
    setBuilt(template)
  }
  return (
    <>
      <p className="try">Write the blueprint, then let the crane build.</p>
      <div className="choice" role="group" aria-label="In the template">
        <span className="choice-label">In the template</span>
        {PARTS.map((p) => <button key={p} type="button" aria-pressed={template.includes(p)} onClick={() => toggle(p)}>{INFO[p].label}</button>)}
      </div>
      {/* The invisible space after :: lets long type names break there on a phone. */}
      <pre className={`stmt${typo ? ' deny' : ''}`}>{`Resources:\n${template.map((p, i) => `  ${INFO[p].key}: { Type: ${typo && i === template.length - 1 ? INFO[p].type.slice(0, -2) : INFO[p].type} }`).join('\n') || '  # nothing yet'}`.replaceAll('::', '::\u200b')}</pre>
      <label className="check"><input id="cfn-typo" type="checkbox" checked={typo} onChange={(e) => { setTypo(e.target.checked); setSaid(null) }} /> Put a typing mistake into the last line</label>
      <svg viewBox="0 0 440 262" role="img" aria-label={built.length ? `The stack has ${built.length} floors: ${names(floors.map((f) => f.p))}` : 'Empty building site'} style={{ width: '100%', maxWidth: 480 }}>
        <path className="s-orange" d="M20 10h14v242H20zM8 10h250v10H8zM20 10l7-9 7 9z" />
        <path d="M236 20v14" stroke="var(--ink)" strokeWidth="3" />
        <rect className="s-steel" x="0" y="250" width="440" height="8" />
        {floors.length === 0 && <text className="s-text s-left" x="150" y="150">Empty site</text>}
        {floors.map(({ p, step }, i) => (
          <g key={p} transform={`translate(110 ${206 - i * 43})`}>
            <rect className="s-paper s-edge" width="236" height="42" />
            <Glyph name={INFO[p].icon} x={10} y={5} size={32} />
            <text className="s-text s-on-paper s-left" x="54" y="27">{INFO[p].label}</text>
            <text className="s-text s-small s-left" x="250" y="27">Step {step}</text>
          </g>
        ))}
      </svg>
      {built.length > 0 && differs && !said && <p className="result" aria-live="polite"><b>Change set. </b>{[change.add.length && `Add: ${names(change.add)}.`, change.remove.length && `Remove: ${names(change.remove)}.`].filter(Boolean).join(' ')} Nothing has happened yet.</p>}
      {said && <p className={`result ${said.tone}`} aria-live="polite"><b>{said.head}</b>{said.text}</p>}
      <div className="row-buttons">
        <button type="button" className="primary" disabled={!template.length || !differs} onClick={run}>{built.length ? 'Update the stack' : 'Create the stack'}</button>
        <button type="button" disabled={!built.length} onClick={() => { setBuilt([]); setSaid({ tone: '', head: 'Deleted. ', text: 'The whole stack is gone. DeletionPolicy decides about the data: Retain keeps a resource, Snapshot saves a copy first. An RDS database gets a last snapshot by default.' }) }}>Delete the stack</button>
      </div>
    </>
  )
}

const ROLE_TEXT = {
  ok: ['It works. ', 'CloudFormation builds the bucket with the rights of the role. The user never had a right on S3.'],
  own: ['It works, but. ', 'The user can now also create buckets by hand, without the template.'],
  'no-stack': ['Denied. ', 'The user may not start CloudFormation at all.'],
  'no-pass': ['Denied. ', 'The user may start a stack, but may not hand over the role. iam:PassRole is missing.'],
  'role-weak': ['The stack fails. ', 'CloudFormation works with the role, and the role has no right on S3. Rights of the user do not help here.'],
  'user-weak': ['The stack fails. ', 'Without a service role, CloudFormation may only do what the user may do.'],
} as const

/** Whose permissions does CloudFormation use? */
export function PassRoleLab() {
  const [s, setS] = useState<RoleSetup>({ stack: true, withRole: true, pass: false, roleS3: true, userS3: false })
  const result = buildBucket(s)
  const good = result === 'ok' && s.withRole
  const [head, text] = ROLE_TEXT[result === 'ok' && !s.withRole ? 'own' : result]
  const starts = result !== 'no-stack' && result !== 'no-pass'
  const box = (key: 'stack' | 'pass' | 'roleS3' | 'userS3', label: string) => (
    <label className="check"><input id={`role-${key}`} type="checkbox" checked={s[key]} onChange={(e) => setS({ ...s, [key]: e.target.checked })} /> {label}</label>
  )
  return (
    <>
      <p className="try">The engineer may start the crane, but must never touch S3. Make it work.</p>
      <Choice label="CloudFormation works with" value={s.withRole ? 'role' : 'user'} onChange={(v) => setS({ ...s, withRole: v === 'role' })} options={[{ value: 'user', label: 'Rights of the user' }, { value: 'role', label: 'A service role' }]} />
      <div>
        {box('stack', 'User: may create stacks')}
        {box('userS3', 'User: may create S3 buckets')}
        {s.withRole && box('pass', 'User: may pass the role (iam:PassRole)')}
        {s.withRole && box('roleS3', 'Role: may create S3 buckets')}
      </div>
      <svg className="flow" viewBox="0 0 600 190" role="img" aria-label={`${head}${text}`}>
        {s.withRole && (
          <g>
            <path className="s-arrow on" style={{ opacity: s.pass ? 1 : 0.25 }} d="M108 92C130 40 170 34 236 34m-13-8l13 8-13 8" />
            <Glyph name="badge" x={248} y={8} size={48} />
            <text className="s-text s-left" x="306" y="39" style={{ fontSize: 21 }}>Service role</text>
            <path className="s-arrow on" style={{ opacity: starts ? 1 : 0.25 }} d="M272 60v24m-8-9l8 9 8-9" />
          </g>
        )}
        <Glyph name="user" x={52} y={92} size={56} />
        <text className="s-text" x="80" y="174" style={{ fontSize: 21 }}>Engineer</text>
        <path className="s-arrow on" style={{ opacity: s.stack ? 1 : 0.25 }} d="M122 122h108m-13-8l13 8-13 8" />
        <Glyph name="file" x={244} y={92} size={56} />
        <text className="s-text" x="272" y="174" style={{ fontSize: 21 }}>CloudFormation</text>
        <path className="s-arrow on" style={{ opacity: result === 'ok' ? 1 : 0.25 }} d="M316 122h146m-13-8l13 8-13 8" />
        <g opacity={result === 'ok' ? 1 : 0.3}><Glyph name="bucket" x={478} y={92} size={56} /></g>
        <text className="s-text" x="506" y="174" style={{ fontSize: 21 }}>Bucket</text>
        {result === 'no-stack' && <path className="cross" d="M164 110l24 24m0-24l-24 24" />}
        {result === 'no-pass' && <path className="cross" d="M144 34l24 24m0-24l-24 24" />}
        {(result === 'role-weak' || result === 'user-weak') && <path className="cross" d="M376 110l24 24m0-24l-24 24" />}
      </svg>
      <p className={`result ${good ? 'ok' : 'bad'}`} aria-live="polite"><b>{head}</b>{text}</p>
    </>
  )
}
