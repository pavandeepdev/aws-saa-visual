import { Flow } from '../../../engine/kit/index.ts'

export const BorderCrossing = () => (
  <Flow
    try="Follow an encrypted disk to a new place."
    choose="It goes to"
    modes={[
      {
        label: 'Another Region',
        nodes: [
          { id: 'vol', at: [0.1, 0.3], label: 'EBS disk', icon: 'disk' },
          { id: 'snap', at: [1.2, 0.3], label: 'Snapshot', icon: 'camerafilm' },
          { id: 'ka', at: [0.65, 1.5], label: 'Key A', icon: 'key' },
          { id: 'copy', at: [2.9, 0.3], label: 'Copy', icon: 'camerafilm' },
          { id: 'kb', at: [2.9, 1.5], label: 'Key B', icon: 'key' },
        ],
        groups: [{ label: 'London', box: [0, 0, 2.2, 2.5] }, { label: 'Sydney', box: [2.6, 0, 1.4, 2.5] }],
        edges: [['vol>snap'], ['ka>vol'], ['ka>snap'], ['snap>copy', 'copy'], ['kb>copy']],
        steps: [
          { text: 'The disk and its snapshot are locked with key A in London.', on: ['vol', 'snap', 'ka', 'ka>vol', 'ka>snap', 'vol>snap'] },
          { text: 'Key A does not exist in Sydney. A copy that needs it could not be opened there.', on: ['snap', 'ka'], off: ['copy'], tone: 'bad' },
          { text: 'So you name key B when you copy. KMS opens the snapshot and locks the copy with key B.', on: ['snap', 'snap>copy', 'copy', 'kb', 'kb>copy'], tone: 'ok' },
        ],
      },
      {
        label: 'Another account',
        nodes: [
          { id: 'snap', at: [0.2, 0.3], label: 'Snapshot', icon: 'camerafilm' },
          { id: 'ka', at: [0.2, 1.6], label: 'Key A', icon: 'key' },
          { id: 'policy', at: [1.4, 1.6], label: 'Key policy', icon: 'file' },
          { id: 'copy', at: [2.8, 0.3], label: 'Own copy', icon: 'camerafilm' },
          { id: 'kb', at: [2.8, 1.6], label: 'Key B', icon: 'key' },
        ],
        groups: [{ label: 'Account A', box: [0, 0, 2.3, 2.6] }, { label: 'Account B', box: [2.5, 0, 1.5, 2.6] }],
        edges: [['ka>snap'], ['policy>ka'], ['snap>copy', 'share'], ['kb>copy']],
        steps: [
          { text: 'The snapshot is locked with key A, a customer managed key.', on: ['snap', 'ka', 'ka>snap'] },
          { text: 'You write account B in the key policy.', on: ['policy', 'policy>ka', 'ka'] },
          { text: 'You share the snapshot. Account B can now open it.', on: ['snap', 'snap>copy', 'copy'] },
          { text: 'Account B makes its own copy with key B and builds a disk from it.', on: ['copy', 'kb', 'kb>copy'], tone: 'ok' },
        ],
      },
      {
        label: 'A shared AMI',
        nodes: [
          { id: 'ami', at: [0.2, 0.3], label: 'AMI', icon: 'camerafilm' },
          { id: 'ka', at: [0.2, 1.6], label: 'Key A', icon: 'key' },
          { id: 'role', at: [2, 1.6], label: 'Role in B', icon: 'badge' },
          { id: 'ec2', at: [2.9, 0.3], label: 'New server', icon: 'server' },
        ],
        groups: [{ label: 'Account A', box: [0, 0, 1.5, 2.6] }, { label: 'Account B', box: [1.7, 0, 2.3, 2.6] }],
        edges: [['ka>ami'], ['ami>ec2', 'launch'], ['ka>role', 'may use'], ['role>ec2']],
        steps: [
          { text: 'The AMI points to snapshots that are locked with key A.', on: ['ami', 'ka', 'ka>ami'] },
          { text: 'Account A adds a launch permission for account B, and lets it use key A.', on: ['ami', 'ka', 'ka>role', 'role'] },
          { text: 'The role in B needs DescribeKey, ReEncrypt, CreateGrant and Decrypt.', on: ['role', 'ka>role', 'ka'] },
          { text: 'Account B starts the server. It can name its own key for the new disks.', on: ['role', 'role>ec2', 'ami>ec2', 'ec2'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const TwinKeys = () => {
  const nodes = (right: string) => [
    { id: 'app', at: [0.1, 0.3] as [number, number], label: 'App', icon: 'screen' },
    { id: 'k1', at: [0.1, 1.6] as [number, number], label: 'Key', icon: 'key' },
    { id: 't1', at: [1.2, 0.3] as [number, number], label: 'Table', icon: 'database' },
    { id: 't2', at: [2.6, 0.3] as [number, number], label: 'Table', icon: 'database' },
    { id: 'app2', at: [2.6, 1.6] as [number, number], label: 'App', icon: 'screen' },
    { id: 'k2', at: [1.5, 1.6] as [number, number], label: right, icon: 'key' },
  ]
  return (
    <Flow
      try="An app locks a passport number in Virginia. Another app reads it in Sydney."
      choose="Kind of key"
      modes={[
        {
          label: 'One Region',
          nodes: nodes('Key').filter((n) => n.id !== 'k2'),
          groups: [{ label: 'Virginia', box: [0, 0, 2.15, 2.6] }, { label: 'Sydney', box: [2.45, 0, 1.4, 2.6] }],
          edges: [['app>k1'], ['app>t1'], ['t1>t2', 'copy'], ['t2>app2'], ['app2>k1', 'far away']],
          steps: [
            { text: 'The app locks the number with the key and writes it to the table.', on: ['app', 'app>k1', 'k1', 'app>t1', 't1'] },
            { text: 'The global table carries the locked value to Sydney.', on: ['t1', 't1>t2', 't2'] },
            { text: 'To open it, the app in Sydney must call the key in Virginia. Slow, and impossible if Virginia is down.', on: ['t2', 't2>app2', 'app2', 'app2>k1', 'k1'], tone: 'bad' },
          ],
        },
        {
          label: 'Multi-Region key',
          nodes: nodes('Twin key').map((n) => (n.id === 'k2' ? { ...n, at: [2.6, 2.9] as [number, number] } : n)),
          groups: [{ label: 'Virginia', box: [0, 0, 2.15, 2.6] }, { label: 'Sydney', box: [2.45, 0, 1.4, 3.9] }],
          edges: [['app>k1'], ['app>t1'], ['t1>t2', 'copy'], ['t2>app2'], ['app2>k2'], ['k1>k2', 'same key']],
          steps: [
            { text: 'The primary key in Virginia has a twin in Sydney with the same ID and material.', on: ['k1', 'k1>k2', 'k2'] },
            { text: 'The app locks the number and the global table carries it over.', on: ['app', 'app>k1', 'k1', 'app>t1', 't1', 't1>t2', 't2'] },
            { text: 'The app in Sydney opens it with the twin next door. Fast, and it works if Virginia is down.', on: ['t2', 't2>app2', 'app2', 'app2>k2', 'k2'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

export const RotationPath = () => (
  <Flow
    try="A database password leaks. What happens 30 days later?"
    choose="The password is kept in"
    modes={[
      {
        label: 'Secrets Manager',
        nodes: [
          { id: 'app', at: [0, 0.6], label: 'App', icon: 'server' },
          { id: 'sm', at: [1.5, 0], label: 'Secrets\nManager', icon: 'lock' },
          { id: 'fn', at: [3, 0], label: 'Lambda', icon: 'function' },
          { id: 'db', at: [1.5, 1.5], label: 'Aurora', icon: 'database' },
          { id: 'thief', at: [3, 1.5], label: 'Thief', icon: 'thief' },
        ],
        edges: [['app>sm', 'ask'], ['app>db', 'log in'], ['sm>fn', 'day 30'], ['fn>db'], ['thief>db']],
        steps: [
          { text: 'The app asks for the password when it needs it. Nothing is written in the code.', on: ['app', 'app>sm', 'sm', 'app>db', 'db'] },
          { text: 'A thief learns the password and gets in.', on: ['thief', 'thief>db', 'db'], tone: 'bad' },
          { text: 'On day 30 the clock runs. A Lambda function sets a new password in Aurora and in the secret.', on: ['sm', 'sm>fn', 'fn', 'fn>db', 'db'] },
          { text: 'The app asks again and gets the new one. The old password of the thief is worthless.', on: ['app', 'app>sm', 'sm', 'app>db', 'db'], off: ['thief>db'], tone: 'ok' },
        ],
      },
      {
        label: 'Parameter Store',
        nodes: [
          { id: 'app', at: [0, 0.6], label: 'App', icon: 'server' },
          { id: 'sm', at: [1.5, 0], label: 'Parameter\nStore', icon: 'folder' },
          { id: 'db', at: [1.5, 1.5], label: 'Aurora', icon: 'database' },
          { id: 'thief', at: [3, 1.5], label: 'Thief', icon: 'thief' },
        ],
        edges: [['app>sm', 'ask'], ['app>db', 'log in'], ['thief>db']],
        steps: [
          { text: 'The app asks for the value. It is locked with KMS and costs nothing to store. So far it is just as good.', on: ['app', 'app>sm', 'sm', 'app>db', 'db'] },
          { text: 'The thief learns the password.', on: ['thief', 'thief>db', 'db'], tone: 'bad' },
          { text: 'Day 30 passes and nothing changes. You would have to build the rotation yourself.', on: ['sm', 'thief', 'thief>db', 'db'], tone: 'bad' },
        ],
      },
    ]}
  />
)

export const FixedIp = () => (
  <Flow
    try="Customers want fixed addresses, and you want WAF."
    choose="Front door"
    modes={[
      {
        label: 'NLB',
        nodes: [
          { id: 'users', at: [0, 0.6], label: 'Customers', icon: 'users' },
          { id: 'nlb', at: [1.5, 0.6], label: 'NLB', icon: 'balancer' },
          { id: 'waf', at: [1.5, 1.8], label: 'WAF', icon: 'shield' },
          { id: 'ec2', at: [3, 0.6], label: 'Servers', icon: 'server' },
        ],
        edges: [['users>nlb'], ['nlb>ec2'], ['waf>nlb']],
        steps: [
          { text: 'A Network Load Balancer can have a fixed address in each zone. The customers are happy.', on: ['users', 'users>nlb', 'nlb', 'nlb>ec2', 'ec2'] },
          { text: 'But WAF cannot stand here. The NLB works on layer 4 and never opens a request.', on: ['nlb'], off: ['waf', 'waf>nlb'], tone: 'bad' },
        ],
      },
      {
        label: 'Global Accelerator + ALB',
        nodes: [
          { id: 'users', at: [0, 0.6], label: 'Customers', icon: 'users' },
          { id: 'ga', at: [1, 0.6], label: 'Global\nAccelerator', icon: 'globe' },
          { id: 'alb', at: [2, 0.6], label: 'ALB', icon: 'balancer' },
          { id: 'waf', at: [2, 1.8], label: 'WAF', icon: 'shield' },
          { id: 'ec2', at: [3, 0.6], label: 'Servers', icon: 'server' },
        ],
        edges: [['users>ga'], ['ga>alb'], ['alb>ec2'], ['waf>alb']],
        steps: [
          { text: 'Global Accelerator gives two fixed addresses for the whole world.', on: ['users', 'users>ga', 'ga'] },
          { text: 'Behind it stands an Application Load Balancer, which understands HTTP.', on: ['ga', 'ga>alb', 'alb'] },
          { text: 'WAF is attached to the ALB, in the same Region. Both wishes are met.', on: ['waf', 'waf>alb', 'alb', 'alb>ec2', 'ec2'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const EmailFinding = () => (
  <Flow
    try="The watchman has seen something. Who acts?"
    modes={[
      {
        label: 'Finding',
        nodes: [
          { id: 'logs', at: [0, 0.6], label: 'Logs', icon: 'file' },
          { id: 'gd', at: [1, 0.6], label: 'GuardDuty', icon: 'eye' },
          { id: 'eb', at: [2, 0.6], label: 'EventBridge', icon: 'bell' },
          { id: 'sns', at: [3, 0], label: 'SNS', icon: 'topic' },
          { id: 'fn', at: [3, 1.3], label: 'Lambda', icon: 'function' },
          { id: 'ec2', at: [2, 1.9], label: 'Server', icon: 'server' },
        ],
        edges: [['logs>gd'], ['gd>eb'], ['eb>sns'], ['eb>fn'], ['fn>ec2']],
        steps: [
          { text: 'GuardDuty reads the logs and finds a server that mines coins.', on: ['logs', 'logs>gd', 'gd'] },
          { text: 'It writes a finding. The server keeps mining, because GuardDuty blocks nothing.', on: ['gd', 'ec2'], tone: 'bad' },
          { text: 'The finding arrives at EventBridge. A rule sends an email through SNS.', on: ['gd', 'gd>eb', 'eb', 'eb>sns', 'sns'] },
          { text: 'The rule also starts a Lambda function, which moves the server into a closed security group.', on: ['eb', 'eb>fn', 'fn', 'fn>ec2', 'ec2'], tone: 'ok' },
        ],
      },
    ]}
  />
)
