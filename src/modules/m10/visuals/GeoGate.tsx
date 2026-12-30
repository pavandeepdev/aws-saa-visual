import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { mayEnter, type List } from '../logic.ts'

const COUNTRIES = ['France', 'Belgium', 'Japan', 'Brazil']
/** Simple three-stripe flags. d: direction of the stripes. */
const FLAG: Record<string, { colors: string[]; across?: boolean }> = {
  France: { colors: ['#1f4fa3', '#ffffff', '#d8392c'] },
  Belgium: { colors: ['#1a1a1a', '#f2c230', '#d8392c'] },
  Japan: { colors: ['#ffffff', '#ffffff', '#ffffff'] },
  Brazil: { colors: ['#2c8f47', '#2c8f47', '#2c8f47'] },
}
const Flag = ({ name }: { name: string }) => (
  <svg viewBox="0 0 48 32" width="48" height="32" aria-hidden="true" style={{ flexShrink: 0 }}>
    {FLAG[name].colors.map((c, i) => <rect key={i} x={i * 16} width="16.5" height="32" fill={c} />)}
    {name === 'Japan' && <circle cx="24" cy="16" r="9" fill="#d8392c" />}
    {name === 'Brazil' && <><path d="M24 4l19 12-19 12L5 16z" fill="#f2c230" /><circle cx="24" cy="16" r="6.5" fill="#1f4fa3" /></>}
    <rect x="1" y="1" width="46" height="30" fill="none" stroke="#10223a" strokeWidth="2" />
  </svg>
)

/** The sign above the shop. The same flags mean the opposite on the other kind of list. */
export function GeoGate() {
  const [list, setList] = useState<List>('allow')
  const [on, setOn] = useState(['France', 'Belgium'])
  const [vpn, setVpn] = useState(false)
  const flip = (c: string) => setOn(on.includes(c) ? on.filter((x) => x !== c) : [...on, c])
  const watch = COUNTRIES.map((c) => ({ c, ok: mayEnter(list, on, c === 'Japan' && vpn ? 'France' : c) }))
  const right = watch.every(({ c, ok }) => ok === (c === 'France' || c === 'Belgium'))
  const leak = vpn && !mayEnter(list, on, 'Japan') && watch[2].ok
  return (
    <>
      <p className="try">The film may be shown only in France and Belgium. Try both kinds of list.</p>
      <Choice label="Kind of list" value={list} onChange={setList} options={[{ value: 'none', label: 'No restriction' }, { value: 'allow', label: 'Allowlist' }, { value: 'block', label: 'Blocklist' }]} />
      <div>
        {COUNTRIES.map((c) => <label key={c} className="check"><input type="checkbox" disabled={list === 'none'} checked={on.includes(c)} onChange={() => flip(c)} /> {c} is on the list</label>)}
        <label className="check"><input type="checkbox" checked={vpn} onChange={(e) => setVpn(e.target.checked)} /> The visitor from Japan uses a VPN server in France</label>
      </div>
      <ul className="gates" aria-live="polite">
        {watch.map(({ c, ok }) => (
          <li key={c} className={ok ? 'hit ok' : 'hit bad'} style={{ gridTemplateColumns: '48px minmax(0,1fr)', gap: 12, alignItems: 'center' }}>
            <Flag name={c} /><span><strong>{c}: </strong>{ok ? 'may watch' : '403, refused'}</span>
          </li>
        ))}
      </ul>
      <p className={`result ${right ? 'ok' : 'bad'}`} aria-live="polite">
        {leak ? <><b>The VPN fools the check. </b>CloudFront sees only an IP address. It belongs to a server in France.</>
          : right ? <><b>Exactly right. </b>{list === 'allow' ? 'An allowlist is short when few countries are welcome. New countries stay out by themselves.' : 'It works for these four. In reality you would have to list every other country in the world.'}</>
            : <><b>Not what the contract says. </b>{list === 'none' ? 'Without a list everybody may watch.' : list === 'block' ? 'A blocklist refuses the countries on it and lets in all others.' : 'An allowlist lets in only the countries on it.'}</>}
      </p>
    </>
  )
}
