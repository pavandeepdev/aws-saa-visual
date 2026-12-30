import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { certRegion, certState, type Front } from '../logic.ts'

const FRONTS: { value: Front; label: string; icon: string }[] = [
  { value: 'cloudfront', label: 'CloudFront', icon: 'globe' },
  { value: 'alb', label: 'Load balancer', icon: 'balancer' },
  { value: 'edge-api', label: 'Edge-optimized API', icon: 'gate' },
  { value: 'regional-api', label: 'Regional API', icon: 'gate' },
  { value: 'ec2', label: 'EC2 server', icon: 'server' },
]

export function CertRegion() {
  const [front, setFront] = useState<Front>('cloudfront')
  const [region, setRegion] = useState<'eu-west-1' | 'ap-southeast-2' | 'us-east-1'>('eu-west-1')
  const where = certRegion(front, region)
  const f = FRONTS.find((x) => x.value === front)!
  return (
    <>
      <p className="try">Choose the front door and where the application runs. Where is the certificate needed?</p>
      <Choice label="The certificate goes on" value={front} onChange={setFront} options={FRONTS} />
      <Choice label="The application runs in" value={region} onChange={setRegion} options={[{ value: 'eu-west-1', label: 'eu-west-1' }, { value: 'ap-southeast-2', label: 'ap-southeast-2' }, { value: 'us-east-1', label: 'us-east-1' }]} />
      <svg viewBox="0 0 600 198" role="img" aria-label={where ? `Certificate in ${where}` : 'A normal ACM certificate cannot be installed here'} style={{ width: '100%' }}>
        <rect className="s-group" x="20" y="14" width="250" height="150" rx="8" />
        <text className="s-text" x="145" y="190" style={{ fontSize: 21 }}>{where ?? 'stays in ACM'}</text>
        <g opacity={where ? 1 : 0.3}>
          <rect className="s-paper s-edge" x="60" y="36" width="170" height="106" rx="4" />
          <path className="s-line" d="M78 60h100M78 78h84M78 96h100" />
          <circle className="s-red" cx="196" cy="112" r="20" />
          <path className="s-mark s-light" d="M187 112l7 7 12-14" />
        </g>
        {where ? <path className="s-arrow on" d="M280 88h100m-16-10l16 10-16 10" /> : <path className="s-arrow on" d="M306 66l44 44m0-44l-44 44" />}
        <Glyph name={f.icon} x={410} y={26} size={120} />
        <text className="s-text" x="470" y="190" style={{ fontSize: 21 }}>{front === 'cloudfront' || front === 'edge-api' ? 'served worldwide' : region}</text>
      </svg>
      <p className={`result ${where ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{where ? `Certificate in ${where}. ` : 'Not with a normal ACM certificate. '}</b>
        {front === 'cloudfront' && 'CloudFront reads certificates only from us-east-1, wherever the application is.'}
        {front === 'edge-api' && 'An edge-optimized API uses CloudFront inside, so the same rule applies.'}
        {(front === 'alb' || front === 'regional-api') && 'The certificate must be in the same Region as the door it hangs on.'}
        {front === 'ec2' && 'It cannot leave ACM. Put a load balancer in front and end HTTPS there. Or install a certificate from another provider, or one that you requested as exportable.'}
      </p>
    </>
  )
}

export function RenewTimeline() {
  const [day, setDay] = useState(100)
  const [kind, setKind] = useState<'acm' | 'imported'>('imported')
  const [dns, setDns] = useState(true)
  const s = certState(day, kind, dns)
  const say = {
    fine: ['ok', 'All quiet. ', 'The certificate is valid and nothing needs to happen.'],
    renewed: ['ok', 'Renewed. ', 'ACM checked the DNS record and replaced the certificate by itself. Nobody noticed.'],
    warned: ['bad', 'Act now. ', kind === 'imported' ? 'ACM sends a daily event to EventBridge, but it will not renew an imported certificate. Import a new one.' : 'The DNS record is gone, so ACM cannot prove that the domain is yours. Put it back.'],
    expired: ['bad', 'Expired. ', 'Browsers show a red warning and visitors leave.'],
  }[s]
  const at = (d: number) => 20 + (d / 230) * 560
  return (
    <>
      <p className="try">Move through the life of a certificate.</p>
      <Choice label="Where does it come from?" value={kind} onChange={setKind} options={[{ value: 'imported', label: 'Imported' }, { value: 'acm', label: 'Made by ACM' }]} />
      {kind === 'acm' && <label className="check"><input id="cert-dns" type="checkbox" checked={dns} onChange={(e) => setDns(e.target.checked)} /> The DNS record for validation is still there</label>}
      <label className="slider"><span>Day {day}</span><input id="cert-day" type="range" min="0" max="230" value={day} onChange={(e) => setDay(Number(e.target.value))} /></label>
      <svg viewBox="0 0 600 94" role="img" aria-label={`Day ${day}: ${say[1]}`} style={{ width: '100%' }}>
        <rect className="s-shirt" x={at(0)} y="30" width={at(153) - at(0)} height="22" />
        <rect className={kind === 'acm' && dns ? 's-shirt' : 's-orange'} x={at(153)} y="30" width={at(198) - at(153)} height="22" />
        <rect className={kind === 'acm' && dns ? 's-shirt' : 's-red'} x={at(198)} y="30" width={at(230) - at(198)} height="22" />
        <path fill="var(--ink)" d={`M${at(day)} 28l-9-16h18zM${at(day) - 2} 28h4v26h-4z`} />
        <text className="s-text s-left" x={at(0)} y="80" style={{ fontSize: 21 }}>Issued</text>
        <text className="s-text" x={at(153)} y="80" style={{ fontSize: 21 }}>45 days left</text>
        <text className="s-text" x={at(212)} y="80" style={{ fontSize: 21 }}>Day 198</text>
      </svg>
      <p className={`result ${say[0]}`} aria-live="polite"><b>{say[1]}</b>{say[2]}</p>
      <p className="note">A certificate you import has the lifetime its maker gave it. Here both use 198 days, the ACM value since 2026.</p>
    </>
  )
}
