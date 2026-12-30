import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { blockedBy, flood, LETTERS, type Defence, type FloodKind, type WafRule } from '../logic.ts'

const RULES: Record<WafRule, { label: string; why: string }> = {
  sqli: { label: 'SQL injection', why: 'A database command hides in the name field.' },
  xss: { label: 'Cross-site scripting', why: 'Program code hides in the review.' },
  rate: { label: 'Rate limit', why: 'More than 1,000 requests from one address.' },
  geo: { label: 'Block Narnia', why: 'The address belongs to a blocked country.' },
}

export function GateDesk() {
  const [rules, setRules] = useState<WafRule[]>(['sqli'])
  const through = LETTERS.filter((l) => !blockedBy(l, rules))
  const harm = through.filter((l) => l.bad || l.count > 1000).length
  return (
    <>
      <p className="try">Give the guard rules and watch which letters pass the gate.</p>
      <div className="choice" role="group" aria-label="Rules in the web ACL">
        <span className="choice-label">Rules in the web ACL</span>
        {(Object.keys(RULES) as WafRule[]).map((r) => <button key={r} type="button" aria-pressed={rules.includes(r)} onClick={() => setRules(rules.includes(r) ? rules.filter((x) => x !== r) : [...rules, r])}>{RULES[r].label}</button>)}
      </div>
      <ul className="gates" aria-live="polite">
        {LETTERS.map((l) => {
          const by = blockedBy(l, rules)
          return (
            <li key={l.id} className={by ? 'hit bad' : ''}>
              <code>{l.text}</code>
              <span>{l.from}, {l.country}, {l.count.toLocaleString('en')} {l.count === 1 ? 'request' : 'requests'}</span>
              <b>{by ? `Blocked. ${RULES[by].why}` : 'Goes through'}</b>
            </li>
          )
        })}
      </ul>
      <p className={`result ${harm ? 'bad' : 'ok'}`}>
        <b>{harm ? `${harm} harmful ${harm === 1 ? 'letter' : 'letters'} got in. ` : 'Nothing harmful got in. '}</b>
        {harm ? 'Add the rule that fits.' : 'And the customer who looks for shoes was never disturbed.'}
      </p>
      <p className="note">Sample requests and a sample limit. In WAF you choose the limit yourself.</p>
    </>
  )
}

const DEFENCES: { id: keyof Defence; label: string }[] = [
  { id: 'cloudfront', label: 'CloudFront' },
  { id: 'waf', label: 'WAF rate rule' },
  { id: 'scaling', label: 'Auto Scaling' },
  { id: 'advanced', label: 'Shield Advanced' },
]

export function FloodLab() {
  const [kind, setKind] = useState<FloodKind>('http')
  const [size, setSize] = useState(200)
  const [d, setD] = useState<Defence>({ cloudfront: false, waf: false, scaling: false, advanced: false })
  const f = flood(kind, size, d)
  const parts = [
    { n: f.shield, name: 'Shield Standard', cls: '#1f6fae' },
    { n: f.edge, name: 'CloudFront answers', cls: '#4fb3e8' },
    { n: f.waf, name: 'WAF blocks', cls: '#7990a6' },
    { n: f.left, name: 'Reaches servers', cls: '#e2483a' },
  ].filter((p) => p.n > 0)
  return (
    <>
      <p className="try">Send a flood and build the defence. Keep the servers alive.</p>
      <Choice label="Kind of flood" value={kind} onChange={setKind} options={[{ value: 'network', label: 'SYN or UDP packets' }, { value: 'http', label: 'Valid HTTP requests' }]} />
      <label className="slider"><span>Size: {size},000 a second</span><input id="flood-size" type="range" min="50" max="500" step="50" value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>
      <div className="choice" role="group" aria-label="Defence">
        <span className="choice-label">Shield Standard is always on. Add</span>
        {DEFENCES.map((x) => <button key={x.id} type="button" aria-pressed={d[x.id]} onClick={() => setD({ ...d, [x.id]: !d[x.id] })}>{x.label}</button>)}
      </div>
      <div style={{ display: 'flex', height: 34, borderRadius: 4, overflow: 'hidden', background: 'var(--line)' }} role="img" aria-label={parts.map((p) => `${p.name} ${p.n},000`).join(', ')}>
        {parts.map((p) => <div key={p.name} style={{ width: `${(p.n / size) * 100}%`, background: p.cls }} />)}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', fontSize: 14 }}>
        {parts.map((p) => <span key={p.name} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><i style={{ width: 14, height: 14, background: p.cls, borderRadius: 3 }} />{p.name}: <b>{p.n},000</b></span>)}
      </div>
      <p className={`result ${f.up ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{f.up ? 'The site stays up. ' : 'The site is down. '}</b>
        {kind === 'network' ? 'Shield Standard stops this kind of flood, free of charge. You did not have to do anything.' : f.up ? 'Most of the flood never reached a server.' : `${f.left},000 requests a second hit servers that can take ${f.capacity},000.${d.waf || d.advanced ? '' : ' These look like real visitors, so only a rule that counts them can help.'}`}
        {d.advanced && ' Shield Advanced also brings experts at any hour, and credits for the extra cost.'}
      </p>
      <p className="note">Sample model to show the idea. Real shares depend on the site and the attack.</p>
    </>
  )
}

export function NewGates() {
  const [mgr, setMgr] = useState(false)
  const [accounts, setAccounts] = useState(4)
  const [fresh, setFresh] = useState(0)
  const [byHand, setByHand] = useState(2)
  const total = accounts + fresh
  const safe = mgr ? total : Math.min(byHand, total)
  return (
    <>
      <p className="try">Each gate is a load balancer in some account. Build new ones, then call the commander.</p>
      <label className="check"><input id="fwm-on" type="checkbox" checked={mgr} onChange={(e) => setMgr(e.target.checked)} /> Firewall Manager gives the order</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 10 }} role="img" aria-label={`${safe} of ${total} gates have WAF rules`}>
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className={`group${i < safe ? ' in' : ''}`} style={{ justifyItems: 'center', textAlign: 'center', padding: 8 }}>
            <svg viewBox="0 0 48 48" width="44" aria-hidden="true"><Glyph name="gate" />{i < safe && <Glyph name="shield" x={14} y={16} size={24} />}</svg>
            <b style={{ fontSize: 14 }}>{i < safe ? 'Guarded' : 'Open'}</b>
          </div>
        ))}
      </div>
      <div className="row-buttons">
        <button type="button" disabled={total >= 14} onClick={() => setFresh(fresh + 1)}>Build a new gate</button>
        <button type="button" disabled={mgr || safe >= total} onClick={() => setByHand(byHand + 1)}>Set up WAF by hand on one</button>
        <button type="button" onClick={() => { setFresh(0); setByHand(2); setAccounts(4) }}>Start again</button>
      </div>
      <p className={`result ${safe === total ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{safe} of {total} gates are guarded. </b>
        {mgr ? 'New gates get the rules the moment they are built, in every account of the organization.' : safe === total ? 'Fine for now. Build one more and the work starts again.' : 'Every new gate needs somebody to remember it.'}
      </p>
    </>
  )
}
