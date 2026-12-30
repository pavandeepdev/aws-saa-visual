import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'

type Way = 's3' | 'kms' | 'dsse' | 'c' | 'client'
const WAYS: Record<Way, { label: string; key: 'you' | 's3' | 'kms'; at: 'you' | 's3'; locks: number; say: string; road: string }> = {
  s3: { label: 'SSE-S3', key: 's3', at: 's3', locks: 1, road: 'open file', say: 'S3 owns the key and does everything. This is the default.' },
  kms: { label: 'SSE-KMS', key: 'kms', at: 's3', locks: 1, road: 'open file', say: 'S3 asks KMS for a key each time. You decide who may use it, and CloudTrail writes it down.' },
  dsse: { label: 'DSSE-KMS', key: 'kms', at: 's3', locks: 2, road: 'open file', say: 'Like SSE-KMS, but S3 locks the object twice. For rules that ask for two layers.' },
  c: { label: 'SSE-C', key: 'you', at: 's3', locks: 1, road: 'file + key', say: 'You send your key with every request. S3 uses it once and forgets it. HTTPS is required.' },
  client: { label: 'Client-side', key: 'you', at: 'you', locks: 1, road: 'locked file', say: 'You lock the file at home. S3 never sees the key or the content.' },
}

/** The one question behind all five methods: where is the key, and where is the lock closed? */
export function WhoHolds() {
  const [way, setWay] = useState<Way>('s3')
  const w = WAYS[way]
  const place = (x: number, label: string, on: boolean) => (
    <g>
      <rect className="s-paper s-edge" opacity={on ? 1 : 0.4} x={x} y="34" width="176" height="176" rx="6" />
      <text className="s-text" x={x + 88} y="24">{label}</text>
    </g>
  )
  const keyX = { you: 12, s3: 212, kms: 412 }[w.key]
  const lockX = w.at === 'you' ? 12 : 212
  return (
    <>
      <p className="try">Switch the method. Watch where the key lives and where the lock closes.</p>
      <Choice label="Method" value={way} onChange={setWay} options={(Object.keys(WAYS) as Way[]).map((v) => ({ value: v, label: WAYS[v].label }))} />
      <svg className="role-art" viewBox="0 0 600 250" role="img" aria-label={`${w.label}. ${w.say}`}>
        {place(12, 'Your side', true)}{place(212, 'Amazon S3', true)}{place(412, 'AWS KMS', w.key === 'kms')}
        <Glyph name="user" x={28} y={136} size={64} />
        <Glyph name="bucket" x={300} y={128} size={70} />
        {w.key === 'kms' && <><Glyph name="shield" x={510} y={134} size={62} /><path className="s-arrow on" d="M440 176h-44m10-9l-10 9 10 9" /></>}
        <path className="s-arrow on" d="M160 176h70m-12-10l12 10-12 10" />
        <text className="s-text s-small" x="194" y="234">{w.road}</text>
        <g transform={`translate(${keyX + 22} 50)`}><Glyph name="key" size={60} /></g>
        {Array.from({ length: w.locks }, (_, i) => <Glyph key={i} name="lock" x={lockX + 98 + i * 34} y={56 + i * 8} size={40} />)}
      </svg>
      <p className="result" aria-live="polite"><b>Key: {w.key === 'you' ? 'you' : w.key === 's3' ? 'Amazon S3' : 'AWS KMS'}. Lock closed by: {w.at === 'you' ? 'you' : 'S3'}. </b>{w.say}</p>
    </>
  )
}
