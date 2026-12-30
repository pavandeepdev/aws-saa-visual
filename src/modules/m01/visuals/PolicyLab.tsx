import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { evaluate, type Statement } from '../logic.ts'

const BUCKET = 'arn:aws:s3:::photos/*'
const ALLOW: Statement = { Effect: 'Allow', Action: 's3:*', Resource: BUCKET }
const DENY: Statement = { Effect: 'Deny', Action: 's3:DeleteObject', Resource: BUCKET }
const REQUESTS = {
  read: { label: 'Read a photo', action: 's3:GetObject', resource: 'arn:aws:s3:::photos/cat.jpg' },
  delete: { label: 'Delete a photo', action: 's3:DeleteObject', resource: 'arn:aws:s3:::photos/cat.jpg' },
  server: { label: 'Start a server', action: 'ec2:StartInstances', resource: 'arn:aws:ec2:us-east-1:111122223333:instance/i-0abc' },
}

function StatementView({ s }: { s: Statement }) {
  return (
    <pre className={s.Effect === 'Deny' ? 'stmt deny' : 'stmt'}>
      {'{\n'}
      <span className="ear"><b>E</b>{`  "Effect": "${s.Effect}",\n`}</span>
      <span className="ear"><b>A</b>{`  "Action": "${s.Action}",\n`}</span>
      <span className="ear"><b>R</b>{`  "Resource": "${s.Resource}"\n`}</span>
      {'}'}
    </pre>
  )
}

export function PolicyLab() {
  const [allow, setAllow] = useState(true)
  const [deny, setDeny] = useState(true)
  const [req, setReq] = useState<keyof typeof REQUESTS>('delete')
  const statements = [...(allow ? [ALLOW] : []), ...(deny ? [DENY] : [])]
  const verdict = evaluate(statements, REQUESTS[req].action, REQUESTS[req].resource)
  const steps = [
    { q: 'Does a Deny match?', yes: 'Denied. Stop here', hit: verdict === 'explicit-deny', reached: true, bad: true },
    { q: 'Does an Allow match?', yes: 'Allowed', hit: verdict === 'allow', reached: verdict !== 'explicit-deny', bad: false },
    { q: 'Nothing matched', yes: 'Denied by default', hit: verdict === 'default-deny', reached: verdict === 'default-deny', bad: true },
  ]
  return (
    <>
      <p className="try">Attach or remove the two rules, then send a request.</p>
      <div className="lab">
        <div>
          <label className="check"><input id="attach-allow" type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} /> Allow everything on photos</label>
          {allow && <StatementView s={ALLOW} />}
          <label className="check"><input id="attach-deny" type="checkbox" checked={deny} onChange={(e) => setDeny(e.target.checked)} /> Deny deleting photos</label>
          {deny && <StatementView s={DENY} />}
        </div>
        <div>
          <Choice label="Request" value={req} onChange={setReq} options={Object.entries(REQUESTS).map(([value, r]) => ({ value: value as keyof typeof REQUESTS, label: r.label }))} />
          <p className="note"><code>{REQUESTS[req].action}</code></p>
          <ol className="gates" aria-live="polite">
            {steps.map((s) => (
              <li key={s.q} className={`${s.reached ? '' : 'skipped'}${s.hit ? (s.bad ? ' hit bad' : ' hit ok') : ''}`}>
                <span>{s.q}</span>
                <b>{s.hit ? s.yes : s.reached ? 'No. Go on' : 'Not reached'}</b>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  )
}
