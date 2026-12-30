import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { arnFor, type S3Action, type S3Arn } from '../logic.ts'

const ACTIONS: { value: S3Action; label: string }[] = [
  { value: 's3:ListBucket', label: 'See the list' },
  { value: 's3:GetObject', label: 'Read a file' },
  { value: 's3:PutObject', label: 'Add a file' },
  { value: 's3:DeleteObject', label: 'Delete a file' },
]

/** The filing cabinet: does the policy point at the cabinet or at the folders? */
export function ArnMatch() {
  const [action, setAction] = useState<S3Action>('s3:ListBucket')
  const [arn, setArn] = useState<S3Arn>('objects')
  const need = arnFor(action)
  const ok = need === arn
  return (
    <>
      <p className="try">Choose what the user wants, and which ARN stands in the policy.</p>
      <Choice label="The user wants to" value={action} onChange={setAction} options={ACTIONS} />
      <Choice label="Resource in the policy" value={arn} onChange={setArn} options={[{ value: 'bucket', label: 'reports' }, { value: 'objects', label: 'reports/*' }]} />
      <pre className={ok ? 'stmt' : 'stmt deny'}>{`"Action": "${action}",\n"Resource": "arn:aws:s3:::reports${arn === 'objects' ? '/*' : ''}"`}</pre>
      <svg viewBox="0 0 600 250" role="img" aria-label={`The policy points at the ${arn === 'bucket' ? 'cabinet' : 'folders'}. The action needs the ${need === 'bucket' ? 'cabinet' : 'folders'}.`} style={{ width: '100%' }}>
        <g opacity={arn === 'objects' ? 1 : 0.3}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path className="s-orange" d={`M${216 + i * 58} ${64 - i * 10}h44l8 12h22v60h-74z`} />
              <rect className="s-paper" x={224 + i * 58} y={80 - i * 10} width="42" height="16" />
            </g>
          ))}
        </g>
        <g opacity={arn === 'bucket' ? 1 : 0.3}>
          <rect className="s-steel" x="190" y="108" width="236" height="134" rx="6" />
          <rect className="s-ink" x="204" y="122" width="208" height="48" rx="3" />
          <rect className="s-ink" x="204" y="182" width="208" height="48" rx="3" />
          <rect className="s-paper" x="258" y="132" width="100" height="26" />
          <text className="s-text s-on-paper" x="308" y="152" style={{ fontSize: 21 }}>reports</text>
          <rect className="s-steel" x="286" y="202" width="44" height="8" />
        </g>
        <path className="s-arrow on" d={arn === 'bucket' ? 'M96 182h84m-14-9l14 9-14 9' : 'M96 86h108m-14-9l14 9-14 9'} />
        <text className="s-text" x="54" y={arn === 'bucket' ? 189 : 93} style={{ fontSize: 22 }}>Policy</text>
        <path className="s-arrow on" d={need === 'bucket' ? 'M508 182h-72m14-9l-14 9 14 9' : 'M508 86h-88m14-9l-14 9 14 9'} />
        <text className="s-text" x="552" y={need === 'bucket' ? 189 : 93} style={{ fontSize: 22 }}>Action</text>
      </svg>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{ok ? 'It works. ' : 'Access denied. '}</b>
        {ok ? (need === 'bucket' ? 'The list is a question to the cabinet itself.' : 'The action is about a folder inside the cabinet.') : need === 'bucket' ? 'Listing needs the bucket ARN, without the slash and star.' : 'Files need the object ARN, with /* at the end.'}
      </p>
    </>
  )
}

// ---------- Permission sets ----------
const GROUPS = ['Developers', 'Auditors', 'DB admins'] as const
const ACCTS = ['Dev A', 'Dev B', 'Prod A', 'Prod B'] as const
const SETS = ['-', 'Full', 'Read', 'DB'] as const
const NAME = { '-': 'No access', Full: 'FullAccess', Read: 'ReadOnly', DB: 'DatabaseAdmin' }

/** Assign group x account x permission set, then open the portal of a person. */
export function PermissionSets() {
  const [cells, setCells] = useState<Record<string, (typeof SETS)[number]>>({
    'Developers|Dev A': 'Full', 'Developers|Dev B': 'Full', 'Developers|Prod A': 'Read', 'Auditors|Prod A': 'Read', 'Auditors|Prod B': 'Read', 'DB admins|Prod A': 'DB',
  })
  const [who, setWho] = useState<(typeof GROUPS)[number]>('Developers')
  const at = (g: string, a: string) => cells[`${g}|${a}`] ?? '-'
  const next = (g: string, a: string) => setCells({ ...cells, [`${g}|${a}`]: SETS[(SETS.indexOf(at(g, a)) + 1) % SETS.length] })
  const open = ACCTS.filter((a) => at(who, a) !== '-')
  return (
    <>
      <p className="try">Select a cell to change the permission set. Below is the page a person sees after login.</p>
      <div className="scroll">
        <table>
          <thead><tr><th>Group</th>{ACCTS.map((a) => <th key={a}>{a}</th>)}</tr></thead>
          <tbody>
            {GROUPS.map((g) => (
              <tr key={g}>
                <th>{g}</th>
                {ACCTS.map((a) => <td key={a}><button type="button" style={{ padding: '4px', minWidth: 44, width: '100%', ...(at(g, a) === '-' ? {} : { borderColor: 'var(--orange)', borderWidth: 2.5 }) }} aria-label={`${g} in ${a}: ${NAME[at(g, a)]}`} onClick={() => next(g, a)}>{at(g, a) === '-' ? 'None' : at(g, a)}</button></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Choice label="One person signs in. Their group is" value={who} onChange={setWho} options={GROUPS.map((g) => ({ value: g, label: g }))} />
      <div className="region" aria-live="polite">
        <p className="region-name">Your AWS accounts</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10 }}>
          {open.map((a) => (
            <div key={a} className="group in" style={{ justifyItems: 'center', textAlign: 'center' }}>
              <svg viewBox="0 0 48 48" width="40" aria-hidden="true"><Glyph name="door" /></svg>
              <b>{a}</b><span>{NAME[at(who, a)]}</span>
            </div>
          ))}
          {open.length === 0 && <b>No doors open with this card</b>}
        </div>
      </div>
      <p className="note">Each assignment becomes an IAM role in that account. Nobody gets an IAM user or an access key.</p>
    </>
  )
}
