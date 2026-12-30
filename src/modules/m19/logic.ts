/* The network rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Addresses ----------
export const ipToInt = (ip: string) => ip.split('.').reduce((n, part) => n * 256 + Number(part), 0)
export const intToIp = (n: number) => [16777216, 65536, 256, 1].map((d) => Math.floor(n / d) % 256).join('.')

/** The block that a base address and a prefix length describe. */
export function block(ip: string, prefix: number) {
  const size = 2 ** (32 - prefix)
  const first = Math.floor(ipToInt(ip) / size) * size
  return { size, first: intToIp(first), last: intToIp(first + size - 1) }
}

/** AWS keeps the first four addresses and the last one in every subnet. */
export const RESERVED = 5
export const usable = (prefix: number) => Math.max(0, 2 ** (32 - prefix) - RESERVED)

/** The five reserved addresses of a subnet, in order. */
export function reserved(ip: string, prefix: number) {
  const b = block(ip, prefix)
  const first = ipToInt(b.first)
  return [first, first + 1, first + 2, first + 3, first + b.size - 1].map(intToIp)
}

/** Longest prefix (smallest subnet) that holds this many servers. AWS allows /28 to /16. */
export function smallestSubnet(servers: number): number | null {
  for (let prefix = 28; prefix >= 16; prefix--) if (usable(prefix) >= servers) return prefix
  return null
}

export function contains(cidr: string, ip: string) {
  const [base, prefix] = cidr.split('/')
  const b = block(base, Number(prefix))
  const n = ipToInt(ip)
  return n >= ipToInt(b.first) && n <= ipToInt(b.last)
}

export function overlaps(a: string, b: string) {
  const [first, second] = [a, b].map((c) => { const [ip, p] = c.split('/'); return block(ip, Number(p)) })
  return ipToInt(first.first) <= ipToInt(second.last) && ipToInt(second.first) <= ipToInt(first.last)
}

// ---------- Route tables ----------
export interface Route { cidr: string; target: string }

/** The most specific matching route wins, whatever its place in the table. */
export function pickRoute(routes: Route[], ip: string): Route | null {
  const hits = routes.filter((r) => contains(r.cidr, ip))
  return hits.length ? hits.reduce((a, b) => (Number(b.cidr.split('/')[1]) > Number(a.cidr.split('/')[1]) ? b : a)) : null
}

// ---------- Network ACL ----------
export interface NaclRule { number: number; action: 'ALLOW' | 'DENY'; cidr: string }

/** Rules are read from the lowest number. The first match decides. No match is a deny. */
export function readNacl(rules: NaclRule[], ip: string): { action: 'ALLOW' | 'DENY'; by: number | null } {
  const hit = [...rules].sort((a, b) => a.number - b.number).find((r) => contains(r.cidr, ip))
  return hit ? { action: hit.action, by: hit.number } : { action: 'DENY', by: null }
}

// ---------- One connection through the NACL and the security group ----------
export interface Rulebook {
  /** Security group: port 443 in, everything out. */
  sgIn: boolean
  sgOut: boolean
  /** Network ACL: port 443 and the ephemeral ports, each way. */
  naclIn443: boolean
  naclInEph: boolean
  naclOut443: boolean
  naclOutEph: boolean
}
export type Direction = 'in' | 'out'
export interface Gate { leg: 'request' | 'reply'; guard: 'NACL' | 'SG'; way: 'inbound' | 'outbound'; port: string; state: 'pass' | 'auto' | 'stop' | 'unseen' }

export const EPHEMERAL = '50105'

/** in: a visitor opens the web server. out: the server downloads an update. */
export function walk(direction: Direction, r: Rulebook): { gates: Gate[]; ok: boolean } {
  const plan: (Omit<Gate, 'state'> & { open: boolean; auto?: boolean })[] = direction === 'in'
    ? [
        { leg: 'request', guard: 'NACL', way: 'inbound', port: '443', open: r.naclIn443 },
        { leg: 'request', guard: 'SG', way: 'inbound', port: '443', open: r.sgIn },
        { leg: 'reply', guard: 'SG', way: 'outbound', port: EPHEMERAL, open: true, auto: true },
        { leg: 'reply', guard: 'NACL', way: 'outbound', port: EPHEMERAL, open: r.naclOutEph },
      ]
    : [
        { leg: 'request', guard: 'SG', way: 'outbound', port: '443', open: r.sgOut },
        { leg: 'request', guard: 'NACL', way: 'outbound', port: '443', open: r.naclOut443 },
        { leg: 'reply', guard: 'NACL', way: 'inbound', port: EPHEMERAL, open: r.naclInEph },
        { leg: 'reply', guard: 'SG', way: 'inbound', port: EPHEMERAL, open: true, auto: true },
      ]
  let stopped = false
  const gates = plan.map(({ open, auto, ...g }): Gate => {
    if (stopped) return { ...g, state: 'unseen' }
    if (!open) { stopped = true; return { ...g, state: 'stop' } }
    return { ...g, state: auto ? 'auto' : 'pass' }
  })
  return { gates, ok: !stopped }
}

// ---------- Reaching the internet ----------
export const PATH_PARTS = ['gateway', 'route', 'address', 'rules'] as const
export type PathPart = (typeof PATH_PARTS)[number]
export const firstMissing = (has: Record<PathPart, boolean>): PathPart | null => PATH_PARTS.find((p) => !has[p]) ?? null

// ---------- Peering ----------
export type Pair = 'AB' | 'BC' | 'AC'
/** Peering is not transitive, so only a direct connection counts. */
export const canTalk = (links: Pair[], from: string, to: string) => links.includes([from, to].sort().join('') as Pair)

// ---------- Hub or full mesh ----------
export const meshLinks = (n: number) => (n * (n - 1)) / 2

/** Best case for standard tunnels of 1.25 Gbps, two in each VPN connection. */
export const vpnSpeed = (connections: number, end: 'vgw' | 'tgw') => (end === 'vgw' ? 1.25 : connections * 2.5)

// ---------- Direct Connect resiliency ----------
export type DxDesign = 'single' | 'high' | 'max' | 'backup'
export interface Break { device1: boolean; site1: boolean; device3: boolean }

/** Links as [location, device]. Devices 1 and 2 stand in location 1, 3 and 4 in location 2. */
export const DX_LINKS: Record<DxDesign, [number, number][]> = {
  single: [[1, 1]],
  high: [[1, 1], [2, 3]],
  max: [[1, 1], [1, 2], [2, 3], [2, 4]],
  backup: [[1, 1]],
}
export function dxAlive(design: DxDesign, broken: Break) {
  const links = DX_LINKS[design].filter(([site, device]) => !(broken.site1 && site === 1) && !(broken.device1 && device === 1) && !(broken.device3 && device === 3))
  return { links, vpn: design === 'backup' && links.length === 0 }
}

// ---------- IPv4 and IPv6 doors ----------
export type Family = 'IPv4' | 'IPv6'
export type Door = 'igw' | 'nat' | 'eigw'
export function throughDoor(family: Family, door: Door, starter: 'server' | 'internet'): { ok: boolean; why: string } {
  if (door === 'igw') return { ok: true, why: `The internet gateway opens both ways for ${family}.${family === 'IPv4' ? ' The server also needs a public IPv4 address.' : ''} A security group still decides who is let in.` }
  if (door === 'nat' && family === 'IPv6') return { ok: false, why: 'This is not the door for IPv6 traffic. Its job is to swap private IPv4 addresses for a public one.' }
  if (door === 'eigw' && family === 'IPv4') return { ok: false, why: 'The egress-only gateway works for IPv6 only. For IPv4 use a NAT gateway.' }
  if (starter === 'internet') return { ok: false, why: 'This door opens from the inside only. Replies come back, but nobody outside can start a connection.' }
  return { ok: true, why: door === 'nat' ? 'The NAT gateway sends the request with its own public address and passes the reply back.' : 'The server keeps its own IPv6 address. No translation is needed. Replies come back.' }
}
