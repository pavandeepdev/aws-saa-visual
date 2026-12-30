import { Bars, Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const Lookup = () => (
  <Flow
    try="You open example.com for the first time today. Follow the question."
    choose="Show"
    modes={[
      {
        label: 'First visit',
        nodes: [
          { id: 'you', at: [0, 1], label: 'Browser', icon: 'screen' },
          { id: 'res', at: [1.4, 1], label: 'Resolver', icon: 'robot' },
          { id: 'root', at: [3, 0], label: 'Root', icon: 'globe' },
          { id: 'tld', at: [3, 1], label: '.com', icon: 'org' },
          { id: 'r53', at: [3, 2], label: 'Route 53', icon: 'signpost' },
          { id: 'web', at: [0, 2.4], label: 'Web server', icon: 'server' },
        ],
        edges: [['you>res'], ['res>root'], ['res>tld'], ['res>r53'], ['you>web']],
        steps: [
          { text: 'Your browser asks the resolver, usually a server of your internet provider: where is example.com?', on: ['you', 'you>res', 'res'] },
          { text: 'The resolver asks the root. It answers: I do not know, but these servers are responsible for .com.', on: ['res', 'res>root', 'root'] },
          { text: 'It asks the .com servers. They answer: example.com is handled by these Route 53 name servers. That is the NS record.', on: ['res', 'res>tld', 'tld'] },
          { text: 'It asks Route 53, which has the official answer: 203.0.113.10, valid for 300 seconds.', on: ['res', 'res>r53', 'r53'] },
          { text: 'The browser gets the address and goes directly to the web server. Route 53 is no longer involved.', on: ['you', 'you>web', 'web'], tone: 'ok' },
        ],
      },
      {
        label: 'Second visit',
        nodes: [
          { id: 'you', at: [0, 0], label: 'Browser', icon: 'screen' },
          { id: 'res', at: [1.5, 0], label: 'Resolver', icon: 'robot' },
          { id: 'r53', at: [3, 0], label: 'Route 53', icon: 'signpost' },
          { id: 'web', at: [0, 1.4], label: 'Web server', icon: 'server' },
        ],
        edges: [['you>res'], ['res>r53'], ['you>web']],
        steps: [
          { text: 'Two minutes later you open the page again. Your computer still has the answer and asks nobody.', on: ['you', 'you>web', 'web'], tone: 'ok' },
          { text: 'After 300 seconds the TTL ends. The next visit asks again.', on: ['you', 'you>res', 'res', 'res>r53', 'r53'] },
        ],
      },
    ]}
  />
)

export const ShopOrDesk = () => (
  <Sorter
    try="Name shop or information desk? Sort the jobs."
    bins={[{ id: 'reg', label: 'Registrar', hint: 'Sells the name' }, { id: 'dns', label: 'DNS service', hint: 'Answers questions' }]}
    items={[
      { name: 'Take the yearly fee for example.com', bin: 'reg', why: 'You rent the name from a registrar, year by year.' },
      { name: 'Store the A record of www', bin: 'dns', why: 'Records live in the hosted zone of the DNS service.' },
      { name: 'Say which name servers are responsible', bin: 'reg', why: 'You enter the four Route 53 name servers here, if Route 53 is your DNS service.' },
      { name: 'Send users to the fastest Region', bin: 'dns', why: 'Routing policies belong to the records.' },
      { name: 'Host the zone for $0.50 a month', bin: 'dns', why: 'That is the price of a Route 53 hosted zone.' },
    ]}
  />
)

export const WhichRecord = () => (
  <Sorter
    try="Which line on the board answers the question?"
    bins={[{ id: 'a', label: 'A', hint: 'IPv4 address' }, { id: 'aaaa', label: 'AAAA', hint: 'IPv6 address' }, { id: 'cname', label: 'CNAME', hint: 'Another name' }, { id: 'ns', label: 'NS', hint: 'Name servers' }]}
    items={[
      { name: '203.0.113.25', bin: 'a', why: 'Four numbers with dots: IPv4.' },
      { name: 'shop.partner-site.net', bin: 'cname', why: 'The value is a name, so it is a CNAME.' },
      { name: '2001:db8::25', bin: 'aaaa', why: 'Colons and letters: IPv6.' },
      { name: 'ns-512.awsdns-00.net', bin: 'ns', why: 'It names a server that is responsible for the domain.' },
      { name: 'An Elastic IP of a server', bin: 'a', why: 'An Elastic IP is a fixed IPv4 address.' },
      { name: 'www is the same as shop', bin: 'cname', why: 'One name points to another name.' },
    ]}
  />
)

export const AliasTargets = () => (
  <Sorter
    try="Can an Alias record point to it?"
    bins={[{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }]}
    items={[
      { name: 'Application Load Balancer', bin: 'yes', why: 'The most frequent Alias target in the exam.' },
      { name: 'Public DNS name of an EC2 instance', bin: 'no', why: 'Not supported. Use an A record with an Elastic IP.' },
      { name: 'CloudFront distribution', bin: 'yes', why: 'Also at the root of your domain.' },
      { name: 'Endpoint of an RDS database', bin: 'no', why: 'Not on the list. Use a CNAME.' },
      { name: 'S3 static website', bin: 'yes', why: 'The bucket must have the same name as the record.' },
      { name: 'Global Accelerator', bin: 'yes', why: 'Supported, like API Gateway and Elastic Beanstalk.' },
      { name: 'A website at another company', bin: 'no', why: 'It is not an AWS resource. Use a CNAME.' },
    ]}
  />
)

export const WhichCheck = () => (
  <Chooser
    try="Choose the right inspector."
    start="where"
    tree={{
      where: { ask: 'What do you want to check?', options: [{ label: 'A public website or server', go: 'public' }, { label: 'A private server or a database', go: 'alarm' }, { label: 'A number, such as the length of a queue', go: 'alarm' }, { label: 'Several checks together', go: 'calc' }] },
      public: { ask: 'What proves that it works?', options: [{ label: 'The page answers with 200', go: 'http' }, { label: 'The page contains a certain text', go: 'text' }, { label: 'The port accepts a connection', go: 'tcp' }] },
      http: { answer: 'HTTP or HTTPS health check', why: 'Passes on 2xx and 3xx answers. Allow the addresses of the checkers in your firewall.', clue: 'endpoint, 200 status code' },
      text: { answer: 'HTTP health check with string matching', why: 'It searches the first 5,120 bytes of the answer.', clue: 'text in the response body' },
      tcp: { answer: 'TCP health check', why: 'It only tests whether a connection opens.', clue: 'non-HTTP service' },
      alarm: { answer: 'Health check on a CloudWatch alarm', why: 'The public checkers cannot enter your VPC. The alarm brings the information out.', clue: 'private hosted zone, private subnet, custom metric, DynamoDB throttling' },
      calc: { answer: 'Calculated health check', why: 'A parent combines up to 255 children with AND, OR or NOT, or counts how many must pass.', clue: 'at least two of three, maintenance without failover' },
    }}
  />
)

export const SpareTrain = () => (
  <Flow
    try="Follow a visitor before and after the failure."
    choose="The main site"
    modes={[
      {
        label: 'Works',
        nodes: [
          { id: 'u', at: [0, 0.7], label: 'Visitor', icon: 'user' },
          { id: 'r', at: [1.4, 0.7], label: 'Route 53', icon: 'signpost' },
          { id: 'p', at: [3, 0], label: 'Primary', icon: 'server' },
          { id: 's', at: [3, 1.4], label: 'Secondary', icon: 'server' },
        ],
        edges: [['u>r', 'where?'], ['r>p', 'check'], ['r>s']],
        steps: [
          { text: 'Health checkers call the primary site again and again. It answers.', on: ['r', 'r>p', 'p'] },
          { text: 'A visitor asks for the address and gets the primary.', on: ['u', 'u>r', 'r', 'p'], tone: 'ok' },
        ],
      },
      {
        label: 'Breaks',
        nodes: [
          { id: 'u', at: [0, 0.7], label: 'Visitor', icon: 'user' },
          { id: 'r', at: [1.4, 0.7], label: 'Route 53', icon: 'signpost' },
          { id: 'p', at: [3, 0], label: 'Primary', icon: 'server' },
          { id: 's', at: [3, 1.4], label: 'Secondary', icon: 'server' },
        ],
        edges: [['u>r', 'where?'], ['r>p', 'check'], ['r>s']],
        steps: [
          { text: 'The primary stops. Visitors with a saved answer still go there until their TTL ends.', on: ['u'], off: ['p'], tone: 'bad' },
          { text: 'Three checks fail in a row. The primary is now unhealthy.', on: ['r'], off: ['r>p', 'p'], tone: 'bad' },
          { text: 'New questions get the address of the secondary. It can be a second site, or a simple page on S3.', on: ['u', 'u>r', 'r', 'r>s', 's'], off: ['p'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const FastOrNear = () => (
  <Bars
    try="A visitor in Cape Town. Compare the same three Regions by distance and by time."
    metrics={[
      { id: 'km', label: 'Distance', format: (v) => `${v.toLocaleString('en')} km`, note: 'Singapore is the nearest, so geoproximity routing would choose it.' },
      { id: 'ms', label: 'Waiting time', format: (v) => `${v} ms`, note: 'Ireland answers fastest, because of the cables. Latency routing chooses it. Sample figures.' },
    ]}
    items={[
      { name: 'Singapore', values: { km: 9700, ms: 240 } },
      { name: 'Ireland', values: { km: 9950, ms: 155 } },
      { name: 'Virginia', values: { km: 12700, ms: 225 } },
    ]}
  />
)

export const WhichPolicy = () => (
  <RuleOut
    try="Switch on one phrase from the question and see which policies remain."
    needs={[
      { id: 'health', label: 'Skip unhealthy sites' },
      { id: 'share', label: 'A fixed percentage', on: true },
      { id: 'speed', label: 'Best response time' },
      { id: 'law', label: 'Decided by country' },
      { id: 'bias', label: 'Enlarge the area of one site' },
      { id: 'cidr', label: 'Known address blocks' },
      { id: 'spare', label: 'Second site only in an emergency' },
      { id: 'many', label: 'Several addresses per answer' },
    ]}
    options={(() => {
      const rows: [string, string, string[]][] = [
        ['Simple', 'One answer for all', ['many']],
        ['Weighted', 'Shares', ['health', 'share']],
        ['Latency', 'Fastest Region', ['health', 'speed']],
        ['Failover', 'Primary and secondary', ['health', 'spare']],
        ['Geolocation', 'Rules by place', ['health', 'law']],
        ['Geoproximity', 'Distance and bias', ['health', 'bias']],
        ['IP-based', 'Your list of networks', ['health', 'cidr']],
        ['Multi-value', 'Up to 8 healthy addresses', ['health', 'many']],
      ]
      const no: Record<string, string> = { health: 'has no health checks', share: 'you cannot set a share', speed: 'does not measure speed', law: 'does not know rules by country', bias: 'has no bias', cidr: 'does not use your address list', spare: 'all sites are in use', many: 'returns one record' }
      return rows.map(([name, note, can]) => ({ name, note, fails: Object.fromEntries(Object.entries(no).filter(([id]) => !can.includes(id))) }))
    })()}
  />
)

export const PhoneLine = () => (
  <Flow
    try="Two networks, two directions. Watch where the question starts."
    choose="Who asks"
    modes={[
      {
        label: 'The office asks AWS',
        nodes: [
          { id: 'pc', at: [0, 0], label: 'Office app', icon: 'server' },
          { id: 'dns', at: [0, 1.5], label: 'Office DNS', icon: 'signpost' },
          { id: 'in', at: [1.5, 1.5], label: 'Inbound\nendpoint', icon: 'phone' },
          { id: 'res', at: [3, 1.5], label: 'VPC\nresolver', icon: 'robot' },
          { id: 'zone', at: [3, 0], label: 'Private zone', icon: 'lock' },
        ],
        edges: [['pc>dns'], ['dns>in', 'VPN'], ['in>res'], ['res>zone']],
        steps: [
          { text: 'A server in the office needs app.aws.private. It asks its own DNS server.', on: ['pc', 'pc>dns', 'dns'] },
          { text: 'The office DNS forwards names that end in aws.private to the inbound endpoint, through the VPN or Direct Connect.', on: ['dns', 'dns>in', 'in'] },
          { text: 'The endpoint passes the question to the resolver of the VPC. It reads the private hosted zone and answers.', on: ['in', 'in>res', 'res', 'res>zone', 'zone'], tone: 'ok' },
        ],
      },
      {
        label: 'AWS asks the office',
        nodes: [
          { id: 'ec2', at: [0, 0], label: 'EC2', icon: 'server' },
          { id: 'res', at: [0, 1.5], label: 'VPC\nresolver', icon: 'robot' },
          { id: 'out', at: [1.5, 1.5], label: 'Outbound\nendpoint', icon: 'phone' },
          { id: 'dns', at: [3, 1.5], label: 'Office DNS', icon: 'signpost' },
          { id: 'web', at: [3, 0], label: 'Office app', icon: 'server' },
        ],
        edges: [['ec2>res'], ['res>out', 'rule'], ['out>dns', 'VPN'], ['dns>web']],
        steps: [
          { text: 'An EC2 instance needs web.corp.local. As always, it asks the resolver of its VPC.', on: ['ec2', 'ec2>res', 'res'] },
          { text: 'A forwarding rule says: corp.local belongs to the office. The question goes to the outbound endpoint.', on: ['res', 'res>out', 'out'] },
          { text: 'It travels through the VPN to the office DNS, which knows the server and sends the address back.', on: ['out', 'out>dns', 'dns', 'dns>web', 'web'], tone: 'ok' },
        ],
      },
      {
        label: 'No endpoint',
        nodes: [
          { id: 'dns', at: [0, 0], label: 'Office DNS', icon: 'signpost' },
          { id: 'res', at: [3, 0], label: 'VPC\nresolver', icon: 'robot' },
        ],
        edges: [['dns>res', 'VPN works']],
        steps: [
          { text: 'The VPN connects both networks. But the resolver of a VPC does not answer questions from outside.', on: ['dns'], off: ['dns>res'], tone: 'bad' },
          { text: 'The connection is necessary, but not enough. You also need an endpoint for each direction.', on: ['dns', 'res'] },
        ],
      },
    ]}
  />
)
