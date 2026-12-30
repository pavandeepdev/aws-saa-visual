import { Chooser, Flow, Sorter } from '../../../engine/kit/index.ts'

export const FailoverTrip = () => (
  <Flow
    try="Region A fails. Follow what happens after the alarm in each plan."
    choose="Plan"
    modes={[
      {
        label: 'Backup and restore',
        groups: [{ label: 'Region A', box: [0, 0, 1.05, 1.4] }, { label: 'Region B', box: [1.6, 0, 2.4, 1.4] }],
        nodes: [
          { id: 'a', at: [0.02, 0.3], label: 'Whole\nsystem', icon: 'building' },
          { id: 's3', at: [1.65, 0.3], label: 'Copies\nin S3', icon: 'bucket' },
          { id: 'b', at: [2.95, 0.3], label: 'New\nsystem', icon: 'building' },
        ],
        edges: [['a>s3', 'daily'], ['s3>b', 'restore']],
        steps: [
          { text: 'Every day, snapshots and server images are copied to Region B. Nothing else exists there.', on: ['a', 'a>s3', 's3'] },
          { text: 'Region A fails. All changes since the last copy are lost.', on: ['s3'], off: ['a'], tone: 'bad' },
          { text: 'The team builds network, servers and database from templates and restores the data. This takes hours, but it was cheap.', on: ['s3', 's3>b', 'b'], off: ['a'], tone: 'ok' },
        ],
      },
      {
        label: 'Pilot light',
        groups: [{ label: 'Region A', box: [0, 0, 1.2, 2.45] }, { label: 'Region B', box: [2.5, 0, 1.4, 2.45] }],
        nodes: [
          { id: 'a', at: [0.1, 0.25], label: 'Servers', icon: 'server' },
          { id: 'da', at: [0.1, 1.45], label: 'Database', icon: 'database' },
          { id: 'b', at: [2.7, 0.25], label: 'Servers', icon: 'server' },
          { id: 'db', at: [2.7, 1.45], label: 'Database', icon: 'database' },
        ],
        edges: [['a>da'], ['da>db', 'replicate'], ['b>db']],
        steps: [
          { text: 'Only the database runs in Region B. It receives every change. The servers exist as images, but are not running.', on: ['a', 'a>da', 'da', 'da>db', 'db'] },
          { text: 'Region A fails. The data is already in Region B.', on: ['db'], off: ['a', 'da'], tone: 'bad' },
          { text: 'Start the servers, make the database writable, and move the users with Route 53. Tens of minutes.', on: ['b', 'b>db', 'db'], off: ['a', 'da'], tone: 'ok' },
        ],
      },
      {
        label: 'Warm standby',
        groups: [{ label: 'Region A', box: [0, 0, 1.2, 2.45] }, { label: 'Region B', box: [2.5, 0, 1.4, 2.45] }],
        nodes: [
          { id: 'a', at: [0.1, 0.25], label: '10 servers', icon: 'server' },
          { id: 'da', at: [0.1, 1.45], label: 'Database', icon: 'database' },
          { id: 'b', at: [2.7, 0.25], label: '1 server', icon: 'server' },
          { id: 'db', at: [2.7, 1.45], label: 'Database', icon: 'database' },
        ],
        edges: [['a>da'], ['da>db', 'replicate'], ['b>db']],
        steps: [
          { text: 'A complete system runs in Region B, but at the smallest size. It could serve a few users at any time.', on: ['a', 'a>da', 'da', 'da>db', 'db', 'b', 'b>db'] },
          { text: 'Region A fails. Route 53 notices it through a health check.', on: ['b', 'b>db', 'db'], off: ['a', 'da'], tone: 'bad' },
          { text: 'Users arrive in Region B at once, and Auto Scaling adds servers up to full size. Minutes.', on: ['b', 'b>db', 'db'], off: ['a', 'da'], tone: 'ok' },
        ],
      },
      {
        label: 'Multi-site',
        groups: [{ label: 'Region A', box: [0, 0, 1.2, 2.45] }, { label: 'Region B', box: [2.8, 0, 1.2, 2.45] }],
        nodes: [
          { id: 'a', at: [0.1, 0.25], label: '10 servers', icon: 'server' },
          { id: 'da', at: [0.1, 1.45], label: 'Database', icon: 'database' },
          { id: 'dns', at: [1.5, 0.25], label: 'Route 53', icon: 'signpost' },
          { id: 'b', at: [2.9, 0.25], label: '10 servers', icon: 'server' },
          { id: 'db', at: [2.9, 1.45], label: 'Database', icon: 'database' },
        ],
        edges: [['dns>a'], ['dns>b'], ['a>da'], ['b>db'], ['da>db', 'both ways']],
        steps: [
          { text: 'Both Regions run at full size and serve users every day. The data is copied, for example with DynamoDB global tables.', on: ['dns', 'dns>a', 'dns>b', 'a', 'b', 'a>da', 'b>db', 'da', 'db', 'da>db'] },
          { text: 'Region A fails. Route 53 sends all users to Region B. Most of them notice nothing. You pay for two full systems all year.', on: ['dns', 'dns>b', 'b', 'b>db', 'db'], off: ['a', 'da'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const PumpTrip = () => (
  <Flow
    try="Follow a database that moves while the shop stays open."
    modes={[
      {
        label: 'Full load and CDC',
        nodes: [
          { id: 'old', at: [0, 0], label: 'Old', icon: 'database' },
          { id: 'dms', at: [1.5, 0], label: 'DMS', icon: 'server' },
          { id: 'new', at: [3, 0], label: 'New', icon: 'database' },
          { id: 'app', at: [1.5, 1.25], label: 'Shop', icon: 'shop' },
        ],
        edges: [['app>old', 'today'], ['old>dms', 'reads'], ['dms>new', 'writes'], ['app>new']],
        steps: [
          { text: 'The shop goes on using the old database. DMS runs on its own server in AWS, the replication instance, and connects to both sides.', on: ['app', 'app>old', 'old', 'dms', 'new'] },
          { text: 'Full load: DMS copies all rows that exist now. This may take hours.', on: ['app', 'app>old', 'old', 'old>dms', 'dms', 'dms>new', 'new'] },
          { text: 'Change data capture (CDC): new orders arrive in the old database, and DMS sends each change after the rows.', on: ['app', 'app>old', 'old', 'old>dms', 'dms', 'dms>new', 'new'] },
          { text: 'Both sides are equal. Stop writing for a moment, point the shop at the new database, and switch DMS off.', on: ['app', 'app>new', 'new'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const IntoAurora = () => (
  <Chooser
    try="Where is your database now, and how long may it stand still? Find the way into Aurora."
    start="where"
    tree={{
      where: { ask: 'Where does the database run now?', options: [{ label: 'On Amazon RDS', go: 'rds' }, { label: 'Outside AWS, or on EC2', go: 'out' }] },
      rds: { ask: 'May the application stop writing for a while?', options: [{ label: 'Yes, simple is better', go: 'snap' }, { label: 'No, only for moments', go: 'replica' }] },
      out: { ask: 'Must it stay online during the move?', options: [{ label: 'Yes', go: 'dms' }, { label: 'No, it may stop', go: 'engine' }] },
      engine: { ask: 'Which engine is it?', options: [{ label: 'MySQL, large', go: 'xtra' }, { label: 'MySQL, small', go: 'dump' }, { label: 'PostgreSQL', go: 'pg' }, { label: 'Oracle or SQL Server', go: 'sct' }] },
      snap: { answer: 'Snapshot, restored as Aurora', why: 'The bucket. Stop writing, take the snapshot, restore it, switch over.', clue: 'RDS to Aurora, downtime is fine' },
      replica: { answer: 'Aurora read replica, then promote', why: 'The pipe. It follows all changes. At a lag of zero, promote it to its own cluster.', clue: 'RDS to Aurora, minimal downtime' },
      dms: { answer: 'AWS DMS with CDC', why: 'Both databases run at the same time, and changes keep flowing. For a different engine, add SCT.', clue: 'Stays online during the migration' },
      xtra: { answer: 'Percona XtraBackup and S3', why: 'Copies the database files and not single SQL statements. Fast for large databases.', clue: 'External MySQL, fastest way' },
      dump: { answer: 'mysqldump', why: 'Writes the database as SQL text and runs it in Aurora. Easy, but slow for large data.', clue: 'External MySQL, small' },
      pg: { answer: 'Backup in S3 and the aws_s3 extension', why: 'Put the backup into S3 and import it from inside Aurora PostgreSQL.', clue: 'External PostgreSQL to Aurora' },
      sct: { answer: 'SCT, then DMS', why: 'Another engine speaks another language. SCT translates the structure, DMS moves the rows.', clue: 'Different engine' },
    }}
  />
)

export const LiftTrip = () => (
  <Flow
    try="Follow a server from the first inspection to its new place."
    modes={[
      {
        label: 'Find out',
        groups: [{ label: 'Data center', box: [0, 0, 2.05, 1.4] }],
        nodes: [
          { id: 'web', at: [0, 0.3], label: 'Web\nserver', icon: 'server' },
          { id: 'db', at: [1, 0.3], label: 'Database\nserver', icon: 'server' },
          { id: 'ads', at: [2.8, 0.3], label: 'Discovery\nService', icon: 'eye' },
        ],
        edges: [['web>db'], ['db>ads', 'facts']],
        steps: [
          { text: 'Without agents, Application Discovery Service reads the list of virtual machines, their size and how busy they are.', on: ['web', 'db', 'db>ads', 'ads'] },
          { text: 'With an agent on each server, it also sees processes and connections: this web server needs that database server.', on: ['web', 'web>db', 'db', 'db>ads', 'ads'] },
          { text: 'Now you know which servers must move together. For new customers, AWS Transform does this job today.', on: ['web', 'web>db', 'db', 'ads'], tone: 'ok' },
        ],
      },
      {
        label: 'Lift and shift',
        groups: [{ label: 'Data center', box: [0, 0, 1.05, 1.4] }, { label: 'AWS', box: [1.6, 0, 2.4, 1.4] }],
        nodes: [
          { id: 'old', at: [0.02, 0.3], label: 'Old server\nwith agent', icon: 'server' },
          { id: 'stage', at: [1.65, 0.3], label: 'Staging,\ncheap', icon: 'disk' },
          { id: 'new', at: [2.95, 0.3], label: 'EC2,\nfull size', icon: 'server' },
        ],
        edges: [['old>stage', 'blocks'], ['stage>new', 'start']],
        steps: [
          { text: 'The MGN agent copies the disks, block by block, and then every change. The old server keeps working.', on: ['old', 'old>stage', 'stage'] },
          { text: 'You start a test server from the copy as often as you like. The users notice nothing.', on: ['old', 'old>stage', 'stage', 'stage>new', 'new'] },
          { text: 'Cutover: MGN starts the final server, the users move over, and the old one is switched off. Minutes of downtime.', on: ['stage', 'stage>new', 'new'], off: ['old'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const MoveSort = () => (
  <Sorter
    try="Five moves are planned. Which tool does each one?"
    bins={[
      { id: 'mgn', label: 'MGN', hint: 'whole servers, as they are' },
      { id: 'dms', label: 'DMS', hint: 'databases' },
      { id: 'vm', label: 'VM Import/Export', hint: 'images of virtual machines' },
      { id: 'vmware', label: 'VMware on AWS', hint: 'keep the VMware tools' },
    ]}
    items={[
      { name: 'SQL Server moves to RDS, users stay online', bin: 'dms', why: 'A database moves into a managed service.' },
      { name: '200 servers must leave the data center by June, unchanged', bin: 'mgn', why: 'Rehost at scale with minutes of downtime.' },
      { name: 'One golden image from the office should become an AMI', bin: 'vm', why: 'It converts a single image. Also back again.' },
      { name: 'A physical Linux server moves to EC2 with little downtime', bin: 'mgn', why: 'The agent works on physical servers as well.' },
      { name: 'The team wants to go on with vSphere and vMotion', bin: 'vmware', why: 'The same VMware tools, on hardware of AWS.' },
    ]}
  />
)

export const DrsTrip = () => (
  <Flow
    try="Go through a normal day, the disaster and the way back."
    choose="Phase"
    modes={[
      {
        label: 'Normal day',
        groups: [{ label: 'Office', box: [0, 0, 1.05, 1.4] }, { label: 'AWS', box: [1.6, 0, 2.4, 1.4] }],
        nodes: [
          { id: 'own', at: [0.02, 0.3], label: 'Servers\nwith agent', icon: 'server' },
          { id: 'stage', at: [1.65, 0.3], label: 'Staging\narea', icon: 'disk' },
          { id: 'full', at: [2.95, 0.3], label: 'Full size,\nnot running', icon: 'server' },
        ],
        edges: [['own>stage', 'blocks'], ['stage>full']],
        steps: [
          { text: 'The agent sends every changed disk block to AWS. The copy is only seconds behind.', on: ['own', 'own>stage', 'stage'] },
          { text: 'In the staging area run small servers with cheap disks. You do not pay for full-size servers.', on: ['own', 'own>stage', 'stage'], tone: 'ok' },
        ],
      },
      {
        label: 'Disaster',
        groups: [{ label: 'Office', box: [0, 0, 1.05, 1.4] }, { label: 'AWS', box: [1.6, 0, 2.4, 1.4] }],
        nodes: [
          { id: 'own', at: [0.02, 0.3], label: 'Servers\nwith agent', icon: 'server' },
          { id: 'stage', at: [1.65, 0.3], label: 'Staging\narea', icon: 'disk' },
          { id: 'full', at: [2.95, 0.3], label: 'Full-size\nEC2', icon: 'server' },
        ],
        edges: [['own>stage'], ['stage>full', 'start']],
        steps: [
          { text: 'The office burns. The last copy is seconds old. After an attack, you can choose a point in time before it.', on: ['stage'], off: ['own'], tone: 'bad' },
          { text: 'DRS starts full-size servers from the copies within minutes. You point the DNS name to them.', on: ['stage', 'stage>full', 'full'], off: ['own'], tone: 'ok' },
        ],
      },
      {
        label: 'Failback',
        groups: [{ label: 'Office', box: [0, 0, 1.05, 1.4] }, { label: 'AWS', box: [2.9, 0, 1.1, 1.4] }],
        nodes: [
          { id: 'own', at: [0.02, 0.3], label: 'Repaired\nservers', icon: 'server' },
          { id: 'full', at: [2.95, 0.3], label: 'Full-size\nEC2', icon: 'server' },
        ],
        edges: [['full>own', 'copy back']],
        steps: [
          { text: 'The office is repaired. DRS copies the new data back while users still work in AWS.', on: ['full', 'full>own', 'own'] },
          { text: 'Then the users go home, and the normal copy to AWS starts again. MGN has no such way back.', on: ['own'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const ToolSort = () => (
  <Sorter
    try="Three services copy your servers or data. Which one does the company need?"
    bins={[
      { id: 'drs', label: 'DRS', hint: 'protect servers' },
      { id: 'mgn', label: 'MGN', hint: 'move servers once' },
      { id: 'backup', label: 'AWS Backup', hint: 'keep copies over time' },
    ]}
    items={[
      { name: 'Keep a monthly copy of RDS and EFS for seven years', bin: 'backup', why: 'A backup plan with a retention time, for many services.' },
      { name: 'Lose only seconds of data if the office burns', bin: 'drs', why: 'The disks are copied all the time.' },
      { name: 'Move 40 servers to EC2 and close the data center', bin: 'mgn', why: 'One move, then the job is done.' },
      { name: 'Return to the office after the repair', bin: 'drs', why: 'Failback. MGN has no way back.' },
      { name: 'Delete old copies by rule, in one place', bin: 'backup', why: 'The backup plan knows how long each copy lives.' },
      { name: 'Practice the emergency every month without a break', bin: 'drs', why: 'A drill starts test servers. The copying goes on.' },
    ]}
  />
)

export const EventTrips = () => (
  <Flow
    try="Five patterns to know for the exam. Watch where a failed message goes."
    choose="Pattern"
    modes={[
      {
        label: 'Three single calls',
        nodes: [
          { id: 'app', at: [0, 1], label: 'Shop', icon: 'shop' },
          { id: 'q1', at: [2.5, 0], label: 'Billing', icon: 'queue' },
          { id: 'q2', at: [2.5, 1], label: 'Shipping', icon: 'queue' },
          { id: 'q3', at: [2.5, 2], label: 'Fraud', icon: 'queue' },
        ],
        edges: [['app>q1'], ['app>q2'], ['app>q3']],
        steps: [
          { text: 'The shop writes the order to the first queue, then to the second.', on: ['app', 'app>q1', 'q1', 'app>q2', 'q2'] },
          { text: 'It crashes before the third. The fraud team never hears of this order.', on: ['q1', 'q2'], off: ['app', 'app>q3', 'q3'], tone: 'bad' },
        ],
      },
      {
        label: 'Fan-out',
        nodes: [
          { id: 'app', at: [0, 1], label: 'Shop', icon: 'shop' },
          { id: 'sns', at: [1.4, 1], label: 'SNS topic', icon: 'topic' },
          { id: 'q1', at: [3, 0], label: 'Billing', icon: 'queue' },
          { id: 'q2', at: [3, 1], label: 'Shipping', icon: 'queue' },
          { id: 'q3', at: [3, 2], label: 'Fraud', icon: 'queue' },
        ],
        edges: [['app>sns'], ['sns>q1'], ['sns>q2'], ['sns>q3']],
        steps: [
          { text: 'The shop publishes the order once to an SNS topic and goes on.', on: ['app', 'app>sns', 'sns'] },
          { text: 'SNS delivers a copy to every queue. Each team works at its own speed. A fourth team is added without touching the shop.', on: ['sns', 'sns>q1', 'sns>q2', 'sns>q3', 'q1', 'q2', 'q3'], tone: 'ok' },
        ],
      },
      {
        label: 'SQS and Lambda',
        nodes: [
          { id: 'sqs', at: [0, 0], label: 'SQS queue', icon: 'queue' },
          { id: 'fn', at: [2.2, 0], label: 'Lambda', icon: 'function' },
          { id: 'dlq', at: [0, 1.4], label: 'Dead-letter\nqueue', icon: 'box' },
        ],
        edges: [['sqs>fn', 'poll'], ['sqs>dlq']],
        steps: [
          { text: 'Lambda asks the queue for messages and deletes each one that it has processed.', on: ['sqs', 'sqs>fn', 'fn'] },
          { text: 'A message fails. It becomes visible in the queue again and is tried once more.', on: ['sqs'], off: ['fn'], tone: 'bad' },
          { text: 'After the set number of tries, SQS moves it to the dead-letter queue. The setting belongs to the queue.', on: ['sqs', 'sqs>dlq', 'dlq'], tone: 'ok' },
        ],
      },
      {
        label: 'SNS and Lambda',
        nodes: [
          { id: 'sns', at: [0, 0], label: 'SNS topic', icon: 'topic' },
          { id: 'fn', at: [2.2, 0], label: 'Lambda', icon: 'function' },
          { id: 'dlq', at: [2.2, 1.4], label: 'Dead-letter\nqueue', icon: 'box' },
        ],
        edges: [['sns>fn', 'push'], ['fn>dlq']],
        steps: [
          { text: 'SNS hands the message to Lambda and does not wait for the result. This is an asynchronous call.', on: ['sns', 'sns>fn', 'fn'] },
          { text: 'The function fails. Lambda itself tries again, two more times.', on: ['sns'], off: ['fn'], tone: 'bad' },
          { text: 'Then the message goes to the dead-letter queue of the function. The setting belongs to Lambda.', on: ['fn', 'fn>dlq', 'dlq'], tone: 'ok' },
        ],
      },
      {
        label: 'S3 events',
        nodes: [
          { id: 's3', at: [0, 0.75], label: 'S3 bucket', icon: 'bucket' },
          { id: 'fn', at: [1.8, 0], label: 'Lambda, SQS\nor SNS', icon: 'function' },
          { id: 'eb', at: [1.8, 1.5], label: 'EventBridge', icon: 'signpost' },
          { id: 'more', at: [3, 1.5], label: 'Over 18\nservices', icon: 'gear' },
        ],
        edges: [['s3>fn'], ['s3>eb'], ['eb>more', 'rules']],
        steps: [
          { text: 'A photo arrives. S3 can tell Lambda, SQS or SNS directly, with a filter on the name such as *.jpg. Usually within seconds.', on: ['s3', 's3>fn', 'fn'], tone: 'ok' },
          { text: 'For filters on size or metadata, several targets, archive and replay, send the events to EventBridge.', on: ['s3', 's3>eb', 'eb', 'eb>more', 'more'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const HelmetTrip = () => (
  <Flow
    try="AZ a fails. See who puts on the helmet, and how."
    choose="Design"
    modes={[
      {
        label: 'Spare and Lambda',
        groups: [{ label: 'AZ a', box: [0, 0, 1.2, 1.3] }, { label: 'AZ b', box: [2.7, 0, 1.25, 1.3] }],
        nodes: [
          { id: 'a', at: [0.1, 0.3], label: 'Server', icon: 'server' },
          { id: 'ip', at: [1.45, 0.3], label: 'Elastic IP', icon: 'badge' },
          { id: 'b', at: [2.8, 0.3], label: 'Spare', icon: 'server' },
          { id: 'cw', at: [0.1, 1.65], label: 'CloudWatch', icon: 'bell' },
          { id: 'fn', at: [2.8, 1.65], label: 'Lambda', icon: 'function' },
        ],
        edges: [['ip>a'], ['ip>b'], ['cw>fn', 'alarm'], ['fn>b']],
        steps: [
          { text: 'Users call the Elastic IP, which belongs to the server in AZ a. A spare server is ready in AZ b.', on: ['ip', 'ip>a', 'a'] },
          { text: 'The server fails. A CloudWatch alarm or an EventBridge rule calls a Lambda function.', on: ['cw', 'cw>fn', 'fn'], off: ['a'], tone: 'bad' },
          { text: 'The function starts the spare server and moves the Elastic IP to it. The users call the same address.', on: ['fn', 'fn>b', 'b', 'ip>b', 'ip'], off: ['a'], tone: 'ok' },
        ],
      },
      {
        label: 'Group of one',
        groups: [{ label: 'Auto Scaling group of one', box: [0, 0, 3.95, 1.3] }],
        nodes: [
          { id: 'a', at: [0.1, 0.3], label: 'Server, AZ a', icon: 'server' },
          { id: 'ip', at: [1.45, 0.3], label: 'Elastic IP', icon: 'badge' },
          { id: 'b', at: [2.8, 0.3], label: 'New, AZ b', icon: 'server' },
        ],
        edges: [['ip>a'], ['ip>b']],
        steps: [
          { text: 'Minimum 1, maximum 1, desired 1. The group keeps exactly one server alive, and you pay for one.', on: ['ip', 'ip>a', 'a'] },
          { text: 'AZ a fails. The group starts a new server in AZ b.', on: ['b'], off: ['a'], tone: 'bad' },
          { text: 'Its start script (user data) finds the Elastic IP by its tag and attaches it. An IAM role allows this call.', on: ['b', 'ip>b', 'ip'], off: ['a'], tone: 'ok' },
        ],
      },
      {
        label: 'With a disk',
        groups: [{ label: 'AZ a', box: [0, 0, 1.2, 2.55] }, { label: 'AZ b', box: [2.7, 0, 1.25, 2.55] }],
        nodes: [
          { id: 'a', at: [0.1, 0.3], label: 'Old server', icon: 'server' },
          { id: 'va', at: [0.1, 1.5], label: 'EBS disk', icon: 'disk' },
          { id: 'snap', at: [1.45, 1.5], label: 'Snapshot', icon: 'camera' },
          { id: 'b', at: [2.8, 0.3], label: 'New server', icon: 'server' },
          { id: 'vb', at: [2.8, 1.5], label: 'New disk', icon: 'disk' },
        ],
        edges: [['a>va'], ['va>snap'], ['snap>vb'], ['b>vb']],
        steps: [
          { text: 'The data is on an EBS disk. It lives in AZ a only and cannot be attached in AZ b.', on: ['a', 'a>va', 'va'] },
          { text: 'The old server is ending. A lifecycle hook makes the group wait while a snapshot is taken and tagged.', on: ['va', 'va>snap', 'snap'], off: ['a'], tone: 'bad' },
          { text: 'At the start of the new server, a second hook makes a disk from the snapshot in AZ b and attaches it.', on: ['snap', 'snap>vb', 'vb', 'b', 'b>vb'], off: ['a'], tone: 'ok' },
        ],
      },
    ]}
  />
)
