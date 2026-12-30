import { Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const LeafletFlow = () => (
  <Flow
    try="Server 3 is removed at 10:00. Who still finds the page?"
    choose="Visitors find the servers with"
    modes={[
      {
        label: 'A records, TTL 1 hour',
        nodes: [
          { id: 'u', at: [0, 1], label: 'Visitor', icon: 'user' },
          { id: 'dns', at: [1.2, 0], label: 'Route 53', icon: 'signpost' },
          { id: 's1', at: [3, 0], label: 'Server 1', icon: 'server' },
          { id: 's2', at: [3, 1], label: 'Server 2', icon: 'server' },
          { id: 's3', at: [3, 2], label: 'Server 3', icon: 'server' },
        ],
        edges: [['u>dns', 'asks'], ['u>s1'], ['u>s2'], ['u>s3']],
        steps: [
          { text: 'At 9:55 the visitor asks for the name and receives the address of server 3. The answer is valid for one hour.', on: ['u', 'u>dns', 'dns', 'u>s3', 's3'] },
          { text: 'At 10:00 server 3 is removed. The record is corrected at once.', on: ['dns', 's1', 's2'], off: ['s3'] },
          { text: 'The visitor does not ask again until 10:55. The browser knocks at a server that is gone.', on: ['u', 'u>s3'], off: ['s3', 'u>s3'], tone: 'bad' },
        ],
      },
      {
        label: 'A load balancer',
        nodes: [
          { id: 'u', at: [0, 1], label: 'Visitor', icon: 'user' },
          { id: 'dns', at: [0.8, 0], label: 'Route 53', icon: 'signpost' },
          { id: 'lb', at: [1.7, 1], label: 'Load\nbalancer', icon: 'balancer' },
          { id: 's1', at: [3, 0], label: 'Server 1', icon: 'server' },
          { id: 's2', at: [3, 1], label: 'Server 2', icon: 'server' },
          { id: 's3', at: [3, 2], label: 'Server 3', icon: 'server' },
        ],
        edges: [['u>dns'], ['u>lb'], ['lb>s1'], ['lb>s2'], ['lb>s3']],
        steps: [
          { text: 'An Alias record leads to the load balancer. Visitors never learn the addresses of the servers.', on: ['u', 'u>dns', 'dns', 'u>lb', 'lb'] },
          { text: 'Server 3 is removed. The load balancer stops using it.', on: ['lb', 's1', 's2', 'lb>s1', 'lb>s2'], off: ['s3', 'lb>s3'] },
          { text: 'The visitor clicks again and gets server 1 or 2. No DNS answer had to change.', on: ['u', 'u>lb', 'lb', 'lb>s1', 's1', 'lb>s2', 's2'], off: ['s3'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const EntranceRules = () => (
  <RuleOut
    try="Switch on what the question asks for. Which entrance is left?"
    needs={[
      { id: 'change', label: 'Servers come and go', on: true },
      { id: 'private', label: 'Servers must be private' },
      { id: 'health', label: 'Avoid failed servers within seconds' },
      { id: 'cheap', label: 'One small server, lowest cost' },
      { id: 'fixed', label: 'Partner needs a fixed IP address' },
    ]}
    options={[
      { name: 'Elastic IP on the server', note: 'One address for one server', fails: { change: 'you must move the address by hand', private: 'the server is public', health: 'nobody checks the server' } },
      { name: 'Route 53 A records to the servers', note: 'One name, many addresses', fails: { change: 'old answers stay until the TTL ends', private: 'visitors go directly to public servers', health: 'cached answers remain in use', fixed: 'the addresses belong to changing servers' } },
      { name: 'Application Load Balancer with Alias', note: 'The normal answer for websites', fails: { cheap: 'it has its own hourly price', fixed: 'its addresses can change' } },
      { name: 'Network Load Balancer with Elastic IP', note: 'For fixed addresses', fails: { cheap: 'it has its own hourly price' } },
    ]}
  />
)

const crew = [
  { id: 'u', at: [0, 1] as [number, number], label: 'Visitors', icon: 'users' },
  { id: 'lb', at: [1.4, 1] as [number, number], label: 'Load\nbalancer', icon: 'balancer' },
  { id: 'a', at: [3, 0] as [number, number], label: 'Server 1', icon: 'server' },
  { id: 'b', at: [3, 1] as [number, number], label: 'Server 2', icon: 'server' },
  { id: 'c', at: [3, 2] as [number, number], label: 'Server 3', icon: 'server' },
]
export const Doorman = () => (
  <Flow
    try="Server 2 stops answering. Follow the doorman."
    choose="Show"
    modes={[
      {
        label: 'A server fails',
        nodes: crew,
        edges: [['u>lb'], ['lb>a'], ['lb>b'], ['lb>c']],
        steps: [
          { text: 'Visitors come to one entrance. The load balancer spreads them over three servers.', on: ['u', 'u>lb', 'lb', 'lb>a', 'a', 'lb>b', 'b', 'lb>c', 'c'] },
          { text: 'Every few seconds it asks each server: are you well? Server 2 does not answer.', on: ['lb', 'lb>a', 'a', 'lb>c', 'c'], off: ['b', 'lb>b'] },
          { text: 'After some failed checks server 2 gets no more visitors. The others take over.', on: ['u', 'u>lb', 'lb', 'lb>a', 'a', 'lb>c', 'c'], off: ['b'], tone: 'ok' },
          { text: 'But server 2 stays broken. The load balancer does not repair it. For that you need an Auto Scaling group.', on: ['a', 'c'], off: ['b'], tone: 'bad' },
        ],
      },
      {
        label: 'Someone tries a side door',
        nodes: [
          { id: 'u', at: [0, 0], label: 'Visitor', icon: 'user' },
          { id: 't', at: [0, 1.6], label: 'Intruder', icon: 'thief' },
          { id: 'lb', at: [1.5, 0], label: 'Load\nbalancer', icon: 'balancer' },
          { id: 's', at: [3, 0.8], label: 'Private\nserver', icon: 'server' },
        ],
        edges: [['u>lb', 'HTTPS'], ['lb>s'], ['t>s', 'direct']],
        steps: [
          { text: 'The load balancer is public. It accepts HTTPS from everyone.', on: ['u', 'u>lb', 'lb'] },
          { text: 'The server is private. Its security group accepts traffic only from the group of the load balancer.', on: ['lb', 'lb>s', 's'] },
          { text: 'An intruder tries to reach the server directly. There is no public address and no rule for them.', on: ['t', 's'], off: ['t>s'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhereBasket = () => (
  <Chooser
    try="Read the question, then follow the tree."
    start="survive"
    tree={{
      survive: { ask: 'Must the session survive the loss of a server?', options: [{ label: 'Yes, or the web tier must be stateless', go: 'where' }, { label: 'No, a loss now and then is acceptable', go: 'code' }] },
      where: { ask: 'What does the question stress?', options: [{ label: 'Lowest latency', go: 'redis' }, { label: 'No servers to manage', go: 'dynamo' }, { label: 'Only a few harmless words, such as the language', go: 'cookie' }] },
      code: { ask: 'May the application be changed?', options: [{ label: 'No, a quick fix is needed', go: 'sticky' }, { label: 'Yes', go: 'where' }] },
      redis: { answer: 'ElastiCache for Redis', why: 'Shared memory with answers in less than a millisecond. With replicas and Multi-AZ it survives a failure.', clue: 'session store, sub-millisecond, shared' },
      dynamo: { answer: 'Amazon DynamoDB', why: 'Serverless, in several zones by itself, and old sessions can delete themselves.', clue: 'session data, serverless, least operational overhead' },
      cookie: { answer: 'A cookie', why: 'Small and not secret. The server still checks what it receives.', clue: 'under 4 KB, not sensitive' },
      sticky: { answer: 'Sticky sessions on the load balancer', why: 'One setting and no new code. The session is lost with the server.', clue: 'session affinity, no code change, short term' },
    }}
  />
)

export const WhichHelper = () => (
  <Sorter
    try="The shop has a new pain. Which helper do you add?"
    bins={[{ id: 'cache', label: 'Cache', hint: 'Shelf in front' }, { id: 'replica', label: 'Read replica', hint: 'A copy to read' }, { id: 'multi', label: 'Multi-AZ', hint: 'A twin elsewhere' }]}
    items={[
      { name: 'The same ten products are read all day', bin: 'cache', why: 'Repeated answers belong in memory. The database is not asked at all.' },
      { name: 'A monthly report with long queries blocks orders', bin: 'replica', why: 'The report asks new, heavy questions. Give it its own copy.' },
      { name: 'The database must survive a zone failure', bin: 'multi', why: 'Only the standby takes over by itself.' },
      { name: 'Baskets must be shared by all servers', bin: 'cache', why: 'ElastiCache is also the usual session store.' },
      { name: 'Every visitor searches for something different', bin: 'replica', why: 'A cache rarely has the answer. More copies can answer more questions.' },
      { name: 'No lost orders when the main database fails', bin: 'multi', why: 'The standby is copied synchronously, so it has every saved order.' },
    ]}
  />
)

export const WhichSubnet = () => (
  <Sorter
    try="Place each part of the shop in the right subnet."
    bins={[{ id: 'public', label: 'Public subnet', hint: 'Street door' }, { id: 'private', label: 'Private subnet', hint: 'Staff door' }, { id: 'data', label: 'Data subnet', hint: 'Safe, also private' }]}
    items={[
      { name: 'Application Load Balancer for visitors', bin: 'public', why: 'It is the only part that visitors must reach.' },
      { name: 'Web servers of the Auto Scaling group', bin: 'private', why: 'The load balancer brings the visitors to them.' },
      { name: 'RDS database', bin: 'data', why: 'Only the servers talk to it.' },
      { name: 'NAT gateway', bin: 'public', why: 'It lets private servers fetch updates. It needs a way to the internet gateway.' },
      { name: 'ElastiCache cluster with baskets', bin: 'data', why: 'It holds data and has no reason to meet the internet.' },
      { name: 'Workers that take messages from a queue', bin: 'private', why: 'Nobody visits them. They fetch their work.' },
    ]}
  />
)

export const WhatToPack = () => (
  <Sorter
    try="A new branch must open quickly. Where does each thing travel?"
    bins={[{ id: 'ami', label: 'Golden AMI', hint: 'The finished shop' }, { id: 'ud', label: 'User Data', hint: 'The sign on site' }, { id: 'snap', label: 'Snapshot', hint: 'The filled stockroom' }]}
    items={[
      { name: 'Web server software and libraries', bin: 'ami', why: 'Slow to install and the same everywhere.' },
      { name: 'Address of the database in this environment', bin: 'ud', why: 'It differs between test and production.' },
      { name: 'Ten million rows of old orders', bin: 'snap', why: 'Restore an RDS snapshot. Tables and rows are there.' },
      { name: 'Security updates of the system', bin: 'ami', why: 'Install them once in the image, and make a new image regularly.' },
      { name: 'A formatted disk full of catalogue files', bin: 'snap', why: 'Restore an EBS snapshot. The files are there.' },
      { name: 'Join the server to the right group by name', bin: 'ud', why: 'A small detail that is decided at the start.' },
    ]}
  />
)

export const Handbook = () => (
  <Flow
    try="Follow the code of the shop from the first upload to an update."
    choose="Show"
    modes={[
      {
        label: 'First start',
        nodes: [
          { id: 'dev', at: [0, 0], label: 'Developer', icon: 'user' },
          { id: 'app', at: [1.5, 0], label: 'Application', icon: 'folder' },
          { id: 'v1', at: [3, 0], label: 'Version 1', icon: 'file' },
          { id: 'eb', at: [3, 1.6], label: 'Beanstalk', icon: 'gear' },
          { id: 'env', at: [1.5, 1.6], label: 'Environment', icon: 'balancer' },
          { id: 'u', at: [0, 1.6], label: 'Visitors', icon: 'users' },
        ],
        edges: [['dev>app', 'creates'], ['app>v1', 'upload'], ['v1>eb'], ['eb>env', 'builds'], ['u>env', 'URL']],
        steps: [
          { text: 'You create an application. It is the folder for the whole project.', on: ['dev', 'dev>app', 'app'] },
          { text: 'You upload your code. This is an application version.', on: ['app', 'app>v1', 'v1'] },
          { text: 'You launch an environment. Beanstalk starts the load balancer, the Auto Scaling group and the servers, and puts version 1 on them.', on: ['v1', 'v1>eb', 'eb', 'eb>env', 'env'] },
          { text: 'The environment has a web address. Visitors can come. Beanstalk watches the health.', on: ['u', 'u>env', 'env', 'eb'], tone: 'ok' },
        ],
      },
      {
        label: 'Test and production',
        nodes: [
          { id: 'v2', at: [0, 0], label: 'Version 2', icon: 'file' },
          { id: 'v1', at: [0, 1.6], label: 'Version 1', icon: 'file' },
          { id: 'test', at: [1.7, 0], label: 'Test', icon: 'server' },
          { id: 'prod', at: [1.7, 1.6], label: 'Production', icon: 'balancer' },
          { id: 'u', at: [3, 1.6], label: 'Visitors', icon: 'users' },
          { id: 'dev', at: [3, 0], label: 'Developer', icon: 'user' },
        ],
        edges: [['v2>test', 'deploy'], ['v1>prod', 'deploy'], ['u>prod'], ['dev>test', 'checks'], ['v2>prod']],
        steps: [
          { text: 'One application can have several environments. Each runs exactly one version at a time.', on: ['v1', 'v1>prod', 'prod', 'u', 'u>prod'] },
          { text: 'Version 2 goes to the test environment first. Visitors notice nothing.', on: ['v2', 'v2>test', 'test', 'dev', 'dev>test'] },
          { text: 'It works, so you deploy the same version to production.', on: ['v2', 'v2>prod', 'prod', 'u', 'u>prod'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhoseJob = () => (
  <Sorter
    try="Your shop runs on Elastic Beanstalk. Whose job is it?"
    bins={[{ id: 'eb', label: 'Beanstalk', hint: 'The handbook' }, { id: 'you', label: 'You', hint: 'The cook' }]}
    items={[
      { name: 'Write the code of the shop', bin: 'you', why: 'The code is the one thing that you bring.' },
      { name: 'Start servers and connect them to the load balancer', bin: 'eb', why: 'This is the routine work that Beanstalk takes away.' },
      { name: 'Replace a server that is not healthy', bin: 'eb', why: 'It uses an Auto Scaling group and watches the health.' },
      { name: 'Pay for the instances', bin: 'you', why: 'Beanstalk is free. The resources have their normal price.' },
      { name: 'Choose the instance type and the maximum size', bin: 'you', why: 'There are defaults, but you keep full control of the configuration.' },
      { name: 'Install Python or Java on each server', bin: 'eb', why: 'You choose a platform, and Beanstalk prepares it.' },
    ]}
  />
)

export const WhichMode = () => (
  <Chooser
    try="How should this environment be built, and how should updates arrive?"
    start="who"
    tree={{
      who: { ask: 'Who uses the environment?', options: [{ label: 'Only developers', go: 'single' }, { label: 'Real customers', go: 'cap' }] },
      cap: { ask: 'It gets a load balancer and several zones. What about an update?', options: [{ label: 'A short outage is fine, speed counts', go: 'all' }, { label: 'No outage, no extra cost', go: 'rolling' }, { label: 'Full capacity all the time', go: 'back' }, { label: 'Try it on a few visitors first', go: 'split' }] },
      back: { ask: 'How should the way back work?', options: [{ label: 'Remove the new servers, nothing else', go: 'immutable' }, { label: 'Swap back to a complete old environment', go: 'blue' }, { label: 'Not mentioned, only capacity', go: 'extra' }] },
      single: { answer: 'Single instance', why: 'One server with an Elastic IP. No load balancer to pay for.', clue: 'development, lowest cost' },
      all: { answer: 'All at once', why: 'The fastest way. All servers stop for a moment.', clue: 'fastest deployment, downtime accepted' },
      rolling: { answer: 'Rolling', why: 'Batch after batch on the servers you already have. Capacity is lower during the update.', clue: 'no downtime, no additional cost' },
      extra: { answer: 'Rolling with additional batch', why: 'One extra batch keeps the capacity full.', clue: 'maintain full capacity' },
      immutable: { answer: 'Immutable', why: 'New servers beside the old ones. If they are bad, they are thrown away.', clue: 'quick and safe rollback, new instances' },
      blue: { answer: 'Blue/green', why: 'Two environments and a swap of their addresses.', clue: 'separate environment, swap URLs' },
      split: { answer: 'Traffic splitting', why: 'A share of the visitors gets the new version for a set time.', clue: 'canary, percentage of traffic' },
    }}
  />
)

export const TwoTiers = () => (
  <Flow
    try="An order arrives. See how the two tiers of Beanstalk share the work."
    modes={[
      {
        label: 'Web tier and worker tier',
        nodes: [
          { id: 'u', at: [0, 0], label: 'Customer', icon: 'user' },
          { id: 'lb', at: [1.5, 0], label: 'Balancer', icon: 'balancer' },
          { id: 'web', at: [3, 0], label: 'Web server', icon: 'server' },
          { id: 'q', at: [3, 1.7], label: 'SQS queue', icon: 'queue' },
          { id: 'w', at: [1.5, 1.7], label: 'Worker', icon: 'gear' },
          { id: 'inv', at: [0, 1.7], label: 'Invoice', icon: 'file' },
        ],
        edges: [['u>lb', 'order'], ['lb>web'], ['web>q', 'task'], ['w>q', 'fetches'], ['w>inv', 'makes']],
        steps: [
          { text: 'The customer sends an order. The web environment answers behind its load balancer.', on: ['u', 'u>lb', 'lb', 'lb>web', 'web'] },
          { text: 'The web server puts a message on the queue and says thank you. This takes a moment, not a minute.', on: ['web', 'web>q', 'q'] },
          { text: 'A worker fetches the message when it is free. Nobody sends visitors to a worker.', on: ['w', 'w>q', 'q'] },
          { text: 'It makes the invoice, and only then the message is deleted. If the worker fails, the message comes back for another one.', on: ['w', 'w>inv', 'inv', 'q'], tone: 'ok' },
        ],
      },
    ]}
  />
)
