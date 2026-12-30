import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { route, SITES, VISITORS, type Policy, type RegionId, type World } from '../logic.ts'

const LABEL: Record<Policy, string> = {
  simple: 'Simple', weighted: 'Weighted', latency: 'Latency', failover: 'Failover',
  geolocation: 'Geolocation', geoproximity: 'Geoproximity', ip: 'IP-based', multivalue: 'Multi-value',
}
const px = (lon: number) => ((lon + 180) / 360) * 600
const py = (lat: number) => ((78 - lat) / 136) * 300

const LAND = [
  [-168, 66, -140, 70, -95, 72, -80, 66, -64, 60, -55, 50, -70, 43, -81, 31, -80, 25, -90, 29, -97, 22, -88, 16, -78, 8, -95, 15, -110, 23, -124, 40, -130, 54, -155, 58],
  [-78, 8, -60, 9, -35, -6, -40, -22, -58, -38, -68, -54, -73, -42, -71, -18, -81, -5],
  [-16, 15, -6, 35, 10, 37, 32, 31, 43, 11, 51, 11, 40, -5, 40, -16, 32, -28, 19, -35, 12, -17, 9, 4, -8, 5],
  [-9, 37, -9, 43, -1, 44, -4, 48, 8, 54, 12, 56, 5, 60, 25, 71, 60, 69, 100, 76, 140, 73, 178, 68, 160, 60, 142, 58, 135, 45, 127, 38, 121, 30, 108, 20, 108, 10, 104, 1, 98, 14, 90, 22, 80, 8, 73, 18, 66, 25, 57, 26, 44, 13, 35, 29, 36, 36, 27, 37, 23, 37, 14, 42, 16, 38, 8, 44, 0, 38],
  [-5, 50, 1, 52, -3, 58, -7, 55],
  [114, -22, 131, -12, 142, -11, 153, -27, 148, -38, 135, -33, 115, -34],
  [131, 32, 140, 36, 144, 43, 138, 38],
  [-50, 60, -22, 70, -25, 78, -60, 78],
  [96, 4, 104, -5, 118, -8, 116, 5, 108, 1],
].map((p) => `M${p.reduce<string[]>((out, v, i) => (i % 2 ? [...out.slice(0, -1), `${out.at(-1)} ${py(v).toFixed(0)}`] : [...out, px(v).toFixed(0)]), []).join('L')}z`).join('')

/** The routing simulator. policies: which ones the learner can choose here. */
export function RoutingLab({ policies, hint, start = 'be' }: { policies: Policy[]; hint: string; start?: string }) {
  const [policy, setPolicy] = useState(policies[0])
  const [who, setWho] = useState(start)
  const [down, setDown] = useState<RegionId[]>([])
  const [usWeight, setUsWeight] = useState(70)
  const [bias, setBias] = useState(0)
  const [hasDefault, setHasDefault] = useState(true)
  const [roll, setRoll] = useState(0.4)
  const v = VISITORS.find((x) => x.id === who)!
  const world: World = { down, weights: { us: usWeight, eu: 20, ap: 10 }, bias, hasDefault, roll }
  const { answer, why } = route(policy, v, world)
  const chosen = answer.length ? answer[Math.floor(roll * answer.length)] : null
  const dead = chosen !== null && down.includes(chosen)
  const flip = (id: RegionId) => setDown(down.includes(id) ? down.filter((x) => x !== id) : [...down, id])
  return (
    <>
      <p className="try">{hint}</p>
      {policies.length > 1 && <Choice label="Routing policy" value={policy} onChange={setPolicy} options={policies.map((p) => ({ value: p, label: LABEL[p] }))} />}
      <Choice label="The visitor is in" value={who} onChange={(id) => { setWho(id); setRoll(Math.random()) }} options={VISITORS.map((x) => ({ value: x.id, label: x.city }))} />
      <svg viewBox="0 0 600 300" style={{ width: '100%', display: 'block', borderRadius: 8, background: 'var(--sky)' }} role="img" aria-label={`${v.city}. ${why}`}>
        <path className="s-ground" d={LAND} />
        {answer.map((id) => {
          const s = SITES.find((x) => x.id === id)!
          const [x1, y1, x2, y2] = [px(v.lon), py(v.lat), px(s.lon), py(s.lat)]
          return <path key={id} d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 40} ${x2} ${y2}`} fill="none" stroke={id === chosen ? '#ff7a1a' : '#10223a'} strokeWidth={id === chosen ? 5 : 2.5} strokeDasharray={id === chosen ? undefined : '6 5'} />
        })}
        {SITES.map((s) => {
          const off = down.includes(s.id)
          return (
            <g key={s.id} transform={`translate(${px(s.lon)} ${py(s.lat)})`}>
              <path className="s-ink" d="M-15-7L0-20 15-7V12h-30z" />
              <path className={s.id === chosen ? 's-orange' : 's-paper'} d="M-11-6L0-15 11-6V8h-22z" />
              {off && <path d="M-14-14l28 26m0-26l-28 26" stroke="#e2483a" strokeWidth="6" />}
              <text className="s-text" y={s.id === 'eu' ? -26 : 29}>{s.name}</text>
            </g>
          )
        })}
        <circle className="s-ink" cx={px(v.lon)} cy={py(v.lat)} r="11" />
        <circle className="s-red" cx={px(v.lon)} cy={py(v.lat)} r="8" />
      </svg>
      {policy === 'weighted' && <label className="slider"><span>Weight of Virginia: {usWeight}. Ireland has 20, Singapore 10</span><input id={`m06-weight-${policies.length}`} type="range" min="0" max="100" step="5" value={usWeight} onChange={(e) => setUsWeight(Number(e.target.value))} /></label>}
      {policy === 'geoproximity' && <label className="slider"><span>Bias of Virginia: {bias}</span><input id={`m06-bias-${policies.length}`} type="range" min="-99" max="99" value={bias} onChange={(e) => setBias(Number(e.target.value))} /></label>}
      {policy === 'geolocation' && <label className="check"><input id={`m06-default-${policies.length}`} type="checkbox" checked={hasDefault} onChange={(e) => setHasDefault(e.target.checked)} /> A default rule exists. Other rules: Europe to Ireland, Asia to Singapore</label>}
      <div className="choice" role="group" aria-label="Break a site">
        <span className="choice-label">Break a site</span>
        {SITES.map((s) => <button key={s.id} type="button" aria-pressed={down.includes(s.id)} onClick={() => flip(s.id)}>{s.name}</button>)}
        {(policy === 'weighted' || policy === 'multivalue') && <button type="button" onClick={() => setRoll(Math.random())}>Next visitor</button>}
      </div>
      <p className={`result ${chosen && !dead ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{chosen ? `${v.city} goes to ${SITES.find((s) => s.id === chosen)!.name}. ` : `${v.city} gets no answer. `}</b>{why}
      </p>
      <p className="note">Sample latencies. All records except Simple have a health check here. The visitor is a red dot.</p>
    </>
  )
}
