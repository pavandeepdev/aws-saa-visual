import { useState } from 'react'
import { KMS_QUOTA, kmsCalls } from '../logic.ts'

/** Requests to the bucket turn into requests to KMS. */
export function KmsLoad() {
  const [load, setLoad] = useState(4)
  const [bucketKey, setBucketKey] = useState(false)
  const requests = load * 1000
  const calls = kmsCalls(requests, bucketKey)
  const over = calls > KMS_QUOTA
  return (
    <>
      <p className="try">Make the bucket busier until KMS says stop. Then switch on S3 Bucket Keys.</p>
      <label className="slider"><span>Uploads and downloads per second: {requests.toLocaleString('en')}</span><input type="range" min="1" max="20" value={load} onChange={(e) => setLoad(Number(e.target.value))} /></label>
      <label className="check"><input type="checkbox" checked={bucketKey} onChange={(e) => setBucketKey(e.target.checked)} /> S3 Bucket Keys are on</label>
      <ul className="hbars" aria-live="polite">
        <li><span><b>Requests to S3</b> {requests.toLocaleString('en')}</span><div className="track"><div style={{ width: `${(requests / 20000) * 100}%` }} /></div></li>
        <li><span><b>Requests to KMS</b> {calls.toLocaleString('en')}</span>
          <div className="track" style={{ position: 'relative' }}><div style={{ width: `${Math.max(1, (calls / 20000) * 100)}%`, background: over ? '#e2483a' : 'var(--orange)' }} /><span style={{ position: 'absolute', left: '50%', top: 0, width: 3, height: 16, background: 'var(--ink)' }} /></div>
          <small>The dark mark is the quota: {KMS_QUOTA.toLocaleString('en')} per second.</small></li>
      </ul>
      <p className={`result ${over ? 'bad' : 'ok'}`} aria-live="polite"><b>{over ? 'Throttled. ' : 'Fine. '}</b>{over ? 'KMS refuses the extra calls, so uploads and downloads fail, although S3 itself has capacity.' : bucketKey ? 'S3 keeps a short-lived key for the bucket and asks KMS far less often.' : 'Each request to S3 is also one request to KMS.'}</p>
      <p className="note">Sample quota. The real one depends on the Region and can be raised. Bucket Keys save up to 99%.</p>
    </>
  )
}
