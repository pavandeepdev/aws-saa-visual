import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { receive, type Guard, type Header } from '../logic.ts'

const NAME = { AES256: 'SSE-S3', 'aws:kms': 'SSE-KMS' }

/** An upload passes the guard first and the bank's own lock second. */
export function VanCheck() {
  const [https, setHttps] = useState<'http' | 'https'>('http')
  const [header, setHeader] = useState<Header>('none')
  const [g, setG] = useState<Guard>({ needHttps: true, needKms: false, standard: 'AES256' })
  const r = receive({ https: https === 'https', header }, g)
  const refused = 'refused' in r
  return (
    <>
      <p className="try">Send a file. Change the upload or the rules and see where it stops.</p>
      <Choice label="The upload travels over" value={https} onChange={setHttps} options={[{ value: 'http', label: 'HTTP' }, { value: 'https', label: 'HTTPS' }]} />
      <Choice label="The upload asks for" value={header} onChange={setHeader} options={[{ value: 'none', label: 'Nothing (no header)' }, { value: 'AES256', label: 'SSE-S3' }, { value: 'aws:kms', label: 'SSE-KMS' }]} />
      <div>
        <label className="check"><input type="checkbox" checked={g.needHttps} onChange={(e) => setG({ ...g, needHttps: e.target.checked })} /> Policy: refuse if aws:SecureTransport is false</label>
        <label className="check"><input type="checkbox" checked={g.needKms} onChange={(e) => setG({ ...g, needKms: e.target.checked })} /> Policy: refuse if the header is not SSE-KMS</label>
        <label className="check"><input type="checkbox" checked={g.standard === 'aws:kms'} onChange={(e) => setG({ ...g, standard: e.target.checked ? 'aws:kms' : 'AES256' })} /> Default encryption is SSE-KMS (otherwise SSE-S3)</label>
      </div>
      <ol className="gates" aria-live="polite">
        <li className={refused ? 'hit bad' : 'hit ok'}><b>First, the guard: bucket policy</b><span>{refused ? (r.refused === 'http' ? 'Refused. It came over plain HTTP.' : 'Refused. The SSE-KMS header is missing.') : 'Nothing to object to.'}</span></li>
        <li className={refused ? 'skipped' : r.by === 'default' ? 'hit ok' : ''}><b>Second, the bank: default encryption</b><span>{refused ? 'Never reached.' : r.by === 'default' ? `No header, so the default is used: ${NAME[r.stored]}.` : 'Not needed. The upload brought its own wish.'}</span></li>
      </ol>
      <p className={`result ${refused ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{refused ? '403 Access denied. ' : `Stored with ${NAME[r.stored]}. `}</b>
        {refused && r.refused === 'header' && g.standard === 'aws:kms' && header === 'none'
          ? 'The default would have used SSE-KMS, but the policy looked first. This is a favourite exam trap.'
          : !refused && https === 'http' ? 'Encrypted at rest, but it travelled in the open. Default encryption does not care about HTTP.' : ''}
      </p>
    </>
  )
}
