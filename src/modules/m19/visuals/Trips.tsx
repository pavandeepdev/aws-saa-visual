import { Chooser, Flow, RuleOut } from '../../../engine/kit/index.ts'

export const WayIn = () => (
  <Flow
    try="An administrator must repair a private server. Compare two ways in."
    choose="Way in"
    modes={[
      {
        label: 'Bastion host',
        groups: [{ label: 'Public subnet', box: [1, 0, 1, 1.3] }, { label: 'Private subnet', box: [2.5, 0, 1.4, 1.3] }],
        nodes: [
          { id: 'admin', at: [0, 0.3], label: 'Admin\nin the office', icon: 'user' },
          { id: 'bastion', at: [1, 0.3], label: 'Bastion', icon: 'key' },
          { id: 'server', at: [2.7, 0.3], label: 'Private\nserver', icon: 'server' },
        ],
        edges: [['admin>bastion'], ['bastion>server', 'SSH, port 22']],
        steps: [
          { text: 'The admin connects to the bastion with SSH. Its security group accepts port 22 from the office addresses only.', on: ['admin', 'admin>bastion', 'bastion'] },
          { text: 'From there the admin goes on to the private server. It accepts port 22 only from the security group of the bastion.', on: ['bastion', 'bastion>server', 'server'], tone: 'ok' },
          { text: 'The price: one more server to patch, keys to look after, and one open port on the internet.', on: ['bastion'], tone: 'bad' },
        ],
      },
      {
        label: 'Session Manager',
        groups: [{ label: 'Private subnet', box: [2.5, 0, 1.4, 1.3] }],
        nodes: [
          { id: 'admin', at: [0, 0.3], label: 'Admin\nwith IAM', icon: 'user' },
          { id: 'ssm', at: [1.2, 0.3], label: 'Systems\nManager', icon: 'gear' },
          { id: 'server', at: [2.7, 0.3], label: 'Private\nserver', icon: 'server' },
        ],
        edges: [['admin>ssm'], ['server>ssm', 'outbound']],
        steps: [
          { text: 'A small agent on the server opens a connection outwards to Systems Manager. No inbound port is open.', on: ['server', 'server>ssm', 'ssm'] },
          { text: 'The admin signs in with IAM and types commands through that connection.', on: ['admin', 'admin>ssm', 'ssm'] },
          { text: 'No bastion, no SSH keys, and every session can be logged. The exam prefers this when it says "least operational effort" or "no open ports".', on: ['admin', 'ssm', 'server'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const NatPlaces = () => (
  <Flow
    try="Two private servers in two AZs download updates. Go to the last step and lose an AZ."
    modes={[
      {
        label: 'One NAT gateway',
        groups: [{ label: 'AZ a', box: [0, 0, 2.6, 1.15] }, { label: 'AZ b', box: [0, 1.15, 2.6, 1.2] }],
        nodes: [
          { id: 'a', at: [0, 0.18], label: 'Server a', icon: 'server' },
          { id: 'b', at: [0, 1.35], label: 'Server b', icon: 'server' },
          { id: 'nat', at: [1.5, 0.18], label: 'NAT', icon: 'door' },
          { id: 'net', at: [3, 0.75], label: 'Internet', icon: 'globe' },
        ],
        edges: [['a>nat'], ['b>nat'], ['nat>net']],
        steps: [
          { text: 'Both servers send their requests to the same NAT gateway in AZ a. It uses its own public address to go out.', on: ['a', 'b', 'a>nat', 'b>nat', 'nat', 'nat>net', 'net'] },
          { text: 'AZ a fails, and the NAT gateway with it. Server b is healthy, but has lost its way out.', on: ['b', 'net'], off: ['a', 'nat', 'b>nat'], tone: 'bad' },
        ],
      },
      {
        label: 'One in each AZ',
        groups: [{ label: 'AZ a', box: [0, 0, 2.6, 1.15] }, { label: 'AZ b', box: [0, 1.15, 2.6, 1.2] }],
        nodes: [
          { id: 'a', at: [0, 0.18], label: 'Server a', icon: 'server' },
          { id: 'b', at: [0, 1.35], label: 'Server b', icon: 'server' },
          { id: 'na', at: [1.5, 0.18], label: 'NAT a', icon: 'door' },
          { id: 'nb', at: [1.5, 1.35], label: 'NAT b', icon: 'door' },
          { id: 'net', at: [3, 0.75], label: 'Internet', icon: 'globe' },
        ],
        edges: [['a>na'], ['b>nb'], ['na>net'], ['nb>net']],
        steps: [
          { text: 'Each private subnet has its own route table that points to the NAT gateway in its own AZ.', on: ['a', 'b', 'na', 'nb', 'a>na', 'b>nb', 'na>net', 'nb>net', 'net'] },
          { text: 'AZ a fails. Server b does not notice. Nobody in AZ a needs a NAT gateway any more, so no failover is necessary.', on: ['b', 'b>nb', 'nb', 'nb>net', 'net'], off: ['a', 'na'], tone: 'ok' },
        ],
      },
      {
        label: 'Regional NAT',
        groups: [{ label: 'AZ a', box: [0, 0, 1.2, 1.15] }, { label: 'AZ b', box: [0, 1.15, 1.2, 1.2] }],
        nodes: [
          { id: 'a', at: [0, 0.18], label: 'Server a', icon: 'server' },
          { id: 'b', at: [0, 1.35], label: 'Server b', icon: 'server' },
          { id: 'nat', at: [1.7, 0.75], label: 'Regional\nNAT', icon: 'door' },
          { id: 'net', at: [3, 0.75], label: 'Internet', icon: 'globe' },
        ],
        edges: [['a>nat'], ['b>nat'], ['nat>net']],
        steps: [
          { text: 'New since late 2025: one NAT gateway for the whole VPC. It needs no public subnet and has its own route to the internet gateway.', on: ['a', 'b', 'a>nat', 'b>nat', 'nat', 'nat>net', 'net'] },
          { text: 'It spreads over the AZs where you have servers. If AZ a fails, the part in AZ b goes on. You keep a single route.', on: ['b', 'b>nat', 'nat', 'nat>net', 'net'], off: ['a'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WayOut = () => (
  <RuleOut
    try="Switch on what the question demands. Which way out is left?"
    needs={[
      { id: 'private', label: 'No connections from outside', on: true },
      { id: 'managed', label: 'Least administration' },
      { id: 'v4', label: 'IPv4 traffic to the internet' },
      { id: 'v6', label: 'IPv6 traffic to the internet' },
      { id: 'forward', label: 'Also port forwarding or bastion' },
      { id: 's3', label: 'Only S3, no internet at all' },
    ]}
    options={[
      { name: 'Internet gateway', note: 'Opens both ways', fails: { private: 'opens both ways', forward: 'does not forward ports', s3: 'uses public addresses' } },
      { name: 'NAT gateway', note: 'Managed, IPv4, out only', fails: { v6: 'made for IPv4', forward: 'cannot forward ports or be a bastion', s3: 'gives full internet access' } },
      { name: 'NAT instance', note: 'Your own server, IPv4', fails: { managed: 'you patch and replace it', v6: 'made for IPv4', s3: 'gives full internet access' } },
      { name: 'Egress-only internet gateway', note: 'IPv6, out only', fails: { v4: 'made for IPv6', forward: 'does not forward ports', s3: 'gives full internet access' } },
      { name: 'Gateway endpoint', note: 'S3 and DynamoDB only, free', fails: { v4: 'not a way to the internet', v6: 'not a way to the internet', forward: 'does not forward ports' } },
    ]}
  />
)

export const BackDoors = () => (
  <Flow
    try="A private server reads files from S3. Compare the three ways."
    choose="Way to S3"
    modes={[
      {
        label: 'NAT gateway',
        groups: [{ label: 'VPC', box: [0, 0, 2.86, 1.4] }],
        nodes: [
          { id: 'server', at: [0, 0.35], label: 'Private\nserver', icon: 'server' },
          { id: 'nat', at: [1, 0.35], label: 'NAT', icon: 'door' },
          { id: 'igw', at: [2, 0.35], label: 'Internet\ngateway', icon: 'gate' },
          { id: 's3', at: [3, 0.35], label: 'S3', icon: 'bucket' },
        ],
        edges: [['server>nat'], ['nat>igw'], ['igw>s3']],
        steps: [
          { text: 'The request walks through the whole neighbourhood and out of the main gate to the public address of S3.', on: ['server', 'server>nat', 'nat', 'nat>igw', 'igw', 'igw>s3', 's3'] },
          { text: 'It works, but you pay the NAT gateway per hour and for each GB. For large files this is the expensive way.', on: ['nat'], tone: 'bad' },
        ],
      },
      {
        label: 'Gateway endpoint',
        groups: [{ label: 'VPC', box: [0, 0, 2.86, 1.4] }],
        nodes: [
          { id: 'server', at: [0, 0.35], label: 'Private\nserver', icon: 'server' },
          { id: 'gw', at: [2, 0.35], label: 'Gateway\nendpoint', icon: 'signpost' },
          { id: 's3', at: [3, 0.35], label: 'S3 or\nDynamoDB', icon: 'bucket' },
        ],
        edges: [['server>gw', 'route table'], ['gw>s3']],
        steps: [
          { text: 'You create the endpoint and add it to the route table of the private subnet. That is a new sign: "S3 this way".', on: ['server', 'server>gw', 'gw'] },
          { text: 'The traffic stays inside AWS and costs nothing. Only S3 and DynamoDB have this kind of door.', on: ['server', 'server>gw', 'gw', 'gw>s3', 's3'], tone: 'ok' },
        ],
      },
      {
        label: 'Interface endpoint',
        groups: [{ label: 'VPC', box: [1.1, 0, 1.76, 2.4] }],
        nodes: [
          { id: 'office', at: [0, 0.35], label: 'Office\nserver', icon: 'building' },
          { id: 'server', at: [1.2, 1.35], label: 'Private\nserver', icon: 'server' },
          { id: 'eni', at: [2, 0.35], label: 'Interface\nendpoint', icon: 'door' },
          { id: 's3', at: [3, 0.35], label: 'Most AWS\nservices', icon: 'cloud' },
        ],
        edges: [['office>eni', 'VPN or DX'], ['server>eni'], ['eni>s3']],
        steps: [
          { text: 'The endpoint is a network card with a private address in your subnet, for example 10.0.1.20. A security group guards it.', on: ['server', 'server>eni', 'eni', 'eni>s3', 's3'] },
          { text: 'It has a normal private address, so the office can use it over VPN or Direct Connect. The gateway endpoint cannot do that.', on: ['office', 'office>eni', 'eni', 'eni>s3', 's3'], tone: 'ok' },
          { text: 'You pay per hour in each AZ and for each GB. Use it for services other than S3 and DynamoDB, or for access from outside the VPC.', on: ['eni'] },
        ],
      },
    ]}
  />
)

export const WhichDoor = () => (
  <Chooser
    try="Which back door? Answer as if you read it in a question."
    start="what"
    tree={{
      what: { ask: 'What must be reached privately?', options: [{ label: 'S3 or DynamoDB', go: 'where' }, { label: 'Another AWS service, such as SQS or Systems Manager', go: 'iface' }, { label: 'A service that we offer to other companies', go: 'link' }, { label: 'A whole other VPC', go: 'peer' }] },
      where: { ask: 'Where does the request start?', options: [{ label: 'Inside the VPC', go: 'gw' }, { label: 'In the office, or in a VPC in another Region', go: 's3iface' }] },
      gw: { answer: 'Gateway endpoint', why: 'Free. Remember to add it to the route tables.', clue: 'private subnet, S3 or DynamoDB, most cost-effective' },
      s3iface: { answer: 'Interface endpoint', why: 'S3 offers both kinds. Only this one has a private address that others can reach.', clue: 'on-premises, Direct Connect, private access to S3' },
      iface: { answer: 'Interface endpoint', why: 'A private address in your subnet, guarded by a security group. You pay per hour and per GB.', clue: 'must not travel over the internet, no NAT gateway' },
      link: { answer: 'PrivateLink endpoint service', why: 'Put a Network Load Balancer in front of your service. Each customer creates an interface endpoint to it.', clue: 'many customer VPCs, overlapping CIDR blocks, only one application' },
      peer: { answer: 'VPC peering or Transit Gateway', why: 'Endpoints open one service. For whole networks, use a path or the roundabout, at stops 9 and 12.', clue: 'full network access between VPCs' },
    }}
  />
)

export const VanTrip = () => (
  <Flow
    try="Follow the armoured van from the office to your VPC."
    choose="Offices"
    modes={[
      {
        label: 'One office',
        nodes: [
          { id: 'office', at: [0, 0.2], label: 'Office\nserver', icon: 'building' },
          { id: 'cgw', at: [1, 0.2], label: 'Customer\ngateway', icon: 'gate' },
          { id: 'vgw', at: [2.1, 0.2], label: 'Virtual\nprivate gw', icon: 'gate' },
          { id: 'server', at: [3.1, 0.2], label: 'Private\nserver', icon: 'server' },
        ],
        groups: [{ label: 'VPC', box: [1.8, -0.05, 2.15, 1.35] }],
        edges: [['office>cgw'], ['cgw>vgw', '2 tunnels'], ['vgw>server']],
        steps: [
          { text: 'The data goes to the customer gateway: a device in the office with a public address.', on: ['office', 'office>cgw', 'cgw'] },
          { text: 'There it is encrypted and sent over the public internet, in two tunnels for safety.', on: ['cgw', 'cgw>vgw', 'vgw'] },
          { text: 'The virtual private gateway unpacks it and delivers it to the private server.', on: ['vgw', 'vgw>server', 'server'] },
          { text: 'The answer gets lost. The route table does not know the office yet. Turn on route propagation, and it learns the way by itself.', on: ['server'], off: ['vgw>server'], tone: 'bad' },
        ],
      },
      {
        label: 'Many offices: CloudHub',
        nodes: [
          { id: 'a', at: [0, 0], label: 'Office a', icon: 'building' },
          { id: 'b', at: [0, 1.05], label: 'Office b', icon: 'building' },
          { id: 'c', at: [0, 2.1], label: 'Office c', icon: 'building' },
          { id: 'vgw', at: [1.8, 1.05], label: 'Virtual\nprivate gw', icon: 'gate' },
          { id: 'server', at: [3, 1.05], label: 'VPC', icon: 'server' },
        ],
        edges: [['a>vgw', 'VPN'], ['b>vgw', 'VPN'], ['c>vgw', 'VPN'], ['vgw>server']],
        steps: [
          { text: 'Every office has its own VPN to the same virtual private gateway.', on: ['a', 'b', 'c', 'a>vgw', 'b>vgw', 'c>vgw', 'vgw', 'vgw>server', 'server'] },
          { text: 'With dynamic routing, the gateway also passes data from office a to office c. It is a hub for all offices, cheap and quick to set up.', on: ['a', 'a>vgw', 'vgw', 'c>vgw', 'c'], tone: 'ok' },
          { text: 'It is still VPN. All of this travels over the internet, encrypted, at changing speed.', on: ['a>vgw', 'b>vgw', 'c>vgw'] },
        ],
      },
    ]}
  />
)

export const OfficeLine = () => (
  <RuleOut
    try="The office needs a connection to AWS. Add the needs from the question."
    needs={[
      { id: 'soon', label: 'Ready this week' },
      { id: 'steady', label: 'Steady speed, not over the internet' },
      { id: 'crypt', label: 'Encrypted with IPsec' },
      { id: 'fail', label: 'Must survive a broken line' },
      { id: 'cheap', label: 'Cheapest possible backup' },
    ]}
    options={[
      { name: 'Site-to-Site VPN', note: 'Encrypted, over the internet, ready in hours. Set up a second one as a spare.', fails: { steady: 'the internet decides the speed' } },
      { name: 'Direct Connect, one line', note: 'Private and steady', fails: { soon: 'often takes over a month', crypt: 'not encrypted by itself', fail: 'single point of failure', cheap: 'it has no backup' } },
      { name: 'VPN over Direct Connect', note: 'Private, steady and encrypted', fails: { soon: 'the line often takes over a month', fail: 'still one line', cheap: 'it has no backup' } },
      { name: 'Direct Connect + VPN as backup', note: 'Steady, with a cheap spare', fails: { soon: 'the line often takes over a month', crypt: 'the main line is not encrypted' } },
      { name: 'Two Direct Connect lines', note: 'Steady, with an equal spare', fails: { soon: 'lines often take over a month', crypt: 'not encrypted by itself', cheap: 'the second line is expensive' } },
    ]}
  />
)

export const Tracks = () => (
  <Flow
    try="One railway line, three kinds of destination."
    choose="Destination"
    modes={[
      {
        label: 'One VPC',
        nodes: [
          { id: 'office', at: [0, 0.2], label: 'Office', icon: 'building' },
          { id: 'dx', at: [1, 0.2], label: 'DX location', icon: 'gate' },
          { id: 'vgw', at: [2.1, 0.2], label: 'Virtual\nprivate gw', icon: 'gate' },
          { id: 'vpc', at: [3.1, 0.2], label: 'Private\nserver', icon: 'server' },
        ],
        edges: [['office>dx'], ['dx>vgw', 'private VIF'], ['vgw>vpc']],
        steps: [
          { text: 'The line goes from the office to a Direct Connect location, a building where your provider meets AWS.', on: ['office', 'office>dx', 'dx'] },
          { text: 'A private virtual interface (VIF) continues to the virtual private gateway of your VPC. You reach servers at their private addresses.', on: ['dx', 'dx>vgw', 'vgw', 'vgw>vpc', 'vpc'], tone: 'ok' },
        ],
      },
      {
        label: 'S3 and public services',
        nodes: [
          { id: 'office', at: [0, 0.2], label: 'Office', icon: 'building' },
          { id: 'dx', at: [1.2, 0.2], label: 'DX location', icon: 'gate' },
          { id: 's3', at: [3, 0.2], label: 'Amazon S3', icon: 'bucket' },
        ],
        edges: [['office>dx'], ['dx>s3', 'public VIF']],
        steps: [
          { text: 'The same line can also carry a public virtual interface. It leads to the public addresses of AWS services.', on: ['office', 'office>dx', 'dx', 'dx>s3', 's3'], tone: 'ok' },
          { text: 'Private servers cannot be reached this way. For those you need the private interface next to it.', on: ['dx>s3'] },
        ],
      },
      {
        label: 'Many Regions',
        nodes: [
          { id: 'office', at: [0, 1.05], label: 'Office', icon: 'building' },
          { id: 'dx', at: [1, 1.05], label: 'DX location', icon: 'gate' },
          { id: 'dxgw', at: [2, 1.05], label: 'DX gateway', icon: 'balancer' },
          { id: 'fra', at: [3, 0], label: 'Frankfurt', icon: 'server' },
          { id: 'irl', at: [3, 1.05], label: 'Ireland', icon: 'server' },
          { id: 'syd', at: [3, 2.1], label: 'Sydney', icon: 'server' },
        ],
        edges: [['office>dx'], ['dx>dxgw'], ['dxgw>fra'], ['dxgw>irl'], ['dxgw>syd']],
        steps: [
          { text: 'A Direct Connect gateway is global. One line, one private interface, and VPCs in many Regions.', on: ['office', 'dx', 'dxgw', 'fra', 'irl', 'syd', 'office>dx', 'dx>dxgw', 'dxgw>fra', 'dxgw>irl', 'dxgw>syd'], tone: 'ok' },
          { text: 'It connects the office to each VPC, but not the VPCs to each other. Frankfurt cannot reach Sydney through it. For that you need VPC peering, or a Transit Gateway in each Region.', on: ['dxgw>fra', 'dxgw>syd', 'fra', 'syd'], tone: 'bad' },
        ],
      },
    ]}
  />
)

export const WhichLink = () => (
  <Chooser
    try="What must be connected? Walk to the right answer."
    start="what"
    tree={{
      what: { ask: 'What do you want to connect?', options: [{ label: 'VPCs with each other', go: 'many' }, { label: 'The office with AWS', go: 'office' }, { label: 'Only one service, not the network', go: 'link' }] },
      many: { ask: 'How many networks?', options: [{ label: 'Two or three VPCs', go: 'peer' }, { label: 'Many VPCs, or VPCs and the office', go: 'tgw' }] },
      office: { ask: 'What does the question stress?', options: [{ label: 'Quick, cheap, encrypted', go: 'vpn' }, { label: 'Steady speed, large data, private line', go: 'dx' }, { label: 'VPN with more than 1.25 Gbps', go: 'ecmp' }] },
      peer: { answer: 'VPC peering', why: 'No hourly fee and simple. Every pair needs its own connection.', clue: 'two VPCs, private, lowest cost' },
      tgw: { answer: 'Transit Gateway', why: 'One hub for all. Traffic may pass through, and route tables decide who reaches whom.', clue: 'hundreds of VPCs, transitive, simplify, hub and spoke' },
      vpn: { answer: 'Site-to-Site VPN', why: 'Uses the internet line you already have.', clue: 'quickly, encrypted, low cost' },
      dx: { answer: 'Direct Connect', why: 'Private line. Plan more than a month. Add a VPN for encryption or as a backup.', clue: 'consistent, dedicated, not over the internet' },
      ecmp: { answer: 'Transit Gateway with ECMP', why: 'Several VPN connections work at the same time. A virtual private gateway cannot do this.', clue: 'increase VPN bandwidth, equal-cost multi-path' },
      link: { answer: 'PrivateLink', why: 'Opens one application through a private address. The networks stay separate, so overlapping blocks do not matter.', clue: 'expose a service to many VPCs' },
    }}
  />
)

export const QueryTrip = () => (
  <Flow
    try="A report needs 100 MB of raw data, and the result is 50 KB. Where should the application run?"
    choose="The application runs"
    modes={[
      {
        label: 'In the office',
        groups: [{ label: 'AWS', box: [0, 0, 1.4, 1.4] }],
        nodes: [
          { id: 'db', at: [0.2, 0.35], label: 'Database', icon: 'database' },
          { id: 'app', at: [2, 0.35], label: 'App', icon: 'gear' },
          { id: 'user', at: [3, 0.35], label: 'Reader', icon: 'user' },
        ],
        edges: [['db>app', '100 MB out'], ['app>user', '50 KB']],
        steps: [
          { text: 'For every report, 100 MB leave AWS. You pay the outbound price for all of it.', on: ['db', 'db>app', 'app'], tone: 'bad' },
          { text: 'The application throws almost everything away and shows 50 KB.', on: ['app', 'app>user', 'user'] },
        ],
      },
      {
        label: 'In AWS',
        groups: [{ label: 'AWS', box: [0, 0, 2.4, 1.4] }],
        nodes: [
          { id: 'db', at: [0.2, 0.35], label: 'Database', icon: 'database' },
          { id: 'app', at: [1.3, 0.35], label: 'App', icon: 'gear' },
          { id: 'user', at: [3, 0.35], label: 'Reader', icon: 'user' },
        ],
        edges: [['db>app', '100 MB'], ['app>user', '50 KB out']],
        steps: [
          { text: 'The 100 MB travel inside the same AZ over private addresses. That is free.', on: ['db', 'db>app', 'app'], tone: 'ok' },
          { text: 'Only the 50 KB result passes the toll booth. That is 2,000 times less data to pay for.', on: ['app', 'app>user', 'user'], tone: 'ok' },
        ],
      },
    ]}
  />
)
