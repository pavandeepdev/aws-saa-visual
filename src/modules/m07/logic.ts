/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Three stories: each step has a pain, one good next move and one tempting wrong move ----------
export interface Site {
  entrance: 'direct' | 'dns' | 'alb'
  /** Number of servers in each zone. */
  zones: number[]
  big?: boolean
  asg?: boolean
  committed?: boolean
  session?: boolean
  cache?: boolean
  db?: 'local' | 'one' | 'multi'
  files?: 'ebs' | 'efs'
  chained?: boolean
  dark?: number
}
export interface Move {
  text: string
  why: string
  ok?: boolean
}
export interface Step {
  name: string
  site: Site
  now: string
  /** What hurts. The last step has none. */
  pain?: string
  moves?: Move[]
}

export const pageStory: Step[] = [
  {
    name: 'One server',
    site: { entrance: 'direct', zones: [1] },
    now: 'One small instance with an Elastic IP. Cheap and simple.',
    pain: 'At noon the page is slow. A stop of a few minutes is acceptable today.',
    moves: [
      { text: 'Spread servers over three zones', why: 'You will need this later. For a small page that may stop for a moment it is more than the problem asks for.' },
      { text: 'Stop the instance and choose a bigger type', ok: true, why: 'Vertical scaling. The page closes while the size changes.' },
    ],
  },
  {
    name: 'A bigger server',
    site: { entrance: 'direct', zones: [1], big: true },
    now: 'More visitors fit on one bigger instance.',
    pain: 'Even the biggest size is full at noon, and each change closes the page.',
    moves: [
      { text: 'Run three servers of a normal size', ok: true, why: 'Horizontal scaling. The page is stateless, so any server can answer.' },
      { text: 'Give the server a second Elastic IP', why: 'Two addresses lead to the same busy server.' },
    ],
  },
  {
    name: 'Three servers',
    site: { entrance: 'direct', zones: [3] },
    now: 'Three instances, each with its own Elastic IP.',
    pain: 'Visitors would have to know three addresses.',
    moves: [
      { text: 'Print all three addresses on the poster', why: 'Visitors do not choose servers. When a server changes, all posters are wrong.' },
      { text: 'Use one name in Route 53 with A records', ok: true, why: 'Visitors know one name. DNS gives them an address.' },
    ],
  },
  {
    name: 'One name in DNS',
    site: { entrance: 'dns', zones: [2] },
    now: 'Route 53 gives out the addresses. The TTL is one hour. One server was just removed.',
    pain: 'Some visitors still go to the server that is gone, for up to one hour.',
    moves: [
      { text: 'Load balancer, health checks and private servers', ok: true, why: 'The entrance never changes. An Alias record points to it.' },
      { text: 'Set the TTL to one minute', why: 'The gap gets shorter, but it does not close. The DNS servers also get many more questions.' },
    ],
  },
  {
    name: 'A load balancer',
    site: { entrance: 'alb', zones: [3] },
    now: 'Visitors reach only healthy servers. The servers are private.',
    pain: 'At noon there are too few servers, at night too many. You start and stop each one by hand.',
    moves: [
      { text: 'Always run the number you need at noon', why: 'It works, but you pay for idle servers all night, and nobody replaces a broken one.' },
      { text: 'Put the servers in an Auto Scaling group', ok: true, why: 'It adds, removes and replaces servers by itself.' },
    ],
  },
  {
    name: 'Auto Scaling',
    site: { entrance: 'alb', zones: [3], asg: true, dark: 0 },
    now: 'The number of servers follows the visitors.',
    pain: 'All servers are in one Availability Zone, and today it loses power.',
    moves: [
      { text: 'Spread the group and the load balancer over three zones', ok: true, why: 'When one zone is dark, the others keep working.' },
      { text: 'Raise the maximum size of the group', why: 'More servers in the same dark zone do not help.' },
    ],
  },
  {
    name: 'Several zones',
    site: { entrance: 'alb', zones: [1, 1, 1], asg: true },
    now: 'Highly available: any one zone may fail.',
    pain: 'The bill. The minimum number of servers runs all year at the full price.',
    moves: [
      { text: 'Use Spot Instances for all servers', why: 'Cheap, but AWS can take them back at short notice. Then the page could stop.' },
      { text: 'Commit to the minimum with a Savings Plan or Reserved Instances', ok: true, why: 'The part that always runs gets the discount. The peaks stay On-Demand.' },
    ],
  },
  {
    name: 'A fair price',
    site: { entrance: 'alb', zones: [1, 1, 1], asg: true, committed: true },
    now: 'One name, one entrance, healthy servers only, automatic size, three zones, lower price. This is the standard answer for a stateless website.',
  },
]

export const shopStory: Step[] = [
  {
    name: 'Baskets on the servers',
    site: { entrance: 'alb', zones: [1, 1], asg: true },
    now: 'The web shop starts with the design of the page before. Each server keeps baskets in its own memory.',
    pain: 'The next click goes to another server, and the basket is empty. Baskets must also survive the loss of a server.',
    moves: [
      { text: 'Turn on sticky sessions', why: 'The basket stays for now, but it is lost when that server is removed.' },
      { text: 'Keep the sessions in ElastiCache, and only an ID in the cookie', ok: true, why: 'Every server finds every basket. The web tier is stateless again.' },
    ],
  },
  {
    name: 'Shared sessions',
    site: { entrance: 'alb', zones: [1, 1], asg: true, session: true },
    now: 'Any server can serve any customer.',
    pain: 'Customers type their address again for each order. Addresses and orders must be kept for years.',
    moves: [
      { text: 'Store them in Amazon RDS', ok: true, why: 'Orders and customers belong together in tables. A relational database keeps them safe.' },
      { text: 'Store them in the same cache', why: 'A cache is fast but not made to be the only place for data that must last.' },
    ],
  },
  {
    name: 'A database',
    site: { entrance: 'alb', zones: [1, 1], asg: true, session: true, db: 'one' },
    now: 'Customers and orders are in RDS.',
    pain: 'Thousands of visitors look at the same few kites. The database is busy with the same question.',
    moves: [
      { text: 'Turn on Multi-AZ to share the reading', why: 'The standby of an RDS instance does not answer reads. It waits for a failure.' },
      { text: 'Look in ElastiCache first, ask the database only if needed', ok: true, why: 'Lazy loading. A read replica is the other good way, best when the questions are all different.' },
    ],
  },
  {
    name: 'A cache in front',
    site: { entrance: 'alb', zones: [1, 1], asg: true, session: true, cache: true, db: 'one', dark: 0 },
    now: 'Popular pages come from memory.',
    pain: 'Zone A fails. The servers in Zone B still run, but the only database was in Zone A.',
    moves: [
      { text: 'Add more servers in Zone B', why: 'The servers are not the problem. Without the database there are no orders.' },
      { text: 'Turn on Multi-AZ for the database and the cache', ok: true, why: 'A standby in another zone takes over. Now each layer survives.' },
    ],
  },
  {
    name: 'Every layer in two zones',
    site: { entrance: 'alb', zones: [1, 1], asg: true, session: true, cache: true, db: 'multi' },
    now: 'Entrance, servers, cache and database all survive the loss of one zone.',
    pain: 'An audit finds that any machine in the VPC can try to connect to the database.',
    moves: [
      { text: 'Allow the database port only from the security group of the servers', ok: true, why: 'Each layer trusts only the layer in front of it.' },
      { text: 'Allow the private IP addresses of the servers one by one', why: 'The Auto Scaling group changes the servers all day. The list is wrong after the first change.' },
    ],
  },
  {
    name: 'Locked doors',
    site: { entrance: 'alb', zones: [1, 1], asg: true, session: true, cache: true, db: 'multi', chained: true },
    now: 'This is the three-tier design. Learn it by heart: load balancer, servers in a group, cache and database, all in several zones, each door locked behind the other.',
  },
]

export const blogStory: Step[] = [
  {
    name: 'All on one server',
    site: { entrance: 'direct', zones: [1], db: 'local', files: 'ebs' },
    now: 'Blog software, MySQL and pictures are on one instance with one EBS volume.',
    pain: 'The texts would be lost with this server, and a second server could not share them. The software speaks MySQL.',
    moves: [
      { text: 'Move the texts to Aurora MySQL', ok: true, why: 'Compatible with MySQL, copies in three zones, replicas for readers.' },
      { text: 'Move the texts to DynamoDB', why: 'It is not a MySQL database. The software would have to be written again.' },
    ],
  },
  {
    name: 'Texts in Aurora',
    site: { entrance: 'direct', zones: [1], db: 'multi', files: 'ebs' },
    now: 'The texts are safe. The pictures are still on the EBS volume.',
    pain: 'Many more readers arrive, and one server in one zone is a risk.',
    moves: [
      { text: 'Attach the EBS volume to a server in Zone B', why: 'An EBS volume cannot leave its zone.' },
      { text: 'Load balancer and servers in two zones', ok: true, why: 'Good for the readers. But watch the pictures.' },
    ],
  },
  {
    name: 'Two servers, two disks',
    site: { entrance: 'alb', zones: [1, 1], asg: true, db: 'multi', files: 'ebs' },
    now: 'Each server has its own EBS volume.',
    pain: 'A new picture is saved on one disk only. Readers see it on some page loads and miss it on others. The software can only write to a folder.',
    moves: [
      { text: 'Put the folder on Amazon EFS', ok: true, why: 'All servers in all zones see the same folder.' },
      { text: 'Send the pictures to Amazon S3', why: 'Often the best place for pictures, but the software would need a change or an extra plugin. Here it can only write to a folder.' },
    ],
  },
  {
    name: 'One shared folder',
    site: { entrance: 'alb', zones: [1, 1], asg: true, db: 'multi', files: 'efs' },
    now: 'Any server can store and show any picture. The exam answer for a scalable WordPress site: load balancer, Auto Scaling, Aurora MySQL and EFS.',
  },
]

// ---------- Enough servers after losing a zone ----------
/** Smallest even setup that still has `need` servers when one zone is lost. */
export function plan(need: number, zones: number) {
  const each = zones > 1 ? Math.ceil(need / (zones - 1)) : need
  return { each, total: each * zones, left: each * (zones - 1) }
}

// ---------- Commit to the minimum ----------
/** Sample day: servers needed in each hour. */
export const DAY = [2, 2, 2, 2, 2, 2, 2, 4, 5, 7, 9, 10, 10, 9, 8, 7, 7, 6, 5, 4, 2, 2, 2, 2]
/** Sample prices: 1.00 per hour On-Demand, 0.60 with a commitment. A commitment is paid in each hour, used or not. */
export function dayCost(committed: number) {
  const extra = DAY.reduce((s, n) => s + Math.max(0, n - committed), 0)
  const idle = DAY.reduce((s, n) => s + Math.max(0, committed - n), 0)
  return { cost: Math.round((committed * 24 * 0.6 + extra) * 10) / 10, extra, idle }
}

// ---------- The basket ----------
export type Method = 'none' | 'sticky' | 'cookie' | 'store'
export interface Visit {
  method: Method
  /** Which server answers the current click. */
  at: 0 | 1
  /** Baskets in the memory of each server. */
  memory: [number, number]
  /** Basket in the cookie or in the shared store. */
  outside: number
  /** The customer changed the price in the cookie. */
  cheated: boolean
  event: 'start' | 'add' | 'click' | 'fail' | 'cheat'
}
export const newVisit = (method: Method): Visit => ({ method, at: 0, memory: [0, 0], outside: 0, cheated: false, event: 'start' })
const local = (m: Method) => m === 'none' || m === 'sticky'
const other = (at: 0 | 1): 0 | 1 => (at ? 0 : 1)
/** What the customer sees now. */
export const basket = (v: Visit) => (local(v.method) ? v.memory[v.at] : v.outside)
export function addKite(v: Visit): Visit {
  const memory: [number, number] = [...v.memory]
  if (local(v.method)) memory[v.at]++
  return { ...v, memory, outside: local(v.method) ? 0 : v.outside + 1, event: 'add' }
}
export const nextClick = (v: Visit): Visit => ({ ...v, at: v.method === 'sticky' ? v.at : other(v.at), event: 'click' })
/** The server that holds the visit is replaced by a new, empty one. The visitor goes to the other server. */
export function serverFails(v: Visit): Visit {
  const memory: [number, number] = [...v.memory]
  memory[v.at] = 0
  return { ...v, memory, at: other(v.at), event: 'fail' }
}
export const cheat = (v: Visit): Visit => ({ ...v, cheated: v.method === 'cookie' && v.outside > 0, event: 'cheat' })

// ---------- Three doors ----------
export interface Doors {
  app: 'all' | 'alb'
  db: 'vpc' | 'ips' | 'app'
}
/** Who gets in? want: should this work in a good design. */
export function knock({ app, db }: Doors) {
  return [
    { who: 'A visitor opens the shop through the load balancer', want: true, got: true, why: 'The load balancer allows web traffic from everyone.' },
    { who: 'A visitor goes around the load balancer to a server', want: false, got: app === 'all', why: app === 'all' ? 'The rule of the server allows everybody.' : 'The server listens only to the load balancer.' },
    { who: 'A forgotten test machine in the VPC tries the database', want: false, got: db === 'vpc', why: db === 'vpc' ? 'It has an address in the VPC, and that is all the rule asks for.' : 'The rule does not name this machine.' },
    { who: 'A new server from the Auto Scaling group needs the database', want: true, got: db !== 'ips', why: db === 'ips' ? 'It has a new address that is not on your list. Orders fail.' : db === 'app' ? 'It wears the same security group, so it is known at once.' : 'It is in the VPC.' },
  ]
}

// ---------- Pictures on one disk or on a wall ----------
export interface Photos {
  /** For each photo, the server that received it. */
  taken: number[]
  servers: number
  /** Server that answers the current page. */
  at: number
}
export const visible = (p: Photos, shared: boolean) => p.taken.map((s) => shared || s === p.at)

// ---------- Starting a server ----------
export interface Task {
  id: string
  name: string
  seconds: number
  /** Differs per environment or per start, so it must not be baked in. */
  differs?: boolean
}
export const BOOT = 60
/** Sample times. */
export const TASKS: Task[] = [
  { id: 'patch', name: 'Install system updates', seconds: 180 },
  { id: 'install', name: 'Install the web server and libraries', seconds: 420 },
  { id: 'code', name: 'Copy the shop program', seconds: 90 },
  { id: 'address', name: 'Write the database address of this environment', seconds: 10, differs: true },
]
export function launch(inImage: string[]) {
  const seconds = BOOT + TASKS.filter((t) => !inImage.includes(t.id)).reduce((s, t) => s + t.seconds, 0)
  return { seconds, wrong: TASKS.filter((t) => t.differs && inImage.includes(t.id)) }
}

// ---------- Bringing a new version ----------
export type Policy = 'all' | 'rolling' | 'extra' | 'immutable' | 'blue'
export type Srv = 'v1' | 'v2' | 'busy'
export interface Frame {
  main: Srv[]
  /** Servers that exist only for the update. */
  more?: Srv[]
  text: string
}
const f = (main: string, more: string, text: string): Frame => {
  const read = (s: string) => [...s].map((c): Srv => (c === '1' ? 'v1' : c === '2' ? 'v2' : 'busy'))
  return { main: read(main), more: more ? read(more) : undefined, text }
}
export const rollout: Record<Policy, Frame[]> = {
  all: [
    f('1111', '', 'Four servers run version 1.'),
    f('----', '', 'All servers update at the same time. For a moment nobody can answer.'),
    f('2222', '', 'Done, and fast. If version 2 is bad, everybody has it, and you deploy version 1 again.'),
  ],
  rolling: [
    f('1111', '', 'Four servers run version 1. The batch size is two.'),
    f('--11', '', 'The first two servers update. The other two carry all visitors.'),
    f('2211', '', 'Both versions are online at the same time.'),
    f('22--', '', 'The second batch updates. Again only two servers work.'),
    f('2222', '', 'Done without an outage and without extra servers. The way back is another deployment.'),
  ],
  extra: [
    f('1111', '', 'Four servers run version 1. The batch size is two.'),
    f('1111', '--', 'Two extra servers start first.'),
    f('--11', '22', 'Now the old ones update in batches. The extra servers fill the gap.'),
    f('22--', '22', 'There are always four servers at work.'),
    f('2222', '', 'The extra servers are removed. The capacity never dropped. You paid a little more for a short time.'),
  ],
  immutable: [
    f('1111', '', 'Four servers run version 1.'),
    f('1111', '-', 'One new server with version 2 starts beside them, in a second Auto Scaling group.'),
    f('1111', '2222', 'It is healthy, so the other new servers follow. The old servers were never touched.'),
    f('2222', '', 'The old servers are removed. If a health check had failed, only the new ones would have been removed.'),
  ],
  blue: [
    f('1111', '', 'The blue environment runs version 1.'),
    f('1111', '----', 'You create a complete second environment, called green.'),
    f('1111', '2222', 'You test version 2 on its own address. Visitors still use version 1.'),
    f('2222', '1111', 'You swap the addresses of the environments. Visitors move with the DNS change. Swap again to go back.'),
  ],
}
export const working = (x: Frame) => [...x.main, ...(x.more ?? [])].filter((s) => s !== 'busy').length
