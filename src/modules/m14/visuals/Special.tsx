import { useState } from 'react'
import { Choice, Flow, Sorter } from '../../../engine/kit/index.ts'

export function WhoseCopy() {
  return (
    <Sorter
      try="One word in the question decides. Send it to the right database."
      bins={[
        { id: 'doc', label: 'DocumentDB', hint: 'The leaf' },
        { id: 'key', label: 'Keyspaces', hint: 'The seer' },
        { id: 'dyn', label: 'DynamoDB', hint: 'AWS\'s own' },
      ]}
      items={[
        { name: 'MongoDB', does: 'Move it, keep the code', bin: 'doc', why: 'DocumentDB works with MongoDB drivers.' },
        { name: 'CQL', does: 'All queries are written in it', bin: 'key', why: 'CQL is the Cassandra Query Language.' },
        { name: 'New serverless app', does: 'No old database, key lookups', bin: 'dyn', why: 'Nothing has to stay compatible, so take the serverless service made by AWS.' },
        { name: 'Cassandra cluster', does: 'Too much work to run', bin: 'key', why: 'Keyspaces is the managed version and is serverless.' },
        { name: 'JSON with MongoDB tools', does: 'Developers want to keep the tools', bin: 'doc', why: 'JSON alone could be DynamoDB. MongoDB tools make it DocumentDB.' },
        { name: 'Microsecond reads with DAX', does: 'A cache in front', bin: 'dyn', why: 'DAX is a cache for DynamoDB only.' },
      ]}
    />
  )
}

const PEOPLE: Record<string, [number, number]> = { Ana: [60, 90], Ben: [170, 40], Cleo: [170, 140], Dan: [290, 40], Eva: [290, 140], Finn: [400, 40], Gus: [400, 140] }
const LINKS = [['Ana', 'Ben'], ['Ana', 'Cleo'], ['Ben', 'Dan'], ['Cleo', 'Eva'], ['Dan', 'Finn'], ['Eva', 'Gus'], ['Eva', 'Finn']]
function reach(steps: number) {
  const seen = new Map([['Ana', 0]])
  for (let s = 1; s <= steps; s++) for (const [a, b] of LINKS) {
    if (seen.get(a) === s - 1 && !seen.has(b)) seen.set(b, s)
    if (seen.get(b) === s - 1 && !seen.has(a)) seen.set(a, s)
  }
  return seen
}

/** Follow friendships from Ana. */
export function FriendSteps() {
  const [steps, setSteps] = useState(1)
  const seen = reach(steps)
  return (
    <>
      <p className="try">Start at Ana. Move the slider to walk further through the net.</p>
      <svg viewBox="0 0 460 180" role="img" aria-label={`${seen.size - 1} people found within ${steps} steps`} style={{ width: '100%' }}>
        {LINKS.map(([a, b]) => {
          const on = seen.has(a) && seen.has(b) && seen.get(a) !== seen.get(b)
          return <path key={a + b} d={`M${PEOPLE[a]}L${PEOPLE[b]}`} style={{ stroke: on ? 'var(--orange-text)' : 'var(--line)', strokeWidth: on ? 5 : 3 }} />
        })}
        {Object.entries(PEOPLE).map(([name, [x, y]]) => (
          <g key={name}>
            <circle cx={x} cy={y} r="25" style={{ fill: seen.has(name) ? 'var(--orange)' : 'var(--panel)', stroke: 'var(--ink)', strokeWidth: name === 'Ana' ? 4 : 2 }} />
            <text x={x} y={y + 6} textAnchor="middle" style={{ font: '600 18px var(--head)', fill: seen.has(name) ? 'var(--orange-ink)' : 'var(--ink)' }}>{name}</text>
          </g>
        ))}
      </svg>
      <label className="slider"><span>{steps} {steps === 1 ? 'step' : 'steps'} from Ana</span><input type="range" min="1" max="3" value={steps} onChange={(e) => setSteps(Number(e.target.value))} /></label>
      <p className="result ok" aria-live="polite"><b>{seen.size - 1} people found. </b>A relational database joins the friends table {steps} {steps === 1 ? 'time' : 'times'}, and each join is slower on a large table. Neptune follows {steps} {steps === 1 ? 'rope' : 'ropes'} from the knot it stands on.</p>
    </>
  )
}

const TEMPS = Array.from({ length: 60 }, (_, i) => 21 + Math.sin(i / 7) * 3 + Math.sin(i * 2.7) * 1.4 + (i === 41 ? 5 : 0))

/** Averages over time, and where old readings live. */
export function SensorTime() {
  const [every, setEvery] = useState('1')
  const [age, setAge] = useState(1)
  const step = Number(every)
  const points = Array.from({ length: 60 / step }, (_, i) => {
    const part = TEMPS.slice(i * step, (i + 1) * step)
    return [30 + (i * step + step / 2) * 6.8, 150 - (part.reduce((a, b) => a + b, 0) / part.length - 15) * 10]
  })
  const warm = age <= 24
  return (
    <>
      <p className="try">One hour from a sensor. Change the window of the average, then let the readings grow old.</p>
      <Choice label="Average per" value={every} onChange={setEvery} options={[{ value: '1', label: 'Minute' }, { value: '5', label: '5 minutes' }, { value: '15', label: '15 minutes' }]} />
      <svg viewBox="0 0 460 178" role="img" aria-label={`Temperature, one point per ${every} minutes`} style={{ width: '100%', background: 'var(--panel)', borderRadius: 8 }}>
        <path d="M30 10v140h412" style={{ fill: 'none', stroke: 'var(--ink)', strokeWidth: 2 }} />
        <polyline points={points.map((p) => p.join(',')).join(' ')} style={{ fill: 'none', stroke: 'var(--orange-text)', strokeWidth: 3 }} />
        {step > 1 && points.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" style={{ fill: 'var(--orange)' }} />)}
        <text x="30" y="171" style={{ font: '19px var(--body)', fill: 'var(--soft)' }}>12:00</text><text x="442" y="171" textAnchor="end" style={{ font: '19px var(--body)', fill: 'var(--soft)' }}>13:00</text>
      </svg>
      <label className="slider"><span>The readings are {age} {age === 1 ? 'hour' : 'hours'} old</span><input type="range" min="1" max="72" value={age} onChange={(e) => setAge(Number(e.target.value))} /></label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 10 }}>
        <div className={warm ? 'group in' : 'group'}><b>Memory</b><span>Fast, costs more. For fresh readings.</span></div>
        <div className={warm ? 'group' : 'group in'}><b>Cheap storage</b><span>Slower, costs little. For history.</span></div>
      </div>
      <p className="result ok" aria-live="polite"><b>{warm ? 'Still in memory. ' : 'Moved by itself. '}</b>{warm ? 'You set how long readings stay here. This sample uses 24 hours.' : 'The same SQL query finds them. You did nothing.'}</p>
      <p className="note">Temperatures and the 24 hour limit are samples.</p>
    </>
  )
}

const CARDS = [
  { id: 'p-17', title: 'Museum ticket', text: 'Entry for one day' },
  { id: 'p-22', title: 'Poster', text: 'Print from the museum shop' },
  { id: 'p-31', title: 'Music box', text: 'Plays an old song' },
  { id: 'p-48', title: 'Tea mug', text: 'White, 300 ml' },
]
function Mark({ text, term }: { text: string; term: string }) {
  const at = term ? text.toLowerCase().indexOf(term) : -1
  return at < 0 ? <>{text}</> : <>{text.slice(0, at)}<mark>{text.slice(at, at + term.length)}</mark>{text.slice(at + term.length)}</>
}

/** Key lookup against free text search. */
export function HalfAWord() {
  const [engine, setEngine] = useState<'dynamo' | 'open'>('dynamo')
  const [term, setTerm] = useState('mus')
  const byKey = engine === 'dynamo'
  const hits = CARDS.filter((c) => (byKey ? c.id === term : [c.id, c.title, c.text].some((f) => f.toLowerCase().includes(term))))
  return (
    <>
      <p className="try">Search the same products with both services. Try all four words.</p>
      <Choice label="Ask" value={engine} onChange={setEngine} options={[{ value: 'dynamo', label: 'DynamoDB by key' }, { value: 'open', label: 'OpenSearch' }]} />
      <Choice label="Search for" value={term} onChange={setTerm} options={['mus', 'print', 'p-31', 'tea'].map((v) => ({ value: v, label: v }))} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
        {CARDS.map((c) => {
          const hit = hits.includes(c)
          return <div key={c.id} className={hit ? 'group in' : 'group'} style={{ opacity: hit ? 1 : 0.55 }}><code>{c.id}</code><b>{hit && !byKey ? <Mark text={c.title} term={term} /> : c.title}</b><span>{hit && !byKey ? <Mark text={c.text} term={term} /> : c.text}</span></div>
        })}
      </div>
      <p className={`result ${hits.length ? 'ok' : 'bad'}`} aria-live="polite"><b>{hits.length} found. </b>{byKey ? (hits.length ? 'The full key works, and it is very fast.' : 'A fast lookup needs the exact key. Part of a word means reading the whole table.') : 'Every field is searched, and part of a word is enough.'}</p>
    </>
  )
}

export function FeedTheDesk() {
  return (
    <Flow
      try="OpenSearch needs a copy of the data. Follow three ways to feed it."
      choose="The data comes from"
      modes={[
        {
          label: 'DynamoDB',
          nodes: [
            { id: 'app', at: [0, 0.6], label: 'Application', icon: 'user' }, { id: 'db', at: [1.1, 0], label: 'DynamoDB', icon: 'database' },
            { id: 'st', at: [2, 0], label: 'Streams', icon: 'stream' }, { id: 'fn', at: [3, 0], label: 'Lambda', icon: 'function' }, { id: 'os', at: [3, 1.2], label: 'OpenSearch', icon: 'eye' },
          ],
          edges: [['app>db'], ['db>st'], ['st>fn'], ['fn>os'], ['app>os', 'search']],
          steps: [
            { text: 'The application writes a product to DynamoDB. This table holds the truth.', on: ['app', 'db', 'app>db'] },
            { text: 'DynamoDB Streams records the change, and Lambda is started by it.', on: ['db', 'st', 'fn', 'db>st', 'st>fn'] },
            { text: 'Lambda copies the change into OpenSearch.', on: ['fn', 'os', 'fn>os'] },
            { text: 'Customers search by word in OpenSearch. With the key they found, the application reads the full item from DynamoDB.', on: ['app', 'os', 'db', 'app>os', 'app>db'], tone: 'ok' },
          ],
        },
        {
          label: 'CloudWatch Logs',
          nodes: [
            { id: 'log', at: [0, 0.6], label: 'Logs', icon: 'file' }, { id: 'sub', at: [1, 0.6], label: 'Subscription\nfilter', icon: 'gate' },
            { id: 'fn', at: [2, 0], label: 'Lambda', icon: 'function' }, { id: 'fh', at: [2, 1.2], label: 'Data\nFirehose', icon: 'truck' }, { id: 'os', at: [3, 0.6], label: 'OpenSearch', icon: 'eye' },
          ],
          edges: [['log>sub'], ['sub>fn'], ['sub>fh'], ['fn>os'], ['fh>os']],
          steps: [
            { text: 'A subscription filter passes on the log lines you want.', on: ['log', 'sub', 'log>sub'] },
            { text: 'Through Lambda the lines arrive in real time.', on: ['sub', 'fn', 'os', 'sub>fn', 'fn>os'], tone: 'ok' },
            { text: 'Through Data Firehose they arrive in near real time, because Firehose collects a batch first. There is no code to write.', on: ['sub', 'fh', 'os', 'sub>fh', 'fh>os'], tone: 'ok' },
          ],
        },
        {
          label: 'Kinesis',
          nodes: [
            { id: 'k', at: [0, 0.6], label: 'Kinesis\nData Streams', icon: 'stream' }, { id: 'fn', at: [1.5, 0], label: 'Lambda', icon: 'function' },
            { id: 'fh', at: [1.5, 1.2], label: 'Data\nFirehose', icon: 'truck' }, { id: 'os', at: [3, 0.6], label: 'OpenSearch', icon: 'eye' },
          ],
          edges: [['k>fn'], ['k>fh'], ['fn>os'], ['fh>os']],
          steps: [
            { text: 'Your own Lambda code reads the stream and writes at once. This is real time.', on: ['k', 'fn', 'os', 'k>fn', 'fn>os'], tone: 'ok' },
            { text: 'Data Firehose delivers batches without code. This is near real time. A Lambda function can still change the records on the way.', on: ['k', 'fh', 'os', 'k>fh', 'fh>os'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}
