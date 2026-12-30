import { Chooser, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const WhereToCook = () => (
  <RuleOut
    try="Switch on what the question asks for. Which kitchen is left?"
    needs={[
      { id: 'long', label: 'Runs for 3 hours', on: true },
      { id: 'mem', label: 'Needs 16 GB of memory' },
      { id: 'ops', label: 'No servers to manage' },
      { id: 'short', label: 'Few seconds, at random times' },
      { id: 'gpu', label: 'Needs a GPU' },
      { id: 'os', label: 'Needs its own operating system setup' },
    ]}
    options={[
      { name: 'AWS Lambda function', note: 'Short, small work. Nothing to pay while it waits', fails: { long: 'it stops after 15 minutes (AWS today: 30)', mem: 'the limit is 10 GB', gpu: 'an ordinary function has no GPU', os: 'AWS controls the system' } },
      { name: 'ECS on Fargate', note: 'Containers of any length, no servers', fails: { short: 'a task needs about a minute to start', gpu: 'Fargate offers no GPU', os: 'AWS controls the host' } },
      { name: 'EC2 instance', note: 'Full control, full responsibility', fails: { ops: 'you patch and scale it', short: 'it costs money while it waits' } },
      { name: 'EC2, started by AWS Batch', note: 'Long jobs in a queue, instances come and go', fails: { ops: 'less work, but still EC2 instances', short: 'it needs minutes to start an instance' } },
    ]}
  />
)

export const StartSort = () => (
  <Sorter
    try="Three settings that sound alike. Which one does the sentence describe?"
    items={[
      { name: 'Keep 200 places free for the payment function', bin: 'res', why: 'Reserved concurrency is a guarantee.' },
      { name: 'No cold start at 9:00 when the market opens', bin: 'pro', why: 'Provisioned copies are ready in advance, and a schedule can add them.' },
      { name: 'A Java function starts slowly, no extra budget', bin: 'snap', why: 'SnapStart costs nothing for Java.' },
      { name: 'Never open more than 50 database connections', bin: 'res', why: 'Reserved concurrency is also a ceiling: 50 copies at most.' },
      { name: 'You pay for it even while nobody comes', bin: 'pro', why: 'Warm copies cost money while they wait.' },
      { name: 'New copies begin from a saved picture of the memory', bin: 'snap', why: 'The setup ran once, when the version was published.' },
      { name: 'Switch a function off in an emergency', bin: 'res', why: 'Set it to 0. Every call is refused.' },
      { name: 'Every user must get an answer in milliseconds, cost is less important', bin: 'pro', why: 'Only warm copies remove the cold start completely.' },
    ]}
    bins={[{ id: 'res', label: 'Reserved', hint: 'A number of places' }, { id: 'pro', label: 'Provisioned', hint: 'Ovens kept hot' }, { id: 'snap', label: 'SnapStart', hint: 'Photo of a hot oven' }]}
  />
)

export const CartSort = () => (
  <Sorter
    try="Small cart, big cart, or no cart at all? Send each task to the right place."
    items={[
      { name: 'Add a security header to each answer', bin: 'fn', why: 'A tiny change on the viewer side.' },
      { name: 'Resize an image with a library', bin: 'edge', why: 'Libraries and more time need Lambda@Edge.' },
      { name: 'Send phones to /mobile, millions per second', bin: 'fn', why: 'A redirect takes less than a millisecond.' },
      { name: 'Read the body of a form before it reaches the origin', bin: 'edge', why: 'CloudFront Functions cannot read the body or run on the origin side.' },
      { name: 'Write an order to RDS in your VPC', bin: 'reg', why: 'Edge functions cannot join your VPC. Use Lambda in the Region.' },
      { name: 'Make cache keys equal: remove useless parameters', bin: 'fn', why: 'It raises the hit rate and costs almost nothing.' },
      { name: 'Ask an outside service which version a user sees', bin: 'edge', why: 'Calling another service needs network access.' },
      { name: 'A report that takes 10 minutes', bin: 'reg', why: 'Edge functions run for seconds at most.' },
    ]}
    bins={[{ id: 'fn', label: 'CloudFront Functions', hint: 'Under 1 ms' }, { id: 'edge', label: 'Lambda@Edge', hint: 'Seconds' }, { id: 'reg', label: 'Lambda in a Region', hint: 'Behind the gate' }]}
  />
)

export const CellarHelp = () => (
  <Chooser
    try="Lambda and a relational database do not get along. What is the complaint?"
    start="a"
    tree={{
      a: { ask: 'What does the question describe?', options: [{ label: 'The function cannot connect', go: 'b' }, { label: 'The database has too many connections', go: 'proxy' }, { label: 'Failover takes too long for the app', go: 'fail' }, { label: 'Something should happen on a change', go: 'c' }] },
      b: { ask: 'What can it not reach?', options: [{ label: 'A private RDS or ElastiCache', go: 'vpc' }, { label: 'The internet, since it joined the VPC', go: 'nat' }, { label: 'DynamoDB or S3, since it joined the VPC', go: 'gw' }] },
      c: { ask: 'A change of what?', options: [{ label: 'A row in RDS for PostgreSQL or Aurora MySQL', go: 'inv' }, { label: 'The state of the instance or a snapshot', go: 'evt' }, { label: 'An item in DynamoDB', go: 'str' }] },
      vpc: { answer: 'Join the function to the VPC', why: 'Give it subnets and a security group, and allow this group at the database.', clue: 'connection times out, private subnet' },
      nat: { answer: 'A NAT gateway in a public subnet', why: 'The function gets no public address, so it needs a way out.', clue: 'calls an external API after moving into the VPC' },
      gw: { answer: 'A gateway endpoint', why: 'It is free and keeps the traffic inside AWS. A NAT gateway works as well but costs money.', clue: 'must not use the internet' },
      proxy: { answer: 'RDS Proxy', why: 'It shares a few connections between all copies. The code only gets a new address.', clue: 'too many connections, minimal code change' },
      fail: { answer: 'RDS Proxy', why: 'It holds the connections of the app and moves to the standby by itself.', clue: 'reduce failover time by up to 66 percent' },
      inv: { answer: 'The database invokes Lambda', why: 'You set it up inside the database. It needs a network path to Lambda and an IAM role.', clue: 'after an INSERT, react to data' },
      evt: { answer: 'RDS event notifications', why: 'They go to SNS or EventBridge and tell about the instance, never about rows.', clue: 'instance stopped, failover, snapshot created' },
      str: { answer: 'DynamoDB Streams with Lambda', why: 'Every change of an item appears in the stream.', clue: 'new item in a table' },
    }}
  />
)

export const WhoConnects = () => (
  <Sorter
    try="Small services have to work together. Which one connects them here?"
    items={[
      { name: 'Pay, then pack, then ship. If packing fails, return the money', bin: 'step', why: 'An order of steps with error handling is a workflow.' },
      { name: 'Keep 50,000 orders until the slow worker has time', bin: 'sqs', why: 'A queue holds work for one consumer group.' },
      { name: 'Tell billing, stock and email at the same time', bin: 'sns', why: 'One message, many receivers.' },
      { name: 'The browser waits for a price', bin: 'api', why: 'The caller needs the answer now. That is synchronous.' },
      { name: 'Wait three days for a signature, then continue', bin: 'step', why: 'A standard workflow can wait for up to a year.' },
      { name: 'Run four checks in parallel and join the results', bin: 'step', why: 'Parallel branches and joining are built in.' },
      { name: 'A crash of the worker must not lose jobs', bin: 'sqs', why: 'The message stays in the queue until it is deleted.' },
      { name: 'A public web address for one microservice', bin: 'api', why: 'API Gateway, or a load balancer, receives direct calls.' },
    ]}
    bins={[{ id: 'step', label: 'Step Functions', hint: 'The recipe' }, { id: 'sqs', label: 'SQS', hint: 'The waiting shelf' }, { id: 'sns', label: 'SNS', hint: 'The loudspeaker' }, { id: 'api', label: 'API Gateway', hint: 'The window' }]}
  />
)

export const WhichWindow = () => (
  <Chooser
    try="Two questions decide most API Gateway answers: who calls, and how do you check them?"
    start="a"
    tree={{
      a: { ask: 'Who calls the API?', options: [{ label: 'People or partners outside', go: 'b' }, { label: 'Only systems inside our VPC', go: 'priv' }, { label: 'Our own AWS roles and accounts', go: 'iam' }] },
      b: { ask: 'What is still open?', options: [{ label: 'Which endpoint type', go: 'c' }, { label: 'How users sign in', go: 'd' }, { label: 'Where the HTTPS certificate goes', go: 'e' }] },
      c: { ask: 'Where are the callers?', options: [{ label: 'All over the world', go: 'edge' }, { label: 'In the Region of the API', go: 'reg' }, { label: 'Everywhere, and we want our own CloudFront settings', go: 'own' }] },
      d: { ask: 'Where are the users kept?', options: [{ label: 'Nowhere yet, or Google and Facebook', go: 'cog' }, { label: 'In our own login system', go: 'law' }] },
      e: { ask: 'Which endpoint type is it?', options: [{ label: 'Edge-optimized', go: 'use1' }, { label: 'Regional', go: 'same' }] },
      priv: { answer: 'A private endpoint', why: 'Reachable only through an interface VPC endpoint. A resource policy says which one.', clue: 'internal API, not over the internet' },
      iam: { answer: 'IAM authorization', why: 'The caller signs the request with its role. No extra login system is needed.', clue: 'EC2 role or another account calls the API' },
      edge: { answer: 'An edge-optimized endpoint', why: 'Requests enter at the nearest CloudFront site. The API itself stays in one Region.', clue: 'global clients, lower latency' },
      reg: { answer: 'A regional endpoint', why: 'No detour through the edge.', clue: 'clients in the same Region' },
      own: { answer: 'A regional endpoint with your own CloudFront', why: 'You control caching and distribution yourself.', clue: 'custom CloudFront configuration' },
      cog: { answer: 'A Cognito user pool as authorizer', why: 'Sign-up, sign-in and token check without code.', clue: 'mobile users, external users' },
      law: { answer: 'A Lambda authorizer', why: 'Your own function checks the token and returns a policy.', clue: 'custom authentication, third-party token' },
      use1: { answer: 'ACM in us-east-1', why: 'Edge-optimized APIs use CloudFront, and CloudFront reads certificates only there.', clue: 'custom domain, edge-optimized' },
      same: { answer: 'ACM in the Region of the API', why: 'The regional endpoint lives there.', clue: 'custom domain, regional' },
    }}
  />
)

export const PoolSort = () => (
  <Sorter
    try="Four places for identities. Where does each case belong?"
    items={[
      { name: 'Customers register with an email and a password', bin: 'user', why: 'Sign-up and sign-in for an app: user pool.' },
      { name: 'The mobile app writes directly to DynamoDB', bin: 'id', why: 'It needs temporary AWS credentials.' },
      { name: 'Staff open several AWS accounts with one login', bin: 'sso', why: 'Employees and AWS accounts: IAM Identity Center.' },
      { name: 'The load balancer asks visitors to log in', bin: 'user', why: 'An ALB can check users against a user pool.' },
      { name: 'Guests without a login may read one folder in S3', bin: 'id', why: 'An identity pool can give a role to guests.' },
      { name: 'A Lambda function reads a table', bin: 'iam', why: 'AWS services get their rights from an IAM role, here the execution role.' },
      { name: 'Reset a forgotten password by email', bin: 'user', why: 'A built-in feature of user pools.' },
      { name: 'Each user may see only their own rows', bin: 'id', why: 'The role of the identity pool uses the user ID in its policy.' },
    ]}
    bins={[{ id: 'user', label: 'User pool', hint: 'Wristband' }, { id: 'id', label: 'Identity pool', hint: 'Key' }, { id: 'iam', label: 'IAM role', hint: 'For AWS services' }, { id: 'sso', label: 'Identity Center', hint: 'For staff' }]}
  />
)
