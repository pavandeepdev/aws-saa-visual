import { useState } from 'react'
import { RuleOut } from '../../../engine/kit/index.ts'
import { DX_SETUP_DAYS, lineDays, SNOWBALL_DAYS } from '../logic.ts'

const SIZES = [1, 5, 10, 50, 100, 200, 500]
const SPEEDS = [50, 100, 500, 1000, 10000]
const speed = (m: number) => (m >= 1000 ? `${m / 1000} Gbps` : `${m} Mbps`)
const days = (d: number) => {
  if (d < 1) { const h = Math.max(1, Math.round(d * 24)); return h === 1 ? '1 hour' : `${h} hours` }
  return `${d < 10 ? Number(d.toFixed(1)) : Math.round(d)} days`
}

export function TransferRace() {
  const [size, setSize] = useState(5)
  const [line, setLine] = useState(1)
  const tb = SIZES[size]
  const ways = [
    { name: `Your internet line, ${speed(SPEEDS[line])}`, setup: 0, copy: lineDays(tb, SPEEDS[line]) },
    { name: 'New Direct Connect, 1 Gbps', setup: DX_SETUP_DAYS, copy: lineDays(tb, 1000) },
    { name: 'Snowball by truck', setup: 0, copy: SNOWBALL_DAYS },
  ].map((w) => ({ ...w, total: w.setup + w.copy }))
  const best = ways.reduce((a, b) => (b.total < a.total ? b : a))
  const top = Math.max(...ways.map((w) => w.total))
  return (
    <>
      <p className="try">Three ways start at the same time. Change the amount of data and find the point where the truck wins.</p>
      <label className="slider"><span>{tb} TB of data</span><input id="race-tb" type="range" min="0" max={SIZES.length - 1} value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>
      <label className="slider"><span>Internet line with {speed(SPEEDS[line])}</span><input id="race-line" type="range" min="0" max={SPEEDS.length - 1} value={line} onChange={(e) => setLine(Number(e.target.value))} /></label>
      <ul className="hbars" aria-live="polite">
        {ways.map((w) => (
          <li key={w.name}>
            <span><b>{w.name}</b> {days(w.total)}{w === best ? ', first' : ''}</span>
            <div className="track"><div style={{ width: `${Math.max(1, (w.total / top) * 100)}%` }} /></div>
            {w.setup > 0 && <small>{w.setup} days to get the line, then {days(w.copy)} to copy</small>}
          </li>
        ))}
      </ul>
      <p className="result ok" aria-live="polite">
        {best === ways[0] ? <><b>Use the line you have. </b>It is done before the truck would be back at AWS.</>
          : <><b>Call the truck. </b>{tb} TB x 8,000,000 / {SPEEDS[line].toLocaleString('en')} Mbps = {Math.round((tb * 8e6) / SPEEDS[line]).toLocaleString('en')} seconds, or {days(ways[0].copy)}.</>}
      </p>
      <p className="note">The line is assumed to be free for this copy only. 30 days for Direct Connect and 7 days for Snowball are rough exam figures.</p>
    </>
  )
}

export const CopyTool = () => (
  <RuleOut
    try="Switch on what the question demands. Which tool is left?"
    needs={[
      { id: 'files', label: 'Files from an office server', on: true },
      { id: 'db', label: 'A live database' },
      { id: 'often', label: 'Again every night' },
      { id: 'huge', label: '300 TB, slow line, once' },
      { id: 'mount', label: 'Office servers keep using the files' },
    ]}
    options={[
      { name: 'AWS DataSync', note: 'Copies files over the network, on a schedule', fails: { db: 'copies files, not a running database', huge: 'the slow line is the limit', mount: 'copies files, does not serve them' } },
      { name: 'AWS Snowball', note: 'Disks in a case, by truck', fails: { db: 'cannot follow the changes by itself', often: 'one trip takes about a week', mount: 'goes back to AWS' } },
      { name: 'AWS DMS', note: 'Copies databases and their changes', fails: { files: 'works with databases, not with files', huge: 'the slow line is the limit', mount: 'works with databases' } },
      { name: 'Storage Gateway', note: 'A share in the office with S3 behind it', fails: { db: 'offers files and disks, no database copy', huge: 'the slow line is the limit' } },
    ]}
  />
)
