import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { checkTag, storageBill, TAG_KEY, TAG_VALUES } from '../logic.ts'

// ---------- Sorting accounts into OUs ----------
const ACCOUNTS = [
  { name: 'Shop live', unit: 'Retail', stage: 'Prod', project: 'Web shop' },
  { name: 'Shop test', unit: 'Retail', stage: 'Test', project: 'Web shop' },
  { name: 'Ledger live', unit: 'Finance', stage: 'Prod', project: 'Ledger' },
  { name: 'Ledger test', unit: 'Finance', stage: 'Test', project: 'Ledger' },
  { name: 'Payroll live', unit: 'Finance', stage: 'Prod', project: 'Payroll' },
]
type Group = 'unit' | 'stage' | 'project'

export function OrgTree() {
  const [by, setBy] = useState<Group>('stage')
  const ous = [...new Set(ACCOUNTS.map((a) => a[by]))]
  const [picked, setPicked] = useState('Prod')
  const ou = ous.includes(picked) ? picked : ous[0]
  const inside = ACCOUNTS.filter((a) => a[by] === ou)
  return (
    <>
      <p className="try">Sort five accounts in three ways. Then select an OU to put a rule on it.</p>
      <Choice label="One OU for each" value={by} onChange={setBy} options={[{ value: 'stage', label: 'Environment' }, { value: 'unit', label: 'Business unit' }, { value: 'project', label: 'Project' }]} />
      <div className="region">
        <p className="region-name">Organization, run by the management account</p>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ous.length}, minmax(0,1fr))`, gap: 10 }}>
          {ous.map((o) => (
            <div key={o} style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
              <button type="button" aria-pressed={o === ou} onClick={() => setPicked(o)}>{o}</button>
              {ACCOUNTS.filter((a) => a[by] === o).map((a) => (
                <span key={a.name} className={`group${o === ou ? ' in' : ''}`} style={{ background: 'var(--panel)', justifyItems: 'center', textAlign: 'center' }}>
                  <svg viewBox="0 0 48 48" width="34" aria-hidden="true"><Glyph name="building" /></svg>
                  <b>{a.name}</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="result ok" aria-live="polite">
        <b>A rule on {ou} reaches {inside.length === 1 ? 'one account' : `${inside.length} accounts`}: </b>{inside.map((a) => a.name).join(', ')}.
        {by === 'stage' ? ' Sorting by environment is popular, because production needs stricter rules than tests.' : ' You can also mix: an OU can hold other OUs.'}
      </p>
    </>
  )
}

// ---------- Consolidated billing ----------
export function OneBill() {
  const [view, setView] = useState<'volume' | 'shared'>('volume')
  return (
    <>
      <p className="try">Join the bills and see where the saving comes from.</p>
      <Choice label="Kind of saving" value={view} onChange={setView} options={[{ value: 'volume', label: 'Volume discount' }, { value: 'shared', label: 'Shared reservations' }]} />
      {view === 'volume' ? <Volume /> : <Reserved />}
    </>
  )
}

function Volume() {
  const [tb, setTb] = useState([40, 40, 40])
  const alone = tb.map((t) => storageBill(t * 1000))
  const sum = alone.reduce((a, b) => a + b, 0)
  const total = tb.reduce((a, b) => a + b, 0)
  const joined = storageBill(total * 1000)
  const usd = (n: number) => `$${Math.round(n).toLocaleString('en')}`
  return (
    <>
      {['Dev', 'Test', 'Prod'].map((name, i) => (
        <label className="slider" key={name}>
          <span>{name} account stores {tb[i]} TB in S3, alone {usd(alone[i])} a month</span>
          <input id={`bill-${name}`} type="range" min="0" max="200" step="10" value={tb[i]} onChange={(e) => setTb(tb.map((t, n) => (n === i ? Number(e.target.value) : t)))} />
        </label>
      ))}
      <div className="readout" aria-live="polite">
        <div><b>{usd(sum)}</b> three separate bills</div>
        <div><b>{usd(joined)}</b> one shared bill</div>
        <div><b>{usd(sum - joined)}</b> saved each month</div>
      </div>
      <p className="note">
        {total <= 50 ? 'All together you are still in the first price step, so nothing is saved yet. ' : `Together you store ${total} TB. Everything above 50 TB gets the cheaper price. `}
        S3 Standard prices for N. Virginia: $0.023 per GB up to 50 TB, then $0.022, and $0.021 above 500 TB.
      </p>
    </>
  )
}

function Reserved() {
  const [joined, setJoined] = useState(false)
  const [devUses, setDevUses] = useState(1)
  const bought = 4
  const prodUses = 3
  const spare = bought - devUses
  const helped = joined ? Math.min(spare, prodUses) : 0
  const row = (label: string, uses: number, cheap: number) => (
    <div>
      <b>{label}</b>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
        {Array.from({ length: uses }, (_, i) => <span key={i} className={i < cheap ? 'chip' : 'chip missed'}>{i < cheap ? 'Reserved price' : 'Full price'}</span>)}
        {uses === 0 && <span className="note">No servers running</span>}
      </div>
    </div>
  )
  return (
    <>
      <label className="check"><input id="join-org" type="checkbox" checked={joined} onChange={(e) => setJoined(e.target.checked)} /> Both accounts are in one organization</label>
      <label className="slider">
        <span>Dev bought 4 Reserved Instances and runs {devUses} {devUses === 1 ? 'server' : 'servers'}</span>
        <input id="dev-uses" type="range" min="0" max="4" value={devUses} onChange={(e) => setDevUses(Number(e.target.value))} />
      </label>
      <div style={{ display: 'grid', gap: 14 }}>
        {row('Dev account', devUses, devUses)}
        {row('Prod account, bought nothing', prodUses, helped)}
      </div>
      <p className={`result ${spare - helped > 0 ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{spare - helped === 0 ? 'No reservation is wasted. ' : `${spare - helped} paid but unused. `}</b>
        {joined ? 'What Dev does not use goes to Prod by itself.' : 'Separate accounts cannot help each other.'}
      </p>
    </>
  )
}

// ---------- Tag policy ----------
const KEYS = ['CostCenter', 'costcenter', 'Owner', 'none'] as const
const VALUES = ['100', '200', 'marketing'] as const
const SAY = {
  untagged: ['ok', 'No complaint. ', 'A tag policy checks tags that exist. It does not force anybody to add one. Use an SCP for that.'],
  'other-key': ['ok', 'No complaint. ', 'The policy says nothing about this key, so any value is fine.'],
  'bad-case': ['bad', 'Wrong spelling. ', `The key must be written ${TAG_KEY}, with these capital letters.`],
  'bad-value': ['bad', 'Wrong value. ', `Only ${TAG_VALUES.join(' or ')} is accepted.`],
  ok: ['ok', 'Follows the rule. ', 'This label will be counted in the right place in every report.'],
} as const

export function TagCheck() {
  const [key, setKey] = useState<(typeof KEYS)[number]>('costcenter')
  const [value, setValue] = useState<(typeof VALUES)[number]>('100')
  const [enforce, setEnforce] = useState(false)
  const r = checkTag(key === 'none' ? null : key, value)
  const [tone, head, why] = SAY[r]
  return (
    <>
      <p className="try">Write a label for a new server and let the tag policy read it.</p>
      <p className="note">The policy: key <code>{TAG_KEY}</code>, values <code>{TAG_VALUES.join(', ')}</code></p>
      <Choice label="Key" value={key} onChange={setKey} options={KEYS.map((k) => ({ value: k, label: k === 'none' ? 'No tag at all' : k }))} />
      {key !== 'none' && <Choice label="Value" value={value} onChange={setValue} options={VALUES.map((v) => ({ value: v, label: v }))} />}
      <label className="check"><input id="tag-enforce" type="checkbox" checked={enforce} onChange={(e) => setEnforce(e.target.checked)} /> Enforce the policy for EC2 instances</label>
      <svg viewBox="0 0 600 170" role="img" aria-label={key === 'none' ? 'A server without a label' : `A server with the label ${key} = ${value}`} style={{ width: '100%' }}>
        <Glyph name="server" x={40} y={20} size={130} />
        {key === 'none' ? <text className="s-text s-left" x="230" y="94" style={{ fontSize: 26 }}>No label</text> : (
          <g>
            <path className="s-cord" d="M160 86h70" />
            <path className="s-orange" d="M226 86l34-42h300v84H260z" />
            <circle className="s-paper" cx="258" cy="86" r="8" />
            <text className="s-text s-on-orange s-left" x="284" y="80" style={{ fontSize: 26 }}>{key}</text>
            <text className="s-text s-on-orange s-left" x="284" y="112" style={{ fontSize: 26 }}>= {value}</text>
          </g>
        )}
      </svg>
      <p className={`result ${tone}`} aria-live="polite">
        <b>{head}</b>{why}
        {tone === 'bad' && (enforce ? ' The change is blocked.' : ' Without enforcement the label is saved, and only shows up in the report.')}
      </p>
    </>
  )
}
