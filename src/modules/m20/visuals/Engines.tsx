import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { ENGINES, intoAurora, needsSct, READY, TARGETS, type Engine, type Way } from '../logic.ts'

/** Each engine has its own thread, drawn as a shape. */
function Thread({ engine, x, y, r = 8, tone = 's-orange' }: { engine: Engine; x: number; y: number; r?: number; tone?: string }) {
  const d = {
    mysql: `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`,
    postgres: `M${x - r} ${y - r}h${2 * r}v${2 * r}h${-2 * r}z`,
    oracle: `M${x} ${y - r - 1}l${r + 2} ${2 * r}h${-2 * r - 4}z`,
    sqlserver: `M${x} ${y - r - 3}l${r + 3} ${r + 3}l${-r - 3} ${r + 3}l${-r - 3} ${-r - 3}z`,
  }[engine]
  return <path className={tone} d={d} />
}
const Tank = ({ x, level, w = 82 }: { x: number; level: number; w?: number }) => (
  <g>
    <rect className="s-steel" x={x} y="44" width={w} height="130" />
    <ellipse className="s-far" cx={x + w / 2} cy="44" rx={w / 2} ry="9" />
    <rect className="s-shirt" x={x + 8} y={168 - level} width={w - 16} height={level} />
  </g>
)

export function EngineMatch() {
  const [from, setFrom] = useState<Engine>('mysql')
  const [to, setTo] = useState<(typeof TARGETS)[number]['id']>('aumysql')
  const [live, setLive] = useState(true)
  const target = TARGETS.find((t) => t.id === to)!
  const sct = needsSct(from, target.engine)
  return (
    <>
      <p className="try">Every engine has its own thread, drawn as a shape. Choose the old and the new database. Does the hose fit?</p>
      <Choice label="From (office)" value={from} onChange={setFrom} options={(Object.keys(ENGINES) as Engine[]).map((value) => ({ value, label: ENGINES[value] }))} />
      <Choice label="To (AWS)" value={to} onChange={setTo} options={TARGETS.map((t) => ({ value: t.id, label: t.label }))} />
      <label className="check"><input id="engine-live" type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} /> The application stays online during the move</label>
      <svg className="flow" viewBox="0 30 460 192" role="img" aria-label={sct ? 'Different engines. An adapter, SCT, sits between the hose and the new tank' : 'Same engine. The hose fits without an adapter'}>
        <Tank x={14} level={96} /><Tank x={364} level={44} />
        <g fill="none" stroke="#e2483a" strokeWidth="13">
          <path d="M100 138C160 138 140 88 200 88" />
          <path d={sct ? 'M262 88C292 88 262 138 290 138' : 'M262 88C330 88 296 138 360 138'} />
        </g>
        <rect className="s-ink" x="196" y="62" width="70" height="52" rx="6" />
        <text className="s-text s-on-ink" x="231" y="95">DMS</text>
        {sct && (
          <g>
            <rect className="s-orange" x="284" y="114" width="66" height="48" rx="5" />
            <Thread engine={from} x={302} y={138} tone="s-paper" /><Thread engine={target.engine} x={331} y={138} tone="s-paper" />
            <text className="s-text" x="317" y="184">SCT</text>
          </g>
        )}
        {([[96, from], [364, target.engine]] as const).map(([x, engine]) => (
          <g key={x}><circle className="s-paper s-edge" cx={x} cy="138" r="18" /><Thread engine={engine} x={x} y={138} /></g>
        ))}
        <text className="s-text s-small" x="55" y="196">Office</text><text className="s-text" x="55" y="215">{ENGINES[from]}</text>
        <text className="s-text s-small" x="405" y="196">{target.label.startsWith('RDS') ? 'RDS' : 'Aurora'}</text><text className="s-text" x="405" y="215">{ENGINES[target.engine]}</text>
      </svg>
      <p className="result ok" aria-live="polite">
        {sct ? <><b>Different engines: SCT first, then DMS. </b>SCT translates tables and stored code from {ENGINES[from]} to {ENGINES[target.engine]}. DMS then moves the rows. </>
          : <><b>Same engine: DMS alone. </b>RDS and Aurora are only the place where the engine runs. {ENGINES[from]} stays {ENGINES[from]}. </>}
        {live ? 'Choose full load plus CDC, so that changes made meanwhile follow.' : 'A full load is enough, because nobody writes during the move.'}
      </p>
    </>
  )
}

export function LagLab() {
  const [way, setWay] = useState<Way>('snapshot')
  const [minute, setMinute] = useState(35)
  const [stop, setStop] = useState(false)
  const r = intoAurora(way, minute, stop)
  const pipe = way === 'replica'
  const level = pipe && !stop && r.ready && r.lag === 0
  return (
    <>
      <p className="try">The shop writes orders all the time. Get everything into Aurora: no order lost, and nobody waits longer than a minute.</p>
      <Choice label="Way" value={way} onChange={setWay} options={[{ value: 'snapshot', label: 'Bucket: snapshot' }, { value: 'replica', label: 'Pipe: read replica' }]} />
      <label className="slider"><span>Switch to Aurora after {minute} minutes</span><input id="lag-min" type="range" min="5" max="60" step="5" value={minute} onChange={(e) => setMinute(Number(e.target.value))} /></label>
      <label className="check"><input id="lag-stop" type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} /> {pipe ? 'Stop writing just before the switch, and wait until the lag is zero' : 'Stop writing before taking the snapshot'}</label>
      <svg className="flow" viewBox="0 30 460 178" role="img" aria-label={`Level of RDS ${r.rds}, level of Aurora ${r.aurora}`}>
        <Tank x={30} level={r.rds} w={104} /><Tank x={326} level={r.aurora} w={104} />
        {r.lost > 0 && <g><rect className="s-red" opacity="0.75" x="334" y={168 - r.rds} width="88" height={r.lost} />{r.lost >= 18 && <text className="s-text s-small s-on-ink" x="378" y={168 - r.rds + r.lost / 2 + 6}>missing</text>}</g>}
        {pipe ? (
          <g>
            <path className="s-tick" style={{ strokeWidth: 12 }} opacity={r.ready ? 1 : 0.35} d="M134 160H326" />
            <text className="s-text" x="230" y="138">{!r.ready ? 'First copy' : r.lag && !stop ? `Lag ${r.lag} min` : 'Lag 0'}</text>
          </g>
        ) : (
          <g>
            <path className="s-steel" d="M200 116h60l-9 52h-42z" /><rect className="s-shirt" x="211" y="124" width="38" height="36" /><path className="s-mark s-fine" style={{ stroke: 'var(--soft)' }} d="M202 116c0-36 56-36 56 0" />
            <text className="s-text" x="230" y="66">One trip</text>
          </g>
        )}
        <text className="s-text" x="82" y="200">RDS</text><text className="s-text" x="378" y="200">Aurora</text>
      </svg>
      <div className="readout" aria-live="polite">
        <div className={r.lost ? 'k-short' : undefined}><b>{!r.ready ? '-' : r.lost ? `${r.lost} min` : level ? 'Seconds' : 'None'}</b> of orders lost</div>
        <div className={r.offline > 1 ? 'k-short' : undefined}><b>{r.ready ? `${r.offline} min` : '-'}</b> without orders</div>
        <div className="k-idle"><b>{READY[way]} min</b> until Aurora is filled</div>
      </div>
      <p className={`result ${!r.ready ? '' : r.lost || r.offline > 1 || level ? 'bad' : 'ok'}`} aria-live="polite">
        {!r.ready ? <><b>Too early. </b>Aurora is still being filled. Move the slider to the right.</>
          : r.lost ? <><b>Orders are missing. </b>{pipe ? 'The pipe has not caught up yet. Wait longer.' : 'The bucket was filled once. Everything written later is not in it.'}</>
            : level ? <><b>Almost. </b>The levels are equal, but the last seconds can still be in the pipe. Stop writing for a moment first.</>
              : r.offline > 1 ? <><b>Nothing is lost, but the shop stood still for {r.offline} minutes. </b>{pipe ? 'Start the switch later, when the lag is near zero.' : 'That is fine if the question allows downtime. It is the simplest way.'}</>
                : <><b>Nothing lost, about one minute of waiting. </b>Read replica, lag zero, promote. This is the exam answer for the least downtime.</>}
      </p>
      <p className="note">Times are samples. A real copy can take hours for each terabyte.</p>
    </>
  )
}
