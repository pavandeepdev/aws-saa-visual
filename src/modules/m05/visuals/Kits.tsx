import { Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const WhoDoesIt = () => (
  <Sorter
    try="Your database runs on RDS. Who does each job?"
    bins={[{ id: 'aws', label: 'AWS', hint: 'The librarian' }, { id: 'you', label: 'You', hint: 'The owner of the books' }]}
    items={[
      { name: 'Install updates on the system', bin: 'aws', why: 'RDS patches the system in the maintenance window that you choose.' },
      { name: 'Design tables and queries', bin: 'you', why: 'AWS does not know your data. A slow query stays slow on RDS.' },
      { name: 'Daily backups', bin: 'aws', why: 'Automatic. You only decide how many days to keep them.' },
      { name: 'Decide who may connect', bin: 'you', why: 'You set the security group, the users and the passwords or IAM logins.' },
      { name: 'Replace a broken disk', bin: 'aws', why: 'The hardware belongs to AWS.' },
      { name: 'Turn on Multi-AZ', bin: 'you', why: 'RDS runs it, but you have to ask for it and pay for it.' },
    ]}
  />
)

export const WhereToRun = () => (
  <RuleOut
    try="Switch on what the question asks for. Wrong answers drop out."
    needs={[
      { id: 'low', label: 'Little work for us', on: true },
      { id: 'os', label: 'Access to the operating system' },
      { id: 'mssql', label: 'Engine is SQL Server' },
      { id: 'auto', label: 'Replicas added automatically' },
      { id: 'odd', label: 'An engine RDS does not offer' },
    ]}
    options={[
      { name: 'RDS', note: 'The normal choice', fails: { os: 'no login to the server', auto: 'you add replicas by hand', odd: 'the engine is not on the list' } },
      { name: 'Aurora', note: 'For MySQL and PostgreSQL applications', fails: { os: 'no login to the server', mssql: 'it is not SQL Server, only Babelfish can translate', odd: 'only MySQL and PostgreSQL compatible' } },
      { name: 'RDS Custom', note: 'Oracle and SQL Server with your own changes', fails: { auto: 'no automatic replicas', odd: 'only Oracle and SQL Server' } },
      { name: 'Database on EC2', note: 'You control everything', fails: { low: 'you patch, back up and repair it', auto: 'you would have to build it' } },
    ]}
  />
)

export const ReportPath = () => (
  <Flow
    try="A shop and a morning report need the same data."
    choose="The report runs on"
    modes={[
      {
        label: 'The main database',
        nodes: [
          { id: 'shop', at: [0, 0], label: 'Shop', icon: 'shop' },
          { id: 'rep', at: [0, 1], label: 'Report', icon: 'chart' },
          { id: 'db', at: [2.5, 0.5], label: 'Main\ndatabase', icon: 'database' },
        ],
        edges: [['shop>db', 'orders'], ['rep>db', 'long query']],
        steps: [
          { text: 'The shop saves orders in the main database. All is fast.', on: ['shop', 'shop>db', 'db'] },
          { text: 'At 8:00 the report reads millions of rows from the same database. The shop has to wait.', on: ['rep', 'rep>db'], off: ['shop>db'], tone: 'bad' },
        ],
      },
      {
        label: 'A read replica',
        nodes: [
          { id: 'shop', at: [0, 0], label: 'Shop', icon: 'shop' },
          { id: 'rep', at: [0, 1.3], label: 'Report', icon: 'chart' },
          { id: 'db', at: [2.5, 0], label: 'Main\ndatabase', icon: 'database' },
          { id: 'copy', at: [2.5, 1.3], label: 'Read\nreplica', icon: 'database' },
        ],
        edges: [['shop>db', 'orders'], ['rep>copy', 'long query'], ['db>copy', 'ASYNC']],
        steps: [
          { text: 'RDS copies each change to the replica a moment later.', on: ['db', 'db>copy', 'copy'] },
          { text: 'The report reads from the replica. It uses the address of the replica.', on: ['rep', 'rep>copy', 'copy'] },
          { text: 'The shop does not notice the report. The report may miss the last few seconds of orders.', on: ['shop', 'shop>db', 'db', 'rep', 'rep>copy', 'copy'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const ReplicaOrStandby = () => (
  <Sorter
    try="Read the exam phrase. Which one is it about?"
    bins={[{ id: 'replica', label: 'Read replica', hint: 'Copies to read' }, { id: 'multi', label: 'Multi-AZ', hint: 'Sealed twin' }]}
    items={[
      { name: 'Analytics slow down the database', bin: 'replica', why: 'More reading needs more copies that can be read.' },
      { name: 'Automatic failover', bin: 'multi', why: 'Only the standby takes over by itself.' },
      { name: 'Synchronous replication', bin: 'multi', why: 'SYNC belongs to the standby. Replicas are ASYNC.' },
      { name: 'Eventually consistent reads', bin: 'replica', why: 'The copy can be a moment behind.' },
      { name: 'A copy in another Region', bin: 'replica', why: 'Replicas can cross Regions. A Multi-AZ standby cannot.' },
      { name: 'Same DNS name after a failure', bin: 'multi', why: 'The application does not have to change anything.' },
      { name: 'Promote it to its own database', bin: 'replica', why: 'You promote a replica. A standby is switched over by RDS.' },
    ]}
  />
)

export const AuroraOrRds = () => (
  <Chooser
    try="Pick a relational database as you would in the exam."
    start="engine"
    tree={{
      engine: { ask: 'What does the application speak today?', options: [{ label: 'MySQL or PostgreSQL', go: 'need' }, { label: 'SQL Server', go: 'mssql' }, { label: 'Oracle, MariaDB or Db2', go: 'rds' }] },
      need: { ask: 'What matters most in the question?', options: [{ label: 'Lowest price, modest load', go: 'rdsOpen' }, { label: 'Best availability, many replicas', go: 'aurora' }, { label: 'Load is unpredictable', go: 'serverless' }, { label: 'Survive the loss of a Region in a minute', go: 'global' }] },
      mssql: { ask: 'What does the company want?', options: [{ label: 'Keep SQL Server, less work', go: 'rdsMs' }, { label: 'Leave SQL Server, few code changes', go: 'babel' }, { label: 'Install a tool on the server', go: 'custom' }] },
      rds: { answer: 'Amazon RDS', why: 'Aurora is compatible with MySQL and PostgreSQL only.', clue: 'managed, relational, Oracle' },
      rdsOpen: { answer: 'Amazon RDS', why: 'It costs less than Aurora when the extra features are not needed.', clue: 'small, steady, cost-effective' },
      aurora: { answer: 'Amazon Aurora', why: 'Six copies in three AZs, up to 15 replicas that can be added automatically, failover typically under 30 seconds.', clue: 'high performance, fast failover, storage grows automatically' },
      serverless: { answer: 'Aurora Serverless', why: 'The size follows the load, and you pay by the second.', clue: 'intermittent, infrequent, unpredictable' },
      global: { answer: 'Aurora Global Database', why: 'About one second of lag and promotion in under a minute.', clue: 'cross-Region, RTO of one minute, global readers' },
      rdsMs: { answer: 'Amazon RDS for SQL Server', why: 'Same engine, managed by AWS.', clue: 'reduce administration, keep the engine' },
      babel: { answer: 'Babelfish for Aurora PostgreSQL', why: 'Aurora understands T-SQL and the SQL Server driver.', clue: 'migrate from SQL Server, avoid licences, minimal code changes' },
      custom: { answer: 'RDS Custom for SQL Server', why: 'Managed, but with access to the operating system.', clue: 'custom agent, OS access, native features' },
    }}
  />
)

const cluster = [
  { id: 'app', at: [0, 1] as [number, number], label: 'Shop', icon: 'shop' },
  { id: 'wep', at: [1.2, 0] as [number, number], label: 'Writer\nendpoint', icon: 'signpost' },
  { id: 'rep', at: [1.2, 1.4] as [number, number], label: 'Reader\nendpoint', icon: 'signpost' },
  { id: 'w', at: [3, 0] as [number, number], label: 'Writer', icon: 'database' },
  { id: 'r1', at: [3, 1] as [number, number], label: 'Replica 1', icon: 'database' },
  { id: 'r2', at: [3, 2] as [number, number], label: 'Replica 2', icon: 'database' },
]
export const Desks = () => (
  <Flow
    try="Follow an order and a page view. Then let the writer fail."
    choose="Show"
    modes={[
      {
        label: 'Normal day',
        nodes: cluster,
        edges: [['app>wep'], ['app>rep'], ['wep>w', 'orders'], ['rep>r1', 'pages'], ['rep>r2']],
        steps: [
          { text: 'A customer orders. The shop writes through the writer endpoint. It leads to the one server that may write.', on: ['app', 'app>wep', 'wep', 'wep>w', 'w'] },
          { text: 'Visitors look at pages. The reader endpoint spreads their connections over the replicas.', on: ['app', 'app>rep', 'rep', 'rep>r1', 'r1', 'rep>r2', 'r2'] },
          { text: 'It gets busy. Aurora Auto Scaling adds a replica, and the reader endpoint includes it. The shop changes nothing.', on: ['rep', 'rep>r1', 'rep>r2', 'r1', 'r2'], tone: 'ok' },
        ],
      },
      {
        label: 'The writer fails',
        nodes: cluster.map((n) => (n.id === 'r1' ? { ...n, label: 'New writer' } : n)),
        edges: [['app>wep'], ['app>rep'], ['wep>w', 'orders'], ['wep>r1'], ['rep>r2']],
        steps: [
          { text: 'The writer stops. Orders cannot be saved for a moment.', on: ['app', 'app>wep', 'wep'], off: ['w', 'wep>w'], tone: 'bad' },
          { text: 'Aurora promotes a replica, typically in under 30 seconds. All servers share the storage, so nothing has to be copied.', on: ['r1'], off: ['w', 'wep>w'] },
          { text: 'The writer endpoint now leads to the new writer. The shop still uses the same address.', on: ['app', 'app>wep', 'wep', 'wep>r1', 'r1'], off: ['w'], tone: 'ok' },
        ],
      },
      {
        label: 'Custom endpoint',
        nodes: [
          { id: 'app', at: [0, 0], label: 'Shop', icon: 'shop' },
          { id: 'bi', at: [0, 1.6], label: 'Analysts', icon: 'chart' },
          { id: 'rep', at: [1.3, 0], label: 'Reader\nendpoint', icon: 'signpost' },
          { id: 'cus', at: [1.3, 1.6], label: 'Custom\nendpoint', icon: 'signpost' },
          { id: 'r1', at: [3, 0], label: 'Small', icon: 'database' },
          { id: 'r2', at: [3, 1], label: 'Large', icon: 'database' },
          { id: 'r3', at: [3, 2], label: 'Large', icon: 'database' },
        ],
        edges: [['app>rep'], ['bi>cus'], ['rep>r1'], ['cus>r2'], ['cus>r3']],
        steps: [
          { text: 'You bought two large replicas for reports. You group them behind a custom endpoint.', on: ['cus', 'r2', 'r3'] },
          { text: 'The analysts use the custom endpoint. Their heavy queries reach only the large replicas.', on: ['bi', 'bi>cus', 'cus', 'cus>r2', 'cus>r3', 'r2', 'r3'], tone: 'ok' },
          { text: 'Be careful: the general reader endpoint still includes every replica, also the large ones. Give the shop its own custom endpoint as well.', on: ['app', 'app>rep', 'rep', 'rep>r1', 'r1'] },
        ],
      },
    ]}
  />
)

export const RegionDown = () => (
  <Flow
    try="The main Region is Ireland. Follow a write, then lose the Region."
    choose="Your plan"
    modes={[
      {
        label: 'Aurora in one Region',
        nodes: [
          { id: 'u', at: [0, 0.5], label: 'User in\nSydney', icon: 'user' },
          { id: 'ie', at: [3, 0.5], label: 'Ireland\n3 AZs', icon: 'database' },
        ],
        edges: [['u>ie', 'far away']],
        steps: [
          { text: 'The user in Sydney reads from Ireland. Each page needs a long trip.', on: ['u', 'u>ie', 'ie'] },
          { text: 'The whole Region fails. All six copies were there. You must restore a backup, if one exists elsewhere.', on: ['u'], off: ['ie', 'u>ie'], tone: 'bad' },
        ],
      },
      {
        label: 'Global Database',
        nodes: [
          { id: 'u', at: [0, 1.3], label: 'User in\nSydney', icon: 'user' },
          { id: 'ie', at: [3, 0], label: 'Ireland\nwrites', icon: 'database' },
          { id: 'sy', at: [1.5, 1.3], label: 'Sydney\nreads', icon: 'database' },
        ],
        edges: [['ie>sy', 'about 1 s'], ['u>sy', 'close'], ['u>ie']],
        steps: [
          { text: 'A new order is written in Ireland. It reaches Sydney in about one second.', on: ['ie', 'ie>sy', 'sy'] },
          { text: 'The user in Sydney reads from the copy in Sydney. That is fast.', on: ['u', 'u>sy', 'sy'] },
          { text: 'Ireland fails. You promote Sydney. In under a minute it accepts writes.', on: ['u', 'u>sy', 'sy'], off: ['ie', 'ie>sy'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const SessionPath = () => (
  <Flow
    try="A visitor logs in. The next click is answered by another server."
    choose="Sessions are kept"
    modes={[
      {
        label: 'On each server',
        nodes: [
          { id: 'u', at: [0, 0.7], label: 'Visitor', icon: 'user' },
          { id: 'a', at: [2, 0], label: 'Server A', icon: 'server' },
          { id: 'b', at: [2, 1.4], label: 'Server B', icon: 'server' },
        ],
        edges: [['u>a', 'log in'], ['u>b', 'next click']],
        steps: [
          { text: 'The visitor logs in on server A. Only server A remembers it.', on: ['u', 'u>a', 'a'] },
          { text: 'The next click reaches server B. It has never seen this visitor and asks for the password again.', on: ['u', 'u>b'], off: ['b'], tone: 'bad' },
        ],
      },
      {
        label: 'In ElastiCache',
        nodes: [
          { id: 'u', at: [0, 0.7], label: 'Visitor', icon: 'user' },
          { id: 'a', at: [1.6, 0], label: 'Server A', icon: 'server' },
          { id: 'b', at: [1.6, 1.4], label: 'Server B', icon: 'server' },
          { id: 'c', at: [3, 0.7], label: 'ElastiCache', icon: 'cache' },
        ],
        edges: [['u>a', 'log in'], ['u>b', 'next click'], ['a>c', 'save'], ['b>c']],
        steps: [
          { text: 'The visitor logs in on server A. It saves the session in the shared cache.', on: ['u', 'u>a', 'a', 'a>c', 'c'] },
          { text: 'The next click reaches server B. It finds the session in the cache. The visitor is still logged in.', on: ['u', 'u>b', 'b', 'b>c', 'c'], tone: 'ok' },
          { text: 'Now any server can answer, and servers can come and go. The application has become stateless.', on: ['a', 'b', 'c'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhichEngine = () => (
  <RuleOut
    try="Switch on the words from the question."
    needs={[
      { id: 'cache', label: 'Sub-millisecond reads', on: true },
      { id: 'ha', label: 'Survives an AZ failure' },
      { id: 'rank', label: 'Ranking or sorted data' },
      { id: 'backup', label: 'Backup and restore' },
      { id: 'threads', label: 'Multi-threaded and simple' },
    ]}
    options={[
      { name: 'Redis or Valkey', note: 'Copies, failover, backups, rich data types', fails: { threads: 'more features than you need, mostly one thread' } },
      { name: 'Memcached', note: 'Plain memory over several nodes', fails: { ha: 'it has no copies', rank: 'only simple values', backup: 'only its serverless form has backups' } },
      { name: 'RDS read replica', note: 'A second database', fails: { cache: 'it still reads from disk and runs the query', ha: 'it does not take over by itself', threads: 'it is not a cache' } },
    ]}
  />
)
