import { useState } from 'react'
import { Choice, Flow, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { type EmrNode, emrAfterSpotLoss, filesRead, filesReadInTotal, LAKE_COLUMNS, LAKE_ROWS, lakeAllows, type Reader } from '../logic.ts'

export function GluePaths() {
  return (
    <Flow
      try="Glue has two jobs. Follow the bench first, then the cabinet."
      choose="Job"
      modes={[
        {
          label: 'Convert to Parquet',
          nodes: [
            { id: 'in', at: [0, 1], label: 'S3, raw CSV', icon: 'bucket' }, { id: 'fn', at: [0.8, 0], label: 'Lambda', icon: 'function' },
            { id: 'gl', at: [1.6, 1], label: 'Glue job', icon: 'gear' }, { id: 'out', at: [3, 1], label: 'S3, Parquet', icon: 'bucket' }, { id: 'ath', at: [3, 0], label: 'Athena', icon: 'user' },
          ],
          edges: [['in>fn'], ['fn>gl'], ['in>gl', 'extract'], ['gl>out', 'load'], ['ath>out']],
          steps: [
            { text: 'A CSV file lands in the first bucket. That event starts the Glue job, through Lambda or an EventBridge rule.', on: ['in', 'fn', 'gl', 'in>fn', 'fn>gl'] },
            { text: 'Extract: Glue reads the raw file. Transform: it cleans the rows and changes the format.', on: ['in', 'gl', 'in>gl'] },
            { text: 'Load: Glue writes Parquet to a second bucket.', on: ['gl', 'out', 'gl>out'] },
            { text: 'Athena now reads only the columns it needs, so each query is cheaper and faster.', on: ['ath', 'out', 'ath>out'], tone: 'ok' },
          ],
        },
        {
          label: 'Fill the catalog',
          nodes: [
            { id: 's3', at: [0, 0], label: 'S3', icon: 'bucket' }, { id: 'rds', at: [0, 1.2], label: 'RDS', icon: 'database' }, { id: 'dyn', at: [0, 2.4], label: 'DynamoDB', icon: 'database' },
            { id: 'cr', at: [1, 1.2], label: 'Crawler', icon: 'robot' }, { id: 'cat', at: [2, 1.2], label: 'Data\nCatalog', icon: 'folder' },
            { id: 'ath', at: [3, 0], label: 'Athena', icon: 'user' }, { id: 'sp', at: [3, 1.2], label: 'Spectrum', icon: 'server' }, { id: 'emr', at: [3, 2.4], label: 'EMR', icon: 'users' },
          ],
          edges: [['s3>cr'], ['rds>cr'], ['dyn>cr'], ['cr>cat'], ['cat>ath'], ['cat>sp'], ['cat>emr']],
          steps: [
            { text: 'A crawler visits your data and works out the columns and types.', on: ['s3', 'rds', 'dyn', 'cr', 's3>cr', 'rds>cr', 'dyn>cr'] },
            { text: 'It writes a card for each table. Only the description is copied. The data stays in place.', on: ['cr', 'cat', 'cr>cat'] },
            { text: 'Athena, Redshift Spectrum and EMR all read the same catalog.', on: ['cat', 'ath', 'sp', 'emr', 'cat>ath', 'cat>sp', 'cat>emr'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

/** One file lands per day. How much does the job read? */
export function Bookmarks() {
  const [day, setDay] = useState(4)
  const [bookmark, setBookmark] = useState(false)
  return (
    <>
      <p className="try">One new file lands each day, and the job runs each night. Move the day forward, then turn the bookmark on.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, minmax(0,1fr))', gap: 4 }} role="img" aria-label={`Day ${day}: ${filesRead(day, bookmark)} files are read`}>
        {Array.from({ length: 10 }, (_, i) => {
          const exists = i < day
          const read = exists && (!bookmark || i === day - 1)
          return (
            <div key={i} style={{ background: read ? 'var(--orange)' : 'var(--panel)', color: read ? 'var(--orange-ink)' : 'var(--ink)', opacity: exists ? 1 : 0.3, borderRadius: 4, padding: '6px 2px', display: 'grid', justifyItems: 'center', fontSize: 13 }}>
              <svg viewBox="0 0 48 48" width="100%" style={{ maxWidth: 32 }} aria-hidden="true"><Glyph name="file" /></svg>{i + 1}
            </div>
          )
        })}
      </div>
      <label className="slider"><span>Tonight is day {day}</span><input type="range" min="1" max="10" value={day} onChange={(e) => setDay(Number(e.target.value))} /></label>
      <label className="check"><input type="checkbox" checked={bookmark} onChange={(e) => setBookmark(e.target.checked)} /> Job bookmark is on</label>
      <p className={`result ${bookmark || day === 1 ? 'ok' : 'bad'}`} aria-live="polite"><b>{filesRead(day, bookmark)} read tonight, {filesReadInTotal(day, bookmark)} since day 1. </b>{bookmark ? 'The job remembers what it has done.' : day === 1 ? 'Nothing is repeated yet. Move the day forward.' : 'Old files are processed again each night. You pay for the repeat.'}</p>
    </>
  )
}

const CREW: { id: EmrNode; name: string; job: string }[] = [
  { id: 'master', name: 'Master', job: 'Boss of the cluster' },
  { id: 'core', name: 'Core', job: 'Works and stores data' },
  { id: 'task', name: 'Task', job: 'Only works' },
]
const LOSS = {
  ended: ['The cluster is gone. ', 'Without the master node nobody leads the work.', 'bad'],
  data: ['Data is at risk. ', 'Core nodes store blocks of data. When AWS takes one back, copies may be lost and the job can fail.', 'bad'],
  slower: ['The job only runs slower. ', 'Task nodes store nothing. This is the right place for Spot.', 'ok'],
  safe: ['Nothing happens, but you pay full price. ', 'Try Spot on one kind of node.', 'ok'],
} as const

/** Which part of the crew may run on Spot? */
export function CrewOnSpot() {
  const [spot, setSpot] = useState<EmrNode[]>(['core'])
  const [taken, setTaken] = useState(false)
  const [head, text, tone] = LOSS[emrAfterSpotLoss(spot)]
  return (
    <>
      <p className="try">Choose which nodes run on cheap Spot Instances. Then let AWS take Spot capacity back.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
        {CREW.map((n) => {
          const cheap = spot.includes(n.id)
          const lost = cheap && taken
          return (
            <button key={n.id} type="button" aria-pressed={cheap} onClick={() => { setTaken(false); setSpot(cheap ? spot.filter((x) => x !== n.id) : [...spot, n.id]) }} style={{ flexDirection: 'column', gap: 4, background: 'var(--panel)', color: 'var(--ink)', borderColor: cheap ? 'var(--orange)' : 'var(--line)', borderWidth: 3, padding: '12px 4px' }}>
              <svg viewBox="0 0 48 48" width="52" aria-hidden="true" style={{ opacity: lost ? 0.25 : 1 }}><Glyph name={n.id === 'master' ? 'user' : n.id === 'core' ? 'database' : 'gear'} /></svg>
              <b>{n.name}</b><small>{n.job}</small><small style={{ color: lost ? 'var(--bad)' : 'var(--orange-text)', fontWeight: 700 }}>{lost ? 'Taken away' : cheap ? 'Spot' : 'On-Demand'}</small>
            </button>
          )
        })}
      </div>
      <div className="row-buttons"><button type="button" className={taken ? '' : 'primary'} onClick={() => setTaken(!taken)}>{taken ? 'Give capacity back' : 'AWS takes Spot back'}</button></div>
      <p className={`result ${taken ? tone : ''}`} aria-live="polite">{taken ? <><b>{head}</b>{text}</> : 'Everything runs. Spot is cheap because AWS may take it back with two minutes of warning.'}</p>
    </>
  )
}

const READERS: Record<Reader, string> = { hr: 'HR team', marketing: 'Marketing', spain: 'Spain office' }

/** One rule at the gate, the same view in every tool. */
export function LakeGate() {
  const [who, setWho] = useState<Reader>('marketing')
  const [tool, setTool] = useState<'Athena' | 'Redshift' | 'EMR'>('Athena')
  const [gate, setGate] = useState(true)
  return (
    <>
      <p className="try">Choose who comes to the lake and with which tool. Then try it without the gate.</p>
      <Choice label="Reader" value={who} onChange={setWho} options={Object.entries(READERS).map(([value, label]) => ({ value: value as Reader, label }))} />
      <Choice label="Tool" value={tool} onChange={setTool} options={(['Athena', 'Redshift', 'EMR'] as const).map((v) => ({ value: v, label: v }))} />
      <label className="check"><input type="checkbox" checked={gate} onChange={(e) => setGate(e.target.checked)} /> Lake Formation guards the lake</label>
      <table>
        <thead><tr>{LAKE_COLUMNS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {LAKE_ROWS.map((row, r) => <tr key={row[0]}>{row.map((v, c) => {
            const ok = !gate || lakeAllows(who, r, c)
            return <td key={v} style={{ background: ok ? 'var(--panel)' : 'var(--line)', color: ok ? 'var(--ink)' : 'var(--soft)', paddingLeft: 8 }}>{ok ? v : 'hidden'}</td>
          })}</tr>)}
        </tbody>
      </table>
      <p className={`result ${gate ? 'ok' : 'bad'}`} aria-live="polite">
        {gate
          ? <><b>{who === 'hr' ? 'Full view. ' : who === 'marketing' ? 'The salary column is hidden. ' : 'Only rows for Spain. '}</b>The rule is set once in Lake Formation. Switch the tool: the view through {tool} is the same as through the others.</>
          : <><b>Everyone who can read the file sees all of it. </b>An S3 permission covers a whole object. It cannot hide a column or a row, so you would have to build rules in each tool.</>}
      </p>
      <p className="note">Names and salaries are samples.</p>
    </>
  )
}

export function Pipeline() {
  return (
    <Flow
      try="Build a typical exam pipeline: real time, serverless, SQL, dashboards."
      modes={[
        {
          label: 'Batch into S3',
          nodes: [
            { id: 'iot', at: [0, 0], label: 'Devices', icon: 'phone' }, { id: 'kds', at: [1, 0], label: 'Kinesis\nData Streams', icon: 'stream' }, { id: 'fh', at: [2, 0], label: 'Firehose', icon: 'truck' }, { id: 'raw', at: [3, 0], label: 'S3, raw', icon: 'bucket' },
            { id: 'fn', at: [2, 1.3], label: 'Lambda', icon: 'function' }, { id: 'ath', at: [3, 1.3], label: 'Athena', icon: 'eye' }, { id: 'rep', at: [3, 2.6], label: 'S3, reports', icon: 'bucket' }, { id: 'qs', at: [1.6, 2.6], label: 'QuickSight', icon: 'chart' }, { id: 'rs', at: [0.5, 1.4], label: 'Redshift\nServerless', icon: 'database' },
          ],
          edges: [['iot>kds'], ['kds>fh'], ['fn>fh', 'clean'], ['fh>raw'], ['raw>ath'], ['ath>rep'], ['rep>qs'], ['rep>rs']],
          steps: [
            { text: 'Collect: devices send events to AWS IoT Core, the entrance for devices. It passes them to Kinesis Data Streams in real time.', on: ['iot', 'kds', 'iot>kds'] },
            { text: 'Deliver: Data Firehose reads the stream. A Lambda function can clean each record on the way.', on: ['kds', 'fh', 'fn', 'kds>fh', 'fn>fh'] },
            { text: 'Store: Firehose writes to S3 about once a minute. That is near real time.', on: ['fh', 'raw', 'fh>raw'] },
            { text: 'Ask: Athena runs SQL on the files. A new file can start this through SQS and Lambda.', on: ['raw', 'ath', 'raw>ath'] },
            { text: 'Keep the answer: Athena writes its result to a second bucket.', on: ['ath', 'rep', 'ath>rep'] },
            { text: 'Show: QuickSight draws dashboards. The results can also be loaded into Redshift Serverless.', on: ['rep', 'qs', 'rs', 'rep>qs', 'rep>rs'], tone: 'ok' },
          ],
        },
        {
          label: 'Live with Flink',
          nodes: [
            { id: 'app', at: [0, 0.7], label: 'Payments', icon: 'coin' }, { id: 'kds', at: [1.3, 0], label: 'Kinesis\nData Streams', icon: 'stream' }, { id: 'msk', at: [1.3, 1.3], label: 'MSK (Kafka)', icon: 'queue' }, { id: 'fh', at: [1.3, 2.4], label: 'Firehose', icon: 'truck' },
            { id: 'fl', at: [2.9, 0.7], label: 'Flink', icon: 'gear' }, { id: 'out', at: [2.9, 2.2], label: 'Alert', icon: 'bell' },
          ],
          edges: [['app>kds'], ['app>msk'], ['kds>fl'], ['msk>fl'], ['fh>fl'], ['fl>out']],
          steps: [
            { text: 'Flink calculates while data moves, for example the total of the last minute. It can read Kinesis Data Streams.', on: ['app', 'kds', 'fl', 'app>kds', 'kds>fl'], tone: 'ok' },
            { text: 'It can also read Amazon MSK. Choose MSK when the company already uses Kafka.', on: ['app', 'msk', 'fl', 'app>msk', 'msk>fl'], tone: 'ok' },
            { text: 'It cannot read from Data Firehose. An option that says so is wrong.', on: ['fl'], off: ['fh', 'fh>fl'], tone: 'bad' },
            { text: 'The result goes out at once, for example as an alert.', on: ['fl', 'out', 'fl>out'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

export function KinesisOrKafka() {
  return (
    <Sorter
      try="Two belts that look alike. Which one does each fact belong to?"
      bins={[{ id: 'k', label: 'Kinesis Data Streams', hint: 'Made by AWS' }, { id: 'm', label: 'Amazon MSK', hint: 'Managed Kafka' }]}
      items={[
        { name: 'Shards', does: 'The lanes of the belt', bin: 'k', why: 'Kinesis has shards. Kafka has partitions in a topic.' },
        { name: 'Brokers in your VPC', does: 'Servers that hold the data', bin: 'm', why: 'MSK places Kafka brokers in your subnets, over several AZs.' },
        { name: 'Split and merge', does: 'More lanes, or fewer', bin: 'k', why: 'Shards can be split and merged. Kafka can only add partitions.' },
        { name: 'Keep data for years', does: 'As long as you pay for disks', bin: 'm', why: 'Kinesis stops at 365 days.' },
        { name: 'Existing Kafka code', does: 'Fewest changes', bin: 'm', why: 'It is real Kafka, so producers and consumers stay the same.' },
        { name: 'No cluster at all', does: 'Fewest things to run', bin: 'k', why: 'Kinesis on-demand has no servers to see. MSK also has a serverless type, but only choose it when Kafka is required.' },
      ]}
    />
  )
}

/** Publish first, then share with the right kind of group. */
export function ShareCharts() {
  const [published, setPublished] = useState(false)
  const [to, setTo] = useState<'iam' | 'group'>('iam')
  const [cls, setCls] = useState(false)
  const works = published && to === 'group'
  return (
    <>
      <p className="try">Share your analysis with finance. Set the switches until it works.</p>
      <div className="choice">
        <button type="button" aria-pressed={published} onClick={() => setPublished(!published)}>Publish as dashboard</button>
        <button type="button" aria-pressed={cls} onClick={() => setCls(!cls)}>Hide the salary column</button>
      </div>
      <Choice label="Share with" value={to} onChange={setTo} options={[{ value: 'iam', label: 'IAM group' }, { value: 'group', label: 'QuickSight group' }]} />
      <svg viewBox="0 0 460 170" role="img" aria-label={works ? 'Finance sees the dashboard' : 'Finance sees nothing'} style={{ width: '100%', background: 'var(--sky)', borderRadius: 8 }}>
        <rect className="s-ink" x="16" y="16" width="190" height="138" rx="6" /><rect className="s-paper" x="24" y="24" width="174" height="122" />
        {[40, 62, 50, 84, 96].map((h, i) => <rect key={i} className={i % 2 ? 's-orange' : 's-shirt'} x={36 + i * 31} y={134 - h} width="22" height={h} />)}
        <path className="s-arrow on" d="M214 85h36M242 76l9 9-9 9" style={works ? {} : { stroke: '#e2483a' }} />
        {!works && <path d="M222 72l22 26m0-26l-22 26" style={{ stroke: '#e2483a', strokeWidth: 5 }} />}
        <rect className="s-ink" x="258" y="30" width="110" height="82" rx="6" /><rect className={works ? 's-paper' : 's-steel'} x="264" y="36" width="98" height="70" />
        {works && [24, 37, 30, 50, 57].map((h, i) => (cls && i === 3 ? null : <rect key={i} className={i % 2 ? 's-orange' : 's-shirt'} x={270 + i * 18} y={100 - h} width="13" height={h} />))}
        <Glyph name="users" x={384} y={70} size={64} />
      </svg>
      <p className={`result ${works ? 'ok' : 'bad'}`} aria-live="polite">
        {works ? <><b>Finance sees the dashboard. </b>{cls ? 'The salary column is hidden with column-level security (Enterprise edition).' : 'They can also see the data under the charts. Hide what they must not see.'}</>
          : !published ? <><b>Nothing to share yet. </b>An analysis is your workbench. Publish it, and readers get a read-only dashboard.</>
            : <><b>An IAM group does not work. </b>QuickSight keeps its own list of users and groups.</>}
      </p>
    </>
  )
}
