import { useState } from 'react'
import { Choice, Chooser, Flow } from '../../../engine/kit/index.ts'
import { type Ask, cellsRead, placesVisited, queryCost, SAMPLE, scannedTb } from '../logic.ts'

const HEAD = ['ID', 'Name', 'City', 'Price', 'Date']
const ROWS = [['1', 'Ana', 'Rome', '20', '1 May'], ['2', 'Ben', 'Oslo', '35', '1 May'], ['3', 'Cleo', 'Lima', '12', '2 May'], ['4', 'Dan', 'Rome', '50', '3 May'], ['5', 'Eva', 'Cairo', '28', '3 May']]

/** Why a warehouse stores by column. */
export function RowOrColumn() {
  const [store, setStore] = useState<'row' | 'column'>('row')
  const [ask, setAsk] = useState<Ask>('average')
  const read = cellsRead(store, ask, 5, 5)
  const isRead = (r: number, c: number) => read.some(([a, b]) => a === r && b === c)
  const places = placesVisited(store, ask, 5, 5)
  const good = ask === 'average' ? store === 'column' : store === 'row'
  return (
    <>
      <p className="try">Pick a question, then switch how the table is stored. Orange cells must be read.</p>
      <Choice label="Question" value={ask} onChange={setAsk} options={[{ value: 'average', label: 'Average price of all orders' }, { value: 'order', label: 'Show order 3' }]} />
      <Choice label="Stored" value={store} onChange={setStore} options={[{ value: 'row', label: 'By row (RDS)' }, { value: 'column', label: 'By column (Redshift)' }]} />
      <div role="img" aria-label={`${read.length} of 25 cells are read`} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', columnGap: store === 'column' ? 10 : 0, rowGap: store === 'row' ? 8 : 0, fontSize: 14, textAlign: 'center' }}>
        {HEAD.map((h) => <b key={h}>{h}</b>)}
        {ROWS.flatMap((row, r) => row.map((v, c) => (
          <span key={`${r}${c}`} style={{ padding: '7px 2px', border: '1px solid var(--ink)', background: isRead(r, c) ? 'var(--orange)' : 'var(--panel)', color: isRead(r, c) ? 'var(--orange-ink)' : 'var(--ink)' }}>{v}</span>
        )))}
      </div>
      <p className={`result ${good ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{read.length} cells read, in {places} {places === 1 ? 'place' : 'places'} on disk. </b>
        {ask === 'average'
          ? store === 'row' ? 'Only the price is needed, but whole rows are read. With a billion orders this hurts.' : 'Only the price column is opened. This is why reports (OLAP) belong in Redshift.'
          : store === 'row' ? 'One order lies together in one row. This is why a shop (OLTP) belongs in RDS or Aurora.' : 'The order is spread over five columns, so five places are visited for one small answer.'}
      </p>
    </>
  )
}

export function RedshiftPaths() {
  return (
    <Flow
      try="Follow a query, a load, a query on S3 and a disaster."
      choose="Show"
      modes={[
        {
          label: 'Query a cluster',
          nodes: [
            { id: 'u', at: [0, 1], label: 'Analyst', icon: 'user' }, { id: 'l', at: [1.3, 1], label: 'Leader node', icon: 'server' },
            { id: 'a', at: [3, 0], label: 'Compute 1', icon: 'server' }, { id: 'b', at: [3, 1], label: 'Compute 2', icon: 'server' }, { id: 'c', at: [3, 2], label: 'Compute 3', icon: 'server' },
          ],
          edges: [['u>l', 'SQL'], ['l>a'], ['l>b'], ['l>c']],
          groups: [{ label: 'Redshift cluster', box: [0.8, 0, 3.2, 3] }],
          steps: [
            { text: 'The analyst sends SQL. The leader node makes a plan.', on: ['u', 'l', 'u>l'] },
            { text: 'The compute nodes each work on their part of the data at the same time.', on: ['l', 'a', 'b', 'c', 'l>a', 'l>b', 'l>c'] },
            { text: 'The leader joins the partial results and answers.', on: ['l', 'u', 'u>l'], tone: 'ok' },
          ],
        },
        {
          label: 'Load data',
          nodes: [
            { id: 's3', at: [0, 0], label: 'S3 bucket', icon: 'bucket' }, { id: 'fh', at: [0, 1.2], label: 'Data\nFirehose', icon: 'truck' }, { id: 'ec2', at: [0, 2.4], label: 'EC2 app', icon: 'server' },
            { id: 'rs', at: [3, 1.2], label: 'Redshift', icon: 'database' }, { id: 'mid', at: [1.5, 1.2], label: 'S3 bucket', icon: 'bucket' },
          ],
          edges: [['s3>rs', 'COPY'], ['fh>mid'], ['mid>rs', 'COPY'], ['ec2>rs', 'JDBC']],
          steps: [
            { text: 'Best way: the COPY command reads many files from S3 in parallel. An IAM role gives permission.', on: ['s3', 'rs', 's3>rs'], tone: 'ok' },
            { text: 'Data Firehose writes to S3 first and then runs COPY for you.', on: ['fh', 'mid', 'rs', 'fh>mid', 'mid>rs'], tone: 'ok' },
            { text: 'An application can insert over JDBC. Send large batches. Single rows are very slow.', on: ['ec2', 'rs'], off: ['ec2>rs'], tone: 'bad' },
            { text: 'Without Enhanced VPC Routing, COPY may use the internet. Turn it on and the traffic stays in your VPC.', on: ['s3', 'rs', 's3>rs'], tone: 'ok' },
          ],
        },
        {
          label: 'Spectrum',
          nodes: [
            { id: 'u', at: [0, 0], label: 'Analyst', icon: 'user' }, { id: 'rs', at: [1.2, 0], label: 'Redshift', icon: 'database' },
            { id: 'sp', at: [1.2, 1.2], label: 'Spectrum\nnodes', icon: 'gear' }, { id: 's3', at: [3, 1.2], label: 'Files in S3', icon: 'bucket' },
          ],
          edges: [['u>rs', 'SQL'], ['rs>sp'], ['sp>s3', 'read']],
          steps: [
            { text: 'The query starts in Redshift. You must have a Redshift warehouse.', on: ['u', 'rs', 'u>rs'] },
            { text: 'Redshift hands the work on S3 to thousands of Spectrum nodes that AWS runs.', on: ['rs', 'sp', 'rs>sp'] },
            { text: 'They read the files where they are. Nothing is loaded, and you can join the result with Redshift tables.', on: ['sp', 's3', 'rs', 'sp>s3', 'rs>sp'], tone: 'ok' },
          ],
        },
        {
          label: 'Region fails',
          nodes: [
            { id: 'c1', at: [0.2, 0.2], label: 'Cluster', icon: 'database' }, { id: 's1', at: [0.2, 1.5], label: 'Snapshot', icon: 'camera' },
            { id: 's2', at: [2.8, 1.5], label: 'Copy', icon: 'camera' }, { id: 'c2', at: [2.8, 0.2], label: 'New cluster', icon: 'database' },
          ],
          edges: [['c1>s1'], ['s1>s2', 'automatic'], ['s2>c2', 'restore']],
          groups: [{ label: 'Region 1', box: [0, 0, 1.4, 2.6] }, { label: 'Region 2', box: [2.6, 0, 1.4, 2.6] }],
          steps: [
            { text: 'Redshift takes a snapshot about every 8 hours, or after 5 GB of changes per node. Only changes are saved.', on: ['c1', 's1', 'c1>s1'] },
            { text: 'You configured cross-Region copy, so each snapshot also goes to Region 2.', on: ['s1', 's2', 's1>s2'] },
            { text: 'Region 1 fails. You restore the copy into a new cluster.', on: ['s2', 'c2', 's2>c2'], off: ['c1', 's1'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

const money = (v: number) => (v >= 0.01 ? `$${v.toFixed(2)}` : 'under $0.01')
const size = (tb: number) => (tb >= 1 ? `${tb.toFixed(1)} TB` : tb >= 0.001 ? `${(tb * 1000).toFixed(tb * 1000 < 10 ? 1 : 0)} GB` : `${(tb * 1e6).toFixed(0)} MB`)

/** Pay per page: cut the scan with three switches. */
export function ScanBill() {
  const [columns, setColumns] = useState(2)
  const [days, setDays] = useState(1)
  const [on, setOn] = useState({ columnar: false, compressed: false, partitioned: false })
  const plan = { ...on, columns, days }
  const tb = scannedTb(plan)
  const cost = queryCost(plan)
  const flip = (k: keyof typeof on) => setOn({ ...on, [k]: !on[k] })
  // 12 months across, 20 columns down in groups of two. A cell is lit when the query must read it.
  const lit = (m: number, c: number) => (!on.partitioned || m < Math.ceil(days / 30.5)) && (!on.columnar || c < Math.ceil(columns / 2))
  return (
    <>
      <p className="try">One query on {SAMPLE.tb} TB of files. Switch the savings on, one by one, and watch the bill.</p>
      <div className="choice" role="group" aria-label="Savings">
        <button type="button" aria-pressed={on.columnar} onClick={() => flip('columnar')}>Parquet, by column</button>
        <button type="button" aria-pressed={on.compressed} onClick={() => flip('compressed')}>Compressed</button>
        <button type="button" aria-pressed={on.partitioned} onClick={() => flip('partitioned')}>Folders by date</button>
      </div>
      <div>
        <div role="img" aria-label="Orange parts of the files are read" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0,1fr))', gap: on.partitioned ? 5 : 1 }}>
          {Array.from({ length: 12 }, (_, m) => (
            <div key={m} style={{ display: 'grid', gap: on.columnar ? 3 : 0, border: '1px solid var(--ink)', background: 'var(--panel)', height: on.compressed ? 60 : 120, transition: 'height .3s' }}>
              {Array.from({ length: 10 }, (_, c) => <span key={c} style={{ background: lit(m, c) ? 'var(--orange)' : 'transparent' }} />)}
            </div>
          ))}
        </div>
        <small style={{ color: 'var(--soft)' }}>Each block is one month. Each stripe is two columns.</small>
      </div>
      <div className="readout" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(114px, 1fr))' }}>
        <div><b>{size(tb)}</b> read by this query</div>
        <div><b>{money(cost)}</b> for this query</div>
        <div><b>{cost >= 60 ? 'x1' : `x${Math.round(60 / cost).toLocaleString('en')}`}</b> cheaper</div>
      </div>
      <label className="slider"><span>The query needs {columns} of {SAMPLE.columns} columns</span><input type="range" min="1" max="20" value={columns} onChange={(e) => setColumns(Number(e.target.value))} /></label>
      <label className="slider"><span>The query needs {days} of {SAMPLE.days} days</span><input type="range" min="1" max="365" value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
      <p className={`result ${tb >= SAMPLE.tb ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{tb >= SAMPLE.tb ? 'Everything is read. ' : 'Less is read. '}</b>
        {!on.columnar && !on.partitioned && !on.compressed ? 'The query needs little, but plain CSV in one folder gives Athena nothing to skip.'
          : on.columnar && on.partitioned && on.compressed ? 'The three savings multiply. Glue can do this conversion for you.'
            : on.partitioned ? 'Athena opens only the folders of the days it needs.' : on.columnar ? 'Athena opens only the columns it needs. It still looks at every day.' : 'Smaller files, but every column and every day is still read.'}
      </p>
      <p className="note">Sample data. Price: $5 per TB in US Regions, at least 10 MB per query. Compression is assumed to shrink files to one third.</p>
    </>
  )
}

export function QueryTool() {
  return (
    <Chooser
      try="SQL on big data: which service? Answer from the question text."
      start="where"
      tree={{
        where: { ask: 'Where is the data?', options: [{ label: 'Files in S3', go: 'have' }, { label: 'Spread over S3, RDS, DynamoDB and more', go: 'fed' }, { label: 'It will be loaded, for heavy use all day', go: 'rs' }] },
        have: { ask: 'Does the company already run Redshift?', options: [{ label: 'Yes, and it wants to join both', go: 'spec' }, { label: 'No', go: 'often' }] },
        often: { ask: 'How will it be used?', options: [{ label: 'Now and then, no servers', go: 'ath' }, { label: 'With existing Hadoop or Spark code', go: 'emr' }, { label: 'Complex joins all day, fastest answers', go: 'rs' }] },
        fed: { answer: 'Athena Federated Query', why: 'Connectors on Lambda reach the other sources. One SQL query joins them all.', clue: 'one query, several data sources, without copying' },
        spec: { answer: 'Redshift Spectrum', why: 'The warehouse exists, so let it read S3 without loading.', clue: 'existing cluster, without loading' },
        ath: { answer: 'Amazon Athena', why: 'Nothing to start, nothing to load. Pay per terabyte read.', clue: 'ad hoc, serverless, logs in S3' },
        emr: { answer: 'Amazon EMR', why: 'You keep the code and the tools.', clue: 'Hadoop, Spark, Hive' },
        rs: { answer: 'Amazon Redshift', why: 'Loaded data, stored by column, many nodes. Best for steady heavy use.', clue: 'data warehouse, BI, complex joins' },
      }}
    />
  )
}
