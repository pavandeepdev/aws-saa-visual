import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { evaluate, type Statement } from '../logic.ts'

const BUCKET = 'arn:aws:s3:::photos'
const TARGETS = {
  bucket: { label: 'The bucket', arns: [BUCKET], says: 'The user sees the list of names, but every file is refused. A file needs /* at the end.' },
  files: { label: 'The files in it', arns: [`${BUCKET}/*`], says: 'Files work in both directions, but the list of names is refused. The list belongs to the bucket itself.' },
  both: { label: 'Both', arns: [BUCKET, `${BUCKET}/*`], says: 'Everything works. Many real policies name the bucket and its files for this reason.' },
}
const REQUESTS = [
  { label: 'List the file names', action: 's3:ListBucket', resource: BUCKET },
  { label: 'Download cat.jpg', action: 's3:GetObject', resource: `${BUCKET}/cat.jpg` },
  { label: 'Upload dog.jpg', action: 's3:PutObject', resource: `${BUCKET}/dog.jpg` },
]

/** The most common "access denied": the resource names the bucket, but the request is about a file. */
export function BucketOrFiles() {
  const [target, setTarget] = useState<keyof typeof TARGETS>('bucket')
  const { arns, says } = TARGETS[target]
  const statements: Statement[] = arns.map((Resource) => ({ Effect: 'Allow', Action: 's3:*', Resource }))
  return (
    <>
      <p className="try">A bucket called photos holds files. Change what the rule points to and see which requests get through.</p>
      <Choice label="The Resource line names" value={target} onChange={setTarget} options={Object.entries(TARGETS).map(([value, t]) => ({ value: value as keyof typeof TARGETS, label: t.label }))} />
      <pre className="stmt">
        {'"Effect": "Allow",\n"Action": "s3:*",\n"Resource": '}
        <b>{arns.length === 1 ? `"${arns[0]}"` : `[\n  "${arns.join('",\n  "')}"\n]`}</b>
      </pre>
      <ol className="gates" aria-live="polite">
        {REQUESTS.map((r) => {
          const ok = evaluate(statements, r.action, r.resource) === 'allow'
          return <li key={r.action} className={ok ? 'hit ok' : 'hit bad'}><span>{r.label}<br /><code>{r.action}</code></span><b>{ok ? 'Allowed' : 'Access denied'}</b></li>
        })}
      </ol>
      <p className={target === 'both' ? 'result ok' : 'result bad'}>{says}</p>
    </>
  )
}
