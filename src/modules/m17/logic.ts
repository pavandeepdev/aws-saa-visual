/* The rules behind the interactive pictures of module 17, kept apart so they can be tested. */

// ---------- SCP hierarchy ----------
export type Service = 's3' | 'ec2' | 'athena'
export type Scp = 'full' | 'deny-s3' | 'deny-ec2' | 'only-ec2'

export const SCPS: Record<Scp, { name: string; allows: Service[]; denies: Service[] }> = {
  full: { name: 'FullAWSAccess', allows: ['s3', 'ec2', 'athena'], denies: [] },
  'deny-s3': { name: 'Deny S3', allows: [], denies: ['s3'] },
  'deny-ec2': { name: 'Deny EC2', allows: [], denies: ['ec2'] },
  'only-ec2': { name: 'Allow EC2 only', allows: ['ec2'], denies: [] },
}

export type LevelVerdict = 'allow' | 'deny' | 'missing'

/** One floor of the tree: a Deny blocks, an Allow lets through, silence blocks too. */
export function levelVerdict(attached: Scp[], service: Service): LevelVerdict {
  if (attached.some((s) => SCPS[s].denies.includes(service))) return 'deny'
  return attached.some((s) => SCPS[s].allows.includes(service)) ? 'allow' : 'missing'
}

export interface ScpResult {
  allowed: boolean
  reason: 'management' | 'deny' | 'missing' | 'no-iam' | 'ok'
  /** Index of the level that stopped the request. */
  at?: number
}

/** path: the SCPs attached to the root, then each OU, then the account. */
export function scpAccess(path: Scp[][], service: Service, management: boolean, iamAllows: boolean): ScpResult {
  if (management) return iamAllows ? { allowed: true, reason: 'management' } : { allowed: false, reason: 'no-iam' }
  const levels = path.map((p) => levelVerdict(p, service))
  const deny = levels.indexOf('deny')
  if (deny >= 0) return { allowed: false, reason: 'deny', at: deny }
  const missing = levels.indexOf('missing')
  if (missing >= 0) return { allowed: false, reason: 'missing', at: missing }
  return iamAllows ? { allowed: true, reason: 'ok' } : { allowed: false, reason: 'no-iam' }
}

// ---------- The whole evaluation order, for an IAM user and a resource in one account ----------
export interface Facts {
  deny: boolean
  scp: boolean
  resource: boolean
  identity: boolean
  boundary: 'none' | 'allows' | 'silent'
}
export type Stop = 'deny' | 'scp' | 'resource' | 'identity' | 'boundary' | 'allowed'

export function evaluateAll(f: Facts): { allowed: boolean; stop: Stop } {
  if (f.deny) return { allowed: false, stop: 'deny' }
  if (!f.scp) return { allowed: false, stop: 'scp' }
  if (f.resource) return { allowed: true, stop: 'resource' }
  if (!f.identity) return { allowed: false, stop: 'identity' }
  if (f.boundary === 'silent') return { allowed: false, stop: 'boundary' }
  return { allowed: true, stop: 'allowed' }
}

// ---------- One bill or many ----------
/** S3 Standard storage price per GB-month in us-east-1, by tier. */
const TIERS = [
  { upTo: 50_000, price: 0.023 },
  { upTo: 500_000, price: 0.022 },
  { upTo: Infinity, price: 0.021 },
]

export function storageBill(gb: number): number {
  let from = 0
  let total = 0
  for (const t of TIERS) {
    if (gb > from) total += (Math.min(gb, t.upTo) - from) * t.price
    from = t.upTo
  }
  return total
}

// ---------- S3 ARNs ----------
export type S3Action = 's3:ListBucket' | 's3:GetObject' | 's3:PutObject' | 's3:DeleteObject'
export type S3Arn = 'bucket' | 'objects'
/** Listing asks the bucket. Everything else in this list touches an object. */
export const arnFor = (action: S3Action): S3Arn => (action === 's3:ListBucket' ? 'bucket' : 'objects')

// ---------- Tag policy ----------
export const TAG_KEY = 'CostCenter'
export const TAG_VALUES = ['100', '200']

export function checkTag(key: string | null, value: string): 'untagged' | 'other-key' | 'bad-case' | 'bad-value' | 'ok' {
  if (key === null) return 'untagged'
  if (key.toLowerCase() !== TAG_KEY.toLowerCase()) return 'other-key'
  if (key !== TAG_KEY) return 'bad-case'
  return TAG_VALUES.includes(value) ? 'ok' : 'bad-value'
}
