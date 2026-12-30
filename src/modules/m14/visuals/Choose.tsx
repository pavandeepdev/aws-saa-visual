import { useState, type ReactNode } from 'react'
import { Chooser, Choice, Glyph, RuleOut } from '../../../engine/kit/index.ts'

const line = { fill: 'none', stroke: 'var(--ink)', strokeWidth: 2 } as const
const T = ({ x, y, children, bold }: { x: number; y: number; children: ReactNode; bold?: boolean }) => (
  <text x={x} y={y} style={{ font: `${bold ? 700 : 500} 15px var(--body)`, fill: 'var(--ink)' }}>{children}</text>
)
const Box = ({ x, y, w, h, hot }: { x: number; y: number; w: number; h: number; hot?: boolean }) => (
  <rect x={x} y={y} width={w} height={h} rx="4" style={{ fill: hot ? 'var(--orange)' : 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 1.5 }} />
)

const SHAPES: Record<string, { label: string; pick: string; why: string; words: string; art: ReactNode }> = {
  table: {
    label: 'Tables that join', pick: 'RDS or Aurora', why: 'Order 71 belongs to customer 2. A join follows that link, and SQL is built for it.', words: 'joins, transactions, relational, SQL',
    art: <>
      <T x={20} y={24} bold>Customers</T><T x={230} y={24} bold>Orders</T>
      {['1  Ana', '2  Ben', '3  Cleo'].map((t, i) => <g key={t}><Box x={20} y={34 + i * 34} w={130} h={30} hot={i === 1} /><T x={32} y={54 + i * 34}>{t}</T></g>)}
      {['70  customer 1', '71  customer 2', '72  customer 2'].map((t, i) => <g key={t}><Box x={230} y={34 + i * 34} w={150} h={30} hot={i > 0} /><T x={242} y={54 + i * 34}>{t}</T></g>)}
      <path d="M150 83h80M150 83l80 34" style={{ ...line, stroke: 'var(--orange-text)', strokeWidth: 3 }} />
    </>,
  },
  key: {
    label: 'Key and value', pick: 'DynamoDB', why: 'You know the key, and you want that one item in milliseconds. No joins, no servers.', words: 'serverless, key, milliseconds at any scale',
    art: <>
      {['cart-1', 'cart-2', 'cart-3'].map((t, i) => <g key={t}><Glyph name="key" x={20} y={16 + i * 40} size={28} /><T x={58} y={36 + i * 40} bold>{t}</T><path d={`M118 ${31 + i * 40}h40`} style={line} /><Box x={162} y={14 + i * 40} w={220} h={32} hot={i === 1} /><T x={174} y={35 + i * 40}>{['shoes, hat', 'book, lamp, pen', 'tea'][i]}</T></g>)}
    </>,
  },
  document: {
    label: 'JSON documents', pick: 'DocumentDB', why: 'Each document may have different fields. Applications for MongoDB work with it.', words: 'MongoDB, JSON documents',
    art: <>
      <Box x={20} y={12} w={170} h={118} hot /><Box x={206} y={12} w={176} h={118} />
      {['{ name: "Ana",', '  city: "Rome",', '  pets: ["Tom"] }'].map((t, i) => <T key={t} x={34} y={44 + i * 28}>{t}</T>)}
      {['{ name: "Ben",', '  phone: 555,', '  likes: "tea" }'].map((t, i) => <T key={t} x={220} y={44 + i * 28}>{t}</T>)}
    </>,
  },
  graph: {
    label: 'Points and links', pick: 'Neptune', why: 'The question is about the links: who knows whom, who shares a phone.', words: 'relationships, social network, fraud ring',
    art: <>
      <path d="M70 40l110 60M180 100l110-64M180 100l130 14M70 40h220M290 36l20 78" style={{ ...line, stroke: 'var(--orange-text)', strokeWidth: 4 }} />
      {[[70, 40], [180, 100], [290, 36], [310, 114]].map(([x, y], i) => <g key={x + y}><circle cx={x} cy={y} r="22" style={{ fill: 'var(--panel)', stroke: 'var(--ink)', strokeWidth: 2 }} /><Glyph name={['user', 'phone', 'user', 'coin'][i]} x={x - 14} y={y - 14} size={28} /></g>)}
    </>,
  },
  time: {
    label: 'Value plus time', pick: 'Timestream', why: 'Every row has a moment. You ask for trends and averages over time.', words: 'time series, sensors, trends over time',
    art: <>
      <path d="M30 14v104h350" style={line} />
      <path d="M36 96l24-14 24 8 24-34 24 14 24-26 24 20 24-34 24 20 24-10 24 16 24-24 24 12" style={{ ...line, stroke: 'var(--orange-text)', strokeWidth: 4 }} />
      <T x={30} y={136}>12:00</T><T x={180} y={136}>12:05</T><T x={336} y={136}>12:10</T>
    </>,
  },
  files: {
    label: 'Large files', pick: 'Amazon S3', why: 'Photos, videos, backups and logs are whole files. You fetch them by name.', words: 'objects, images, static files, archive',
    art: <>
      <Glyph name="bucket" x={20} y={16} size={104} />
      {['camerafilm', 'file', 'folder'].map((g, i) => <Glyph key={g} name={g} x={160 + i * 76} y={40} size={58} />)}
    </>,
  },
}

/** The same decision, seen as shapes. */
export function DataShapes() {
  const [id, setId] = useState('table')
  const s = SHAPES[id]
  return (
    <>
      <p className="try">Choose a shape of data. See what it looks like and which service was built for it.</p>
      <Choice label="The data is" value={id} onChange={setId} options={Object.entries(SHAPES).map(([value, x]) => ({ value, label: x.label }))} />
      <svg viewBox="0 0 400 144" role="img" aria-label={`${s.label}. ${s.pick}`} style={{ width: '100%', background: 'var(--sky)', borderRadius: 8 }}>{s.art}</svg>
      <p className="result ok" aria-live="polite"><b>{s.pick}. </b>{s.why}<br />Exam words: {s.words}.</p>
    </>
  )
}

export function DatabaseTree() {
  return (
    <Chooser
      try="Answer as the exam question would. You reach one service."
      start="kind"
      tree={{
        kind: { ask: 'What does the application want to do?', options: [{ label: 'Run the business: many small reads and writes', go: 'model' }, { label: 'Ask big questions over history', go: 'big' }, { label: 'Search words inside text', go: 'search' }, { label: 'Store whole files', go: 's3' }] },
        model: { ask: 'What does the data look like?', options: [{ label: 'Tables with joins and transactions', go: 'sql' }, { label: 'Items found by a key', go: 'key' }, { label: 'Links between people or things', go: 'neptune' }, { label: 'Readings with a time', go: 'time' }, { label: 'It runs on MongoDB today', go: 'mongo' }, { label: 'It runs on Cassandra today', go: 'cassandra' }] },
        sql: { ask: 'Which extra demand is in the text?', options: [{ label: 'Oracle, SQL Server or a plain managed database', go: 'rds' }, { label: 'More performance, MySQL or PostgreSQL', go: 'aurora' }, { label: 'Unpredictable use, no capacity planning', go: 'serverless' }, { label: 'Access to the operating system', go: 'custom' }] },
        key: { ask: 'How fast, and is it the source of truth?', options: [{ label: 'Milliseconds, data must be kept', go: 'dynamo' }, { label: 'Sub-millisecond, a copy in memory', go: 'cache' }] },
        big: { ask: 'Where is the data, and how often do you ask?', options: [{ label: 'In S3, asked now and then', go: 'athena' }, { label: 'Asked all day with complex joins', go: 'redshift' }, { label: 'In S3, and we already have Redshift', go: 'spectrum' }, { label: 'We have Hadoop or Spark jobs', go: 'emr' }] },
        rds: { answer: 'Amazon RDS', why: 'Managed relational databases, six engines. Add Multi-AZ for failure and read replicas for reading.', clue: 'relational, Oracle, SQL Server, MariaDB' },
        aurora: { answer: 'Amazon Aurora', why: 'Six copies over three AZs, replicas that share the storage, less to maintain.', clue: 'MySQL or PostgreSQL, high performance, global' },
        serverless: { answer: 'Aurora Serverless', why: 'Capacity moves with the load.', clue: 'unpredictable, intermittent, no capacity planning' },
        custom: { answer: 'RDS Custom', why: 'Managed backups, and you can still enter the operating system.', clue: 'customise the underlying instance' },
        dynamo: { answer: 'Amazon DynamoDB', why: 'Serverless key and value store with milliseconds at any scale.', clue: 'serverless, key-value, rapidly changing schema' },
        cache: { answer: 'Amazon ElastiCache', why: 'Data in memory for the fastest reads. The application code must use it.', clue: 'sub-millisecond, session store, cache database results' },
        neptune: { answer: 'Amazon Neptune', why: 'A graph database follows links quickly.', clue: 'social network, highly connected, fraud' },
        time: { answer: 'Amazon Timestream', why: 'Built for values with a time, with cheap storage for old ones.', clue: 'time series, sensors' },
        mongo: { answer: 'Amazon DocumentDB', why: 'Works with MongoDB applications.', clue: 'MongoDB' },
        cassandra: { answer: 'Amazon Keyspaces', why: 'Works with Cassandra applications and CQL.', clue: 'Cassandra, CQL' },
        search: { answer: 'Amazon OpenSearch Service', why: 'Finds partial words in any field. Usually placed beside the main database.', clue: 'free text, partial match, log search' },
        s3: { answer: 'Amazon S3', why: 'Storage for whole objects, without limits on the total.', clue: 'images, backups, static files' },
        athena: { answer: 'Amazon Athena', why: 'SQL on files in place. Pay per terabyte read.', clue: 'serverless, ad hoc, logs in S3' },
        redshift: { answer: 'Amazon Redshift', why: 'A warehouse that stores by column and works in parallel.', clue: 'data warehouse, OLAP, BI' },
        spectrum: { answer: 'Redshift Spectrum', why: 'Query S3 from the warehouse you have, without loading.', clue: 'existing Redshift, without loading' },
        emr: { answer: 'Amazon EMR', why: 'Managed Hadoop and Spark clusters.', clue: 'Hadoop, Spark, HBase' },
      }}
    />
  )
}

export function DatabaseRuleOut() {
  return (
    <RuleOut
      try="Switch on what the question demands. Wrong databases drop out."
      needs={[
        { id: 'joins', label: 'Joins in SQL', on: true },
        { id: 'serverless', label: 'No servers to size' },
        { id: 'ms', label: 'Milliseconds for users' },
        { id: 'pb', label: 'Reports over petabytes' },
        { id: 'keep', label: 'Must be the source of truth' },
      ]}
      options={[
        { name: 'RDS', note: 'Relational, you pick the instance', fails: { serverless: 'you choose the instance size', pb: 'row storage is slow for huge reports' } },
        { name: 'Aurora Serverless', note: 'Relational, capacity follows the load', fails: { pb: 'made for small quick requests, not for petabyte reports' } },
        { name: 'DynamoDB', note: 'Key lookups at any scale', fails: { joins: 'it has no joins', pb: 'scans of the whole table are slow and expensive' } },
        { name: 'ElastiCache', note: 'Copies in memory', fails: { joins: 'it has no SQL', pb: 'memory is far too small and expensive', keep: 'a cache is a copy, not the original' } },
        { name: 'Redshift Serverless', note: 'Warehouse without a cluster', fails: { ms: 'reports take seconds. It is not for user requests' } },
        { name: 'Athena', note: 'SQL on files in S3', fails: { ms: 'each query takes seconds', keep: 'it stores nothing. The data is in S3' } },
      ]}
    />
  )
}
