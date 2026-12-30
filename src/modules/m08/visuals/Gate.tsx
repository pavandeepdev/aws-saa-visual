import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { access, type Access, type Caller, type Rules } from '../logic.ts'

const WHO: Record<Caller, { label: string; icon: string; iam: string }> = {
  colleague: { label: 'A user or role in your account', icon: 'user', iam: 'IAM policy allows it' },
  partner: { label: 'A user in another account', icon: 'users', iam: 'IAM policy in their account allows it' },
  stranger: { label: 'Anyone on the internet', icon: 'globe', iam: '' },
}
const SAY: Record<Access, { ok: boolean; head: string; text: string }> = {
  deny: { ok: false, head: 'Refused by a Deny.', text: 'One Deny beats every Allow.' },
  blocked: { ok: false, head: 'The shutter is down.', text: 'The bucket policy opens the bucket to everybody, but Block Public Access overrides it.' },
  allow: { ok: true, head: 'Access allowed.', text: 'The rules say yes and nothing says no.' },
  'needs-both': { ok: false, head: 'Half open.', text: 'Between two accounts, both sides must allow. Turn on the other one.' },
  'default-deny': { ok: false, head: 'Refused.', text: 'No rule lets this caller in. S3 starts from no.' },
}

/** Set the rules and see whether the gate opens. */
export function Gate() {
  const [who, setWho] = useState<Caller>('partner')
  const [r, setR] = useState<Rules>({ iam: true, bucket: false, deny: false, blockPublic: true })
  const verdict = access(who, r)
  const say = SAY[verdict]
  const row = (key: keyof Rules, label: string) => (
    <label className="check" key={key}><input type="checkbox" checked={r[key]} onChange={(e) => setR({ ...r, [key]: e.target.checked })} /> {label}</label>
  )
  const why = verdict === 'allow' && who === 'colleague' ? 'Inside one account, one Allow from either side is enough.' : verdict === 'allow' && who === 'partner' ? 'Both accounts said yes.' : say.text
  return (
    <>
      <p className="try">Pick a visitor, then change the rules until the gate opens.</p>
      <Choice label="Who wants to read a file" value={who} onChange={setWho} options={(Object.keys(WHO) as Caller[]).map((w) => ({ value: w, label: WHO[w].label }))} />
      <svg className="role-art" viewBox="0 0 600 190" role="img" aria-label={say.head}>
        <rect className="s-ground" y="160" width="600" height="30" />
        <Glyph name={WHO[who].icon} x={30} y={74} size={86} />
        <rect className="s-ink" x="252" y="24" width="14" height="136" />
        <rect className="s-ink" x="374" y="24" width="14" height="136" />
        <rect className="s-orange" x="244" y="14" width="152" height="22" rx="3" />
        <text className="s-text s-small s-on-orange" x="320" y="31">my-bucket</text>
        {say.ok
          ? <path className="s-steel" d="M266 36h108v8H266z" />
          : verdict === 'blocked'
            ? <>{[40, 62, 84, 106, 128].map((y) => <rect key={y} className="s-steel" x="266" y={y} width="108" height="18" />)}</>
            : <>{[272, 292, 312, 332, 352].map((x) => <rect key={x} className="s-steel" x={x} y="44" width="8" height="116" />)}<path className="s-steel" d="M266 64h108v8H266zM266 134h108v8H266z" /></>}
        <path className={`s-arrow${say.ok ? ' on' : ''}`} d={say.ok ? 'M140 118h304m-16-10l16 10-16 10' : 'M140 118h86m-16-10l16 10-16 10'} />
        <Glyph name="bucket" x={456} y={62} size={100} />
      </svg>
      <div>
        {who !== 'stranger' && row('iam', WHO[who].iam)}
        {row('bucket', who === 'stranger' ? 'Bucket policy allows everybody (Principal *)' : 'Bucket policy allows this caller')}
        {who === 'stranger' && row('blockPublic', 'Block Public Access is on')}
        {row('deny', 'Some policy denies it')}
      </div>
      <p className={`result ${say.ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{say.head} </b>{why}</p>
    </>
  )
}
