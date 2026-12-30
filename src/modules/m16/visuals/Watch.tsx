import { useState } from 'react'
import { Choice, Chooser, Flow, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { Gauge } from '../Gauge.tsx'
import { type Agent, alarmStates, type AlarmState, composite, CPU, perPeriod, seen, SIGNALS } from '../logic.ts'

const small = { font: '20px var(--body)', fill: 'var(--soft)' } as const
const grid = (cols: string, gap = 10) => ({ display: 'grid', gridTemplateColumns: cols, gap }) as const

/** The same hour of CPU, measured in different ways. */
export function HiddenPeak() {
  const [period, setPeriod] = useState('5')
  const [stat, setStat] = useState<'avg' | 'max'>('avg')
  const size = Number(period)
  const values = perPeriod(CPU, size, stat)
  const y = (v: number) => 150 - v * 1.35
  const x = (i: number) => 34 + (i + 0.5) * size * 7
  const top = Math.max(...values)
  const found = top > 80
  return (
    <>
      <p className="try">Users say the site was slow twice in this hour. Can you see it? Change the period and the statistic.</p>
      <Choice label="One reading every" value={period} onChange={setPeriod} options={[{ value: '5', label: '5 minutes (default)' }, { value: '1', label: '1 minute (detailed)' }]} />
      <Choice label="Show the" value={stat} onChange={setStat} options={[{ value: 'avg', label: 'Average' }, { value: 'max', label: 'Maximum' }]} />
      <svg viewBox="0 0 460 178" role="img" aria-label={`CPU over one hour, highest value ${Math.round(top)} percent`} style={{ width: '100%', background: 'var(--panel)', borderRadius: 8 }}>
        <path d={`M34 ${y(80)}h420`} style={{ stroke: '#e2483a', strokeWidth: 2, strokeDasharray: '8 6' }} />
        <text x="452" y={y(80) - 6} textAnchor="end" style={small}>80 %</text>
        <path d="M34 10v140h420" style={{ fill: 'none', stroke: 'var(--ink)', strokeWidth: 2 }} />
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} style={{ fill: 'none', stroke: 'var(--orange-text)', strokeWidth: 3 }} />
        {values.map((v, i) => (v > 80 ? <circle key={i} cx={x(i)} cy={y(v)} r="6" style={{ fill: '#e2483a' }} /> : null))}
        <text x="34" y="171" style={small}>12:00</text><text x="454" y="171" textAnchor="end" style={small}>13:00</text>
      </svg>
      <p className={`result ${found ? 'ok' : 'bad'}`} aria-live="polite"><b>{found ? `Peak found: ${Math.round(top)} percent. ` : `Highest value: ${Math.round(top)} percent. All looks fine. `}</b>{found ? (size === 1 ? 'With detailed monitoring each minute has its own reading.' : 'The maximum keeps the peak, but you do not know which minute it was. In the exam the answer is detailed monitoring.') : 'A peak of two minutes disappears in an average over five.'}</p>
      <p className="note">Sample data.</p>
    </>
  )
}

const NEEDLE = { calm: 10, zero: -116 }

/** A business number that no server gauge can show. */
export function OrderGauge() {
  const [sends, setSends] = useState(false)
  const [broken, setBroken] = useState(false)
  const label = { font: '600 22px var(--head)', fill: 'var(--ink)' } as const
  return (
    <>
      <p className="try">A shop has a gauge for its server. Break the pay button and watch the needle. Then send a number of your own.</p>
      <label className="check"><input type="checkbox" checked={sends} onChange={(e) => setSends(e.target.checked)} /> The shop sends its orders per minute as a custom metric</label>
      <svg viewBox="0 0 460 190" role="img" aria-label={`Processor gauge: normal. Orders gauge: ${!sends ? 'missing' : broken ? 'zero' : 'normal'}`} style={{ width: '100%' }}>
        <Gauge x={118} y={82} r={62} turn={broken ? -30 : NEEDLE.calm} />
        <text x="118" y="182" textAnchor="middle" style={label}>CPU</text>
        {sends ? <Gauge x={342} y={82} r={62} turn={broken ? NEEDLE.zero : NEEDLE.calm} /> : (
          <g>
            <circle cx="342" cy="82" r="68" style={{ fill: 'none', stroke: 'var(--soft)', strokeWidth: 3, strokeDasharray: '9 8' }} />
            <text x="342" y="96" textAnchor="middle" style={{ font: '700 44px var(--head)', fill: 'var(--soft)' }}>?</text>
          </g>
        )}
        <text x="342" y="182" textAnchor="middle" style={label}>Orders per minute</text>
      </svg>
      <div className="row-buttons"><button type="button" className="primary" onClick={() => setBroken(!broken)}>{broken ? 'Repair the pay button' : 'Break the pay button'}</button></div>
      <p className={`result ${broken && !sends ? 'bad' : 'ok'}`} aria-live="polite">
        {broken
          ? sends ? <><b>Orders fall to zero. </b>An alarm on this metric can tell you at once.</> : <><b>Nobody can pay, and the CPU looks fine. </b>AWS knows your server. It does not know your business.</>
          : sends ? <><b>Two healthy needles. </b>Your program calls PutMetricData once a minute, or up to once a second with high resolution.</> : <><b>The server is fine. </b>But is the shop fine? This gauge cannot say.</>}
      </p>
    </>
  )
}

/** The server box: closed, or with an agent who reports from inside. */
function Box({ agent, role }: { agent: Agent; role: boolean }) {
  const inside = agent !== 'none'
  const word = { font: '700 21px var(--head)', fill: '#10223a' } as const
  return (
    <svg viewBox="14 186 166 306" role="img" aria-label={!inside ? 'A closed server' : role ? 'An agent in the server sends messages out' : 'An agent in the server, but the messages are blocked'} style={{ width: '100%', maxWidth: 210, justifySelf: 'center' }}>
      <path d="M97 240v-22" style={{ stroke: 'var(--ink)', strokeWidth: 5 }} />
      <circle cx="97" cy="214" r="6" style={{ fill: 'var(--ink)' }} />
      {inside && <path d="M80 226a22 22 0 0 1 0-24M114 226a22 22 0 0 0 0-24M66 234a38 38 0 0 1 0-40M128 234a38 38 0 0 0 0-40" style={{ fill: 'none', stroke: role ? 'var(--orange-text)' : 'var(--d-steel)', strokeWidth: 5, strokeLinecap: 'round' }} />}
      {inside && !role && <path d="M80 197l34 34m0-34l-34 34" style={{ stroke: '#e2483a', strokeWidth: 8 }} />}
      <path className="s-steel" d="M20 240h154v248H20z" />
      <path className="s-ink" d="M30 250h134v18H30zM30 274h134v18H30zM30 300h134v178H30z" />
      <circle className="s-window" cx="152" cy="259" r="4" /><circle className="s-window" cx="152" cy="283" r="4" />
      {!inside && <text x="97" y="410" textAnchor="middle" style={{ font: '700 64px var(--head)', fill: 'var(--d-steel)' }}>?</text>}
      {inside && (
        <g>
          <path className="s-window" d="M36 306h122v166H36z" />
          <path className={agent === 'unified' ? 's-ink' : 's-wood'} d="M44 472c0-52 8-72 38-72s38 20 38 72z" />
          <path className="s-paper" d="M72 402l10 16 10-16z" /><path className="s-red" d="M79 414h6l4 26-7 8-7-8z" />
          <circle className="s-skin" cx="82" cy="378" r="21" />
          <path className="s-ink" d="M62 370h40v5l-4 8H86l-4-7-4 7H66l-4-8z" />
          <path className="s-wood" d="M50 360h64v7H50zM62 360l4-24h32l4 24z" /><path className="s-ink" d="M62 353h40v7H62z" />
          <path className="s-mark s-fine" d="M76 390h12" />
          {agent === 'unified' && <g><rect className="s-orange" x="98" y="380" width="56" height="34" rx="4" /><text x="126" y="404" textAnchor="middle" style={word}>RAM</text></g>}
          <rect className="s-paper s-edge" x="98" y="422" width="56" height="42" rx="3" /><text x="126" y="450" textAnchor="middle" style={{ ...word, fill: 'var(--d-ink)' }}>LOG</text>
          <circle className="s-skin" cx="98" cy="460" r="8" />
        </g>
      )}
    </svg>
  )
}

/** What can AWS see, from outside and with an agent? */
export function InsideTheBox() {
  const [agent, setAgent] = useState<Agent>('none')
  const [role, setRole] = useState(true)
  const count = SIGNALS.filter((s) => seen(s.needs, agent, role)).length
  return (
    <>
      <p className="try">Put an agent into the server and see what appears in CloudWatch. Then take its IAM role away.</p>
      <Choice label="Inside the server" value={agent} onChange={setAgent} options={[{ value: 'none', label: 'No agent' }, { value: 'logs', label: 'Old logs agent' }, { value: 'unified', label: 'CloudWatch agent' }]} />
      <label className="check"><input type="checkbox" checked={role} onChange={(e) => setRole(e.target.checked)} /> The server has an IAM role for CloudWatch</label>
      <div style={{ ...grid('minmax(0,1fr) minmax(0,1.6fr)', 14), alignItems: 'center' }}>
        <Box agent={agent} role={role} />
        <ul style={{ listStyle: 'none', display: 'grid', gap: 6 }} aria-live="polite">
          {SIGNALS.map((s) => {
            const on = seen(s.needs, agent, role)
            return <li key={s.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '0 8px', flexWrap: 'wrap', padding: '6px 10px', borderRadius: 4, background: on ? 'var(--ok-bg)' : 'var(--panel)', color: on ? 'var(--ok)' : 'var(--soft)', border: `1.5px solid ${on ? 'var(--ok)' : 'var(--line)'}` }}><b>{s.name}</b><span>{on ? 'visible' : 'hidden'}</span></li>
          })}
        </ul>
      </div>
      <p className={`result ${agent === 'unified' && role ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{count} of {SIGNALS.length} visible. </b>
        {agent === 'none' ? 'Memory, disk space and log files stay hidden. Detailed monitoring would not change this.' : !role ? 'The agent runs, but CloudWatch refuses its messages. Check the IAM role first.' : agent === 'logs' ? 'The old agent sends logs only. Memory is still hidden.' : 'The agent inside sees everything and reports it.'}
      </p>
    </>
  )
}

export function AgentOrNot() {
  return (
    <Sorter
      try="Does this number or log arrive by itself, or must you install an agent first?"
      bins={[{ id: 'self', label: 'Arrives by itself', hint: 'AWS sees it' }, { id: 'agent', label: 'Agent first', hint: 'Only the inside knows' }]}
      items={[
        { name: 'Memory use of an EC2 server', bin: 'agent', why: 'Learn this one well. AWS cannot look into the memory of your server.' },
        { name: 'CPU use of an EC2 server', bin: 'self', why: 'AWS sees the processor from outside.' },
        { name: 'Free space on the disk of a server', bin: 'agent', why: 'AWS sees reads and writes. How full the file system is, only the server knows.' },
        { name: 'Output of a Lambda function', bin: 'self', why: 'Lambda writes to CloudWatch Logs. Its role must allow it, but there is nothing to install.' },
        { name: 'Log file of a web server on EC2', bin: 'agent', why: 'The file lies on a disk inside your server.' },
        { name: 'Free memory of an RDS database', bin: 'self', why: 'RDS is a managed service. AWS runs the server and reports its memory.' },
        { name: 'Logs of a server in your own building', bin: 'agent', why: 'The same CloudWatch agent also runs outside AWS.' },
        { name: 'Requests on a load balancer', bin: 'self', why: 'Managed services send their own metrics.' },
      ]}
    />
  )
}

export function LogRoads() {
  return (
    <Flow
      try="Three ways to bring logs out of CloudWatch. Watch the clock."
      choose="The question says"
      modes={[
        {
          label: 'Real time',
          nodes: [
            { id: 'log', at: [0, 0.65], label: 'CloudWatch\nLogs', icon: 'file' }, { id: 'sub', at: [1, 0.65], label: 'Subscription\nfilter', icon: 'gate' },
            { id: 'fn', at: [2, 0], label: 'Lambda', icon: 'function' }, { id: 'k', at: [2, 1.3], label: 'Kinesis', icon: 'stream' }, { id: 'os', at: [3, 0], label: 'OpenSearch', icon: 'eye' }, { id: 'app', at: [3, 1.3], label: 'Your readers', icon: 'users' },
          ],
          edges: [['log>sub'], ['sub>fn'], ['sub>k'], ['fn>os'], ['k>app']],
          steps: [
            { text: 'The filter lets through only the lines you want, at the moment they are written.', on: ['log', 'sub', 'log>sub'] },
            { text: 'Lambda runs your code on each batch and can write to OpenSearch.', on: ['sub', 'fn', 'os', 'sub>fn', 'fn>os'], tone: 'ok' },
            { text: 'Kinesis Data Streams serves many readers at once.', on: ['sub', 'k', 'app', 'sub>k', 'k>app'], tone: 'ok' },
          ],
        },
        {
          label: 'Near real time to S3',
          nodes: [
            { id: 'log', at: [0, 0], label: 'CloudWatch\nLogs', icon: 'file' }, { id: 'sub', at: [1, 0], label: 'Subscription\nfilter', icon: 'gate' }, { id: 'fh', at: [2, 0], label: 'Data\nFirehose', icon: 'truck' }, { id: 's3', at: [3, 0], label: 'S3', icon: 'bucket' },
          ],
          edges: [['log>sub'], ['sub>fh'], ['fh>s3']],
          steps: [
            { text: 'The same filter, but the target is Data Firehose. No code is needed.', on: ['log', 'sub', 'fh', 'log>sub', 'sub>fh'] },
            { text: 'Firehose collects for about a minute and writes to S3.', on: ['fh', 's3', 'fh>s3'], tone: 'ok' },
          ],
        },
        {
          label: 'One export to S3',
          nodes: [{ id: 'log', at: [0.3, 0], label: 'CloudWatch\nLogs', icon: 'file' }, { id: 'wait', at: [1.5, 0], label: 'Up to 12 h', icon: 'clock' }, { id: 's3', at: [2.7, 0], label: 'S3', icon: 'bucket' }],
          edges: [['log>wait'], ['wait>s3']],
          steps: [
            { text: 'CreateExportTask copies a log group to S3. The log data may need up to 12 hours before it can be exported.', on: ['log', 'wait', 'log>wait'] },
            { text: 'This is fine for a single copy. It is wrong as soon as the question says real time or near real time.', on: ['s3'], off: ['wait>s3'], tone: 'bad' },
          ],
        },
        {
          label: 'Many accounts',
          nodes: [
            { id: 'a', at: [0, 0.1], label: 'Account A', icon: 'file' }, { id: 'b', at: [0, 1.4], label: 'Account B', icon: 'file' },
            { id: 'k', at: [1.3, 0.75], label: 'Kinesis', icon: 'stream' }, { id: 'fh', at: [2.2, 0.75], label: 'Firehose', icon: 'truck' }, { id: 's3', at: [3.1, 0.75], label: 'S3', icon: 'bucket' },
          ],
          edges: [['a>k'], ['b>k'], ['k>fh'], ['fh>s3']],
          steps: [
            { text: 'Each account and Region has its own subscription filter.', on: ['a', 'b'] },
            { text: 'All of them point to one stream in a central account. That account must allow it with a destination policy and a role.', on: ['a', 'b', 'k', 'a>k', 'b>k'] },
            { text: 'Firehose stores everything in one bucket.', on: ['k', 'fh', 's3', 'k>fh', 'fh>s3'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

const LINES = [
  ['12:01', '10.0.0.5', 'INFO', 'user signed in'], ['12:02', '10.0.0.9', 'ERROR', 'payment failed'], ['12:02', '10.0.0.9', 'ERROR', 'payment failed'],
  ['12:03', '10.0.0.5', 'INFO', 'page opened'], ['12:04', '10.0.0.7', 'ERROR', 'time-out'], ['12:05', '10.0.0.9', 'ERROR', 'payment failed'],
]
const ASK = {
  all: { label: 'Show all', code: 'fields @timestamp, ip, level, message' },
  error: { label: 'Only errors', code: 'fields @timestamp, ip, message\n| filter level = "ERROR"' },
  count: { label: 'Errors per IP', code: 'filter level = "ERROR"\n| stats count() as errors by ip\n| sort errors desc' },
} as const

/** Ask the diary a question. */
export function LogQuestion() {
  const [ask, setAsk] = useState<keyof typeof ASK>('all')
  const rows = LINES.filter((l) => ask === 'all' || l[2] === 'ERROR')
  const counts = [...new Set(rows.map((r) => r[1]))].map((ip) => ({ ip, n: rows.filter((r) => r[1] === ip).length })).sort((a, b) => b.n - a.n)
  return (
    <>
      <p className="try">Logs Insights answers questions about stored logs. Choose a question.</p>
      <Choice label="Question" value={ask} onChange={setAsk} options={Object.entries(ASK).map(([value, v]) => ({ value: value as keyof typeof ASK, label: v.label }))} />
      <pre className="stmt">{ASK[ask].code}</pre>
      {ask === 'count' ? (
        <ul className="hbars" aria-live="polite">{counts.map((c) => <li key={c.ip}><span><b>{c.ip}</b> {c.n} {c.n === 1 ? 'error' : 'errors'}</span><div className="track"><div style={{ width: `${(c.n / counts[0].n) * 100}%` }} /></div></li>)}</ul>
      ) : (
        <table aria-live="polite"><tbody>{rows.map((l, i) => <tr key={i}>{l.map((v, k) => <td key={k} className={v === 'ERROR' ? 'flag' : ''}>{v}</td>)}</tr>)}</tbody></table>
      )}
      <p className="result ok" aria-live="polite"><b>{ask === 'count' ? '10.0.0.9 has a problem. ' : `${rows.length} lines. `}</b>{ask === 'count' ? 'You can put this result on a dashboard.' : 'Logs Insights searches logs that are already stored. It is not a live stream.'}</p>
    </>
  )
}

const LOAD: (number | null)[] = [null, null, 42, 55, 88, 51, 60, 84, 90, 95, 91, 62, 50, 44]
const LIGHT: Record<AlarmState, string> = { OK: 'var(--ok)', ALARM: '#e2483a', INSUFFICIENT_DATA: 'var(--d-steel)' }

/** Set the line and the patience of an alarm. */
export function SetTheLine() {
  const [line, setLine] = useState(80)
  const [m, setM] = useState('1')
  const [now, setNow] = useState(LOAD.length - 1)
  const need = Number(m)
  const states = alarmStates(LOAD, line, need, need)
  const rings = states.filter((s, i) => i <= now && s === 'ALARM' && states[i - 1] !== 'ALARM').length
  const state = states[now]
  const peakIgnored = now >= 4 && LOAD[4]! > line && !states.slice(4, 7).includes('ALARM')
  return (
    <>
      <p className="try">Each bar is one minute of CPU. Set the line, then choose how long the alarm must wait.</p>
      <Choice label="Go off after" value={m} onChange={setM} options={[{ value: '1', label: '1 minute over the line' }, { value: '3', label: '3 minutes in a row' }]} />
      <svg viewBox="0 0 460 180" role="img" aria-label={`State at minute ${now + 1}: ${state}`} style={{ width: '100%', background: 'var(--panel)', borderRadius: 8 }}>
        {LOAD.map((v, i) => (
          <g key={i} style={{ opacity: i <= now ? 1 : 0.25 }}>
            {v === null ? <text x={24 + i * 31} y="130" textAnchor="middle" style={{ font: '700 18px var(--head)', fill: 'var(--soft)' }}>?</text> : <rect x={13 + i * 31} y={140 - v * 1.25} width="22" height={v * 1.25} style={{ fill: v > line ? 'var(--orange)' : '#1f6fae' }} />}
            <circle cx={24 + i * 31} cy="160" r="8" style={{ fill: LIGHT[states[i]] }} />
          </g>
        ))}
        <path d={`M6 ${140 - line * 1.25}h448`} style={{ stroke: '#e2483a', strokeWidth: 3, strokeDasharray: '10 6' }} />
      </svg>
      <label className="slider"><span>The line is at {line} percent</span><input type="range" min="45" max="98" value={line} onChange={(e) => setLine(Number(e.target.value))} /></label>
      <label className="slider"><span>Now it is minute {now + 1}</span><input type="range" min="0" max={LOAD.length - 1} value={now} onChange={(e) => setNow(Number(e.target.value))} /></label>
      <p className={`result ${state === 'ALARM' ? 'bad' : state === 'OK' ? 'ok' : ''}`} aria-live="polite"><b>{state}. </b>{state === 'INSUFFICIENT_DATA' ? 'No readings yet, so the alarm cannot decide.' : `The siren started ${rings} ${rings === 1 ? 'time' : 'times'} so far. `}{state !== 'INSUFFICIENT_DATA' && (need === 1 ? 'One minute over the line is enough.' : peakIgnored ? 'It ignores the short peak at minute 5.' : 'It waits for three minutes over the line in a row.')}</p>
      <p className="note">Sample data. The dots below the bars show the state in each minute.</p>
    </>
  )
}

/** Two alarms and one siren. */
export function TwoIntoOne() {
  const [cpu, setCpu] = useState(true)
  const [disk, setDisk] = useState(false)
  const [how, setHow] = useState<'and' | 'or'>('and')
  const on = composite(cpu, disk, how)
  const box = (x: number, y: number, label: string, hot: boolean) => (
    <g>
      <rect x={x} y={y} width="130" height="50" rx="8" style={{ fill: hot ? '#e2483a' : 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 2 }} />
      <text x={x + 65} y={y + 32} textAnchor="middle" style={{ font: '600 21px var(--head)', fill: hot ? '#fff' : 'var(--ink)' }}>{label}</text>
    </g>
  )
  return (
    <>
      <p className="try">Set off the two normal alarms. The composite alarm decides if you are woken.</p>
      <div className="choice">
        <button type="button" aria-pressed={cpu} onClick={() => setCpu(!cpu)}>CPU alarm</button>
        <button type="button" aria-pressed={disk} onClick={() => setDisk(!disk)}>Disk alarm</button>
      </div>
      <Choice label="Combine with" value={how} onChange={setHow} options={[{ value: 'and', label: 'AND' }, { value: 'or', label: 'OR' }]} />
      <svg viewBox="0 0 460 150" role="img" aria-label={on ? 'The composite alarm is on' : 'The composite alarm is off'} style={{ width: '100%' }}>
        <path d="M136 36l74 32M136 114l74-32M296 75h54" style={{ stroke: 'var(--soft)', strokeWidth: 3 }} />
        {box(6, 11, 'CPU high', cpu)}{box(6, 89, 'Disk busy', disk)}
        <circle cx="253" cy="75" r="42" style={{ fill: on ? '#e2483a' : 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 2 }} />
        <text x="253" y="82" textAnchor="middle" style={{ font: '700 21px var(--head)', fill: on ? '#fff' : 'var(--ink)' }}>{how.toUpperCase()}</text>
        <g style={{ opacity: on ? 1 : 0.25 }}><Glyph name="bell" x={360} y={30} size={88} /></g>
      </svg>
      <p className={`result ${on ? 'bad' : 'ok'}`} aria-live="polite"><b>{on ? 'You are woken. ' : 'You sleep. '}</b>{how === 'and' ? (on ? 'Both are wrong at the same time. This is a real problem.' : 'One alarm alone is not enough. This is how a composite alarm removes noise.') : on ? 'With OR, one alarm is enough.' : 'Nothing is wrong.'}</p>
    </>
  )
}

const FAULTS = {
  host: { label: 'Hardware below', layer: 0, check: 'System status check', metric: 'StatusCheckFailed_System', act: 'Recover the instance. AWS moves it to healthy hardware.', ok: true },
  disk: { label: 'EBS disk', layer: 1, check: 'Attached EBS status check', metric: 'StatusCheckFailed_AttachedEBS', act: 'Look at the volume. Replace it or restore a snapshot.', ok: false },
  os: { label: 'System inside', layer: 2, check: 'Instance status check', metric: 'StatusCheckFailed_Instance', act: 'Reboot, or repair the settings. New hardware would not help.', ok: false },
} as const

/** Which layer broke, and does a move to other hardware help? */
export function WhichLayer() {
  const [f, setF] = useState<keyof typeof FAULTS>('host')
  const [moved, setMoved] = useState(false)
  const x = FAULTS[f]
  const text = { font: '600 21px var(--head)' } as const
  const strip = (y: number, label: string, broken: boolean) => (
    <g>
      <rect x="40" y={y} width="150" height="36" rx="5" style={{ fill: broken ? '#b81f14' : 'var(--sky-pale)', stroke: 'var(--ink)', strokeWidth: 1.5 }} />
      <text x="115" y={y + 24} textAnchor="middle" style={{ ...text, fill: broken ? '#fff' : 'var(--ink)' }}>{label}</text>
    </g>
  )
  return (
    <>
      <p className="try">Break one layer and read which check fails. Then move the server to another machine. Does the fault stay behind?</p>
      <Choice label="Broken" value={f} onChange={(v) => { setF(v); setMoved(false) }} options={Object.entries(FAULTS).map(([value, v]) => ({ value: value as keyof typeof FAULTS, label: v.label }))} />
      <svg viewBox="0 0 460 256" role="img" aria-label={`${x.label} is broken. The server runs on machine ${moved ? 'B' : 'A'}`} style={{ width: '100%' }}>
        {[0, 1].map((i) => {
          const dead = i === 0 && f === 'host'
          return (
            <g key={i} transform={`translate(${i * 230} 0)`}>
              <rect className="s-steel" x="16" y="176" width="198" height="74" rx="6" />
              <path className="s-ink" d="M28 186h174v22H28z" />
              {[42, 58, 74].map((cx) => <circle key={cx} className={dead ? 's-red' : 's-window'} cx={cx} cy="197" r="5" />)}
              <text x="115" y="236" textAnchor="middle" style={{ ...text, fill: '#10223a' }}>Machine {i ? 'B' : 'A'}</text>
              {dead && <path d="M188 174l-12 26 16 8-14 42" style={{ fill: 'none', stroke: '#b81f14', strokeWidth: 6 }} />}
            </g>
          )
        })}
        <g style={{ transform: `translateX(${moved ? 230 : 0}px)`, transition: 'transform 0.6s' }}>
          <rect x="28" y="8" width="174" height="164" rx="8" style={{ fill: 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 2 }} />
          {strip(18, 'System inside', f === 'os')}
          {strip(62, 'EBS disk', f === 'disk')}
          <rect x="40" y="108" width="150" height="54" rx="5" style={{ fill: 'var(--orange)' }} />
          <text x="115" y="131" textAnchor="middle" style={{ ...text, fill: 'var(--orange-ink)' }}>i-0a1b2c</text>
          <text x="115" y="154" textAnchor="middle" style={{ ...text, fill: 'var(--orange-ink)' }}>10.0.0.5</text>
        </g>
      </svg>
      <div className="row-buttons"><button type="button" className={moved ? '' : 'primary'} onClick={() => setMoved(!moved)}>{moved ? 'Go back' : 'Recover the instance'}</button></div>
      <p className={`result ${moved ? (x.ok ? 'ok' : 'bad') : ''}`} aria-live="polite">
        {moved
          ? x.ok ? <><b>Healthy again, with the same name tag. </b>The ID, the private, public and Elastic IP, the metadata and the placement group stay. The memory is empty.</> : <><b>The fault moved with it. </b>Recovery changes the hardware only. {x.act}</>
          : <><b>{x.check} fails. </b>Metric: <code style={{ overflowWrap: 'anywhere' }}>{x.metric}</code>. {x.act}</>}
      </p>
      <p className="note">The ID and the address are samples.</p>
    </>
  )
}

export function PickALens() {
  return (
    <Chooser
      try="What do you need to look at? Take the lens with that name."
      start="what"
      tree={{
        what: { ask: 'What is the question about?', options: [{ label: 'Containers on ECS, EKS or Fargate', go: 'cont' }, { label: 'Lambda functions', go: 'lam' }, { label: 'Who causes the most, a top ten', go: 'contr' }, { label: 'A whole application on EC2', go: 'app' }, { label: 'The network to our own building', go: 'net' }, { label: 'Something in log text or API calls', go: 'log' }] },
        log: { ask: 'Which of the two?', options: [{ label: 'Search and count log lines', go: 'li' }, { label: 'Unusual rate of API calls', go: 'ti' }] },
        cont: { answer: 'Container Insights', why: 'Metrics and logs of clusters, services and tasks.', clue: 'ECS, EKS, Fargate, Kubernetes' },
        lam: { answer: 'Lambda Insights', why: 'Memory, CPU time and cold starts. Added as a layer.', clue: 'serverless, cold start, function memory' },
        contr: { answer: 'Contributor Insights', why: 'Ranks the top contributors from log data.', clue: 'top talkers, top N, heaviest users' },
        app: { answer: 'Application Insights', why: 'Builds dashboards and points at possible problems.', clue: '.NET, Java, IIS, automatic dashboard' },
        net: { answer: 'Network Synthetic Monitor', why: 'Test packets over Direct Connect or VPN, without agents.', clue: 'packet loss, latency, hybrid network' },
        li: { answer: 'CloudWatch Logs Insights', why: 'A query language for logs.', clue: 'query logs, count ERROR' },
        ti: { answer: 'CloudTrail Insights', why: 'Compares API activity with the normal level.', clue: 'unusual activity, burst of IAM actions' },
      }}
    />
  )
}
