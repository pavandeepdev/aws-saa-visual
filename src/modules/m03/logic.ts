/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Addresses ----------
/** Public address after a number of stop and start cycles. An Elastic IP does not change. */
export function publicIp(cycles: number, elastic: boolean): string {
  if (elastic) return '52.18.40.7'
  return ['3.249.11.86', '54.75.190.23', '34.242.8.151', '18.203.66.40', '63.35.120.9'][cycles % 5]
}

// ---------- Placement groups ----------
export type Pattern = 'cluster' | 'spread' | 'partition'
export type Failure = 'none' | 'rack' | 'zone'
export interface Rack { zone: 'a' | 'b'; servers: number; block?: number }

/** Where the servers stand. Two AZs with six racks each. */
export function park(pattern: Pattern): Rack[] {
  const racks: Rack[] = []
  for (const zone of ['a', 'b'] as const) {
    for (let r = 0; r < 6; r++) {
      const servers = pattern === 'cluster' ? (zone === 'a' && r < 2 ? 6 : 0) : pattern === 'spread' ? 1 : 2
      racks.push({ zone, servers, block: pattern === 'partition' ? Math.floor(r / 2) + 1 : undefined })
    }
  }
  return racks
}
export function survivors(racks: Rack[], failure: Failure) {
  const all = racks.reduce((n, r) => n + r.servers, 0)
  const left = racks.reduce((n, r, i) => n + (failure === 'zone' && r.zone === 'a' ? 0 : failure === 'rack' && i === 0 ? 0 : r.servers), 0)
  return { all, left }
}

// ---------- What survives ----------
export type Event = 'reboot' | 'stop' | 'terminate' | 'hardware'
export function survives(event: Event, keepRoot: boolean) {
  return {
    memory: false,
    boot: event === 'reboot',
    root: event !== 'terminate' || keepRoot,
    data: true,
  }
}

// ---------- EBS volume types ----------
export type VolumeType = 'gp3' | 'gp2' | 'io2' | 'st1' | 'sc1'
export interface Fit { type: VolumeType; ok: boolean; why: string }
const n = (v: number) => Math.round(v).toLocaleString('en')

/** Can each type give this many IOPS at this size? */
export function fits(gib: number, iops: number, boot: boolean): Fit[] {
  const gp2 = Math.min(16000, Math.max(100, gib * 3))
  const gp2Size = Math.ceil(iops / 3)
  const gp3 = Math.min(80000, Math.max(3000, gib * 500))
  const io2 = Math.min(256000, gib * 1000)
  const hdd = (type: 'st1' | 'sc1', max: number): Fit =>
    boot ? { type, ok: false, why: 'an HDD cannot be a boot volume' }
      : iops > max ? { type, ok: false, why: `reaches only ${max} IOPS` }
        : gib < 125 ? { type, ok: false, why: 'starts at 125 GiB' }
          : { type, ok: true, why: type === 'st1' ? 'Cheap, for long streams read often' : 'Cheapest, for data rarely read' }
  return [
    iops <= gp3 ? { type: 'gp3', ok: true, why: iops <= 3000 ? 'Up to 3,000 IOPS are included' : `${n(iops - 3000)} extra IOPS, set apart from the size` } : { type: 'gp3', ok: false, why: iops > 80000 ? 'ends at 80,000 IOPS' : `reaches ${n(gp3)} IOPS at this size` },
    iops <= gp2 ? { type: 'gp2', ok: true, why: `3 IOPS per GiB give ${n(gp2)}` } : { type: 'gp2', ok: false, why: iops > 16000 ? 'ends at 16,000 IOPS' : `gives ${n(gp2)} IOPS. You would have to buy ${n(gp2Size)} GiB` },
    iops <= io2 ? { type: 'io2', ok: true, why: iops > gp3 ? 'The only type that is fast enough' : 'Works, but costs more than gp3' } : { type: 'io2', ok: false, why: `reaches ${n(io2)} IOPS at this size` },
    hdd('st1', 500),
    hdd('sc1', 250),
  ]
}
/** The usual exam answer: the cheapest type that fits. */
export function bestVolume(list: Fit[]): VolumeType | null {
  const order: VolumeType[] = ['sc1', 'st1', 'gp3', 'gp2', 'io2']
  return order.find((t) => list.some((f) => f.type === t && f.ok)) ?? null
}

// ---------- Multi-Attach ----------
export function canShare(o: { type: 'gp3' | 'io2'; zones: 1 | 2; servers: number; clusterFs: boolean }): string | null {
  if (o.servers <= 1) return null
  if (o.type !== 'io2') return 'gp3 can be attached to one instance only. Multi-Attach needs io1 or io2.'
  if (o.zones === 2) return 'One server stands in another AZ. A volume never leaves its AZ, even with Multi-Attach.'
  if (o.servers > 16) return 'Sixteen instances are the limit.'
  if (!o.clusterFs) return 'Everything is connected, but XFS and EXT4 do not expect a second writer. The data gets damaged.'
  return null
}

// ---------- EFS lifecycle ----------
export type Shelf = 'Standard' | 'Infrequent Access' | 'Archive'
/** Sample prices, dollars per GB and month. */
export const SHELF_PRICE: Record<Shelf, number> = { Standard: 0.3, 'Infrequent Access': 0.016, Archive: 0.008 }
export const shelfAfter = (days: number, policy: boolean): Shelf => (!policy || days < 30 ? 'Standard' : days < 90 ? 'Infrequent Access' : 'Archive')
