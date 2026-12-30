import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'

const RULES = {
  ip: { label: 'Office only', key: 'aws:SourceIp', json: '"NotIpAddress": { "aws:SourceIp": "203.0.113.0/24" }', effect: 'Deny', say: 'Deny everything if the call does not come from the office.' },
  region: { label: 'Approved Region', key: 'aws:RequestedRegion', json: '"StringNotEquals": { "aws:RequestedRegion": "eu-west-1" }', effect: 'Deny', say: 'Deny if the call goes to any Region but eu-west-1.' },
  mfa: { label: 'MFA to stop', key: 'aws:MultiFactorAuthPresent', json: '"BoolIfExists": { "aws:MultiFactorAuthPresent": "false" }', effect: 'Deny', say: 'Deny if the person did not use a second factor.' },
  tag: { label: 'Own project', key: 'ec2:ResourceTag', json: '"StringEquals": { "ec2:ResourceTag/Project": "Data" }', effect: 'Allow', say: 'Allow only if the server carries the tag Project = Data.' },
  org: { label: 'Our organization', key: 'aws:PrincipalOrgID', json: '"StringNotEquals": { "aws:PrincipalOrgID": "o-ab12cd34ef" }', effect: 'Deny', say: 'Deny if the caller is not in our organization.' },
} as const
type Rule = keyof typeof RULES

/** The guard's desk: one rule, one caller, one answer. */
export function ConditionLab() {
  const [rule, setRule] = useState<Rule>('ip')
  const [facts, setFacts] = useState<Record<Rule, boolean>>({ ip: true, region: true, mfa: false, tag: true, org: true })
  const r = RULES[rule]
  const pass = facts[rule]
  const flip = (k: Rule) => (v: string) => setFacts({ ...facts, [k]: v === 'yes' })
  const ask = (k: Rule, label: string, yes: string, no: string) => (
    <Choice label={label} value={facts[k] ? 'yes' : 'no'} onChange={flip(k)} options={[{ value: 'yes', label: yes }, { value: 'no', label: no }]} />
  )
  return (
    <>
      <p className="try">Give the guard one rule. Then change the caller, who wants to stop a server.</p>
      <Choice label="Rule on the desk" value={rule} onChange={setRule} options={(Object.keys(RULES) as Rule[]).map((k) => ({ value: k, label: RULES[k].label }))} />
      <pre className={r.effect === 'Deny' ? 'stmt deny' : 'stmt'}>{`"Effect": "${r.effect}",\n"Condition": {\n  ${r.json}\n}`}</pre>
      <p><b>In words: </b>{r.say}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12, alignItems: 'start' }}>
        {ask('ip', 'Calls from', 'Office', 'Home')}
        {ask('region', 'Server is in', 'eu-west-1', 'us-east-1')}
        {ask('mfa', 'Signed in with MFA', 'Yes', 'No')}
        {ask('tag', 'Server has the tag', 'Data', 'Billing')}
        {ask('org', 'Account belongs to', 'Our org', 'A stranger')}
      </div>
      <p className={`result ${pass ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{pass ? 'The guard lets the call through. ' : 'The guard says no. '}</b>
        <code>{r.key}</code> {pass ? 'fits. The other facts do not matter to this rule.' : 'does not fit, whatever else is true about the caller.'}
      </p>
      <p className="note">The caller has an Allow from another policy in all the Deny examples. The address, ID and tag are samples. aws:PrincipalOrgID usually stands in a resource policy, such as the policy of a bucket.</p>
    </>
  )
}
