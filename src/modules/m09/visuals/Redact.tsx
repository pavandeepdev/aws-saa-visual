import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'

const ROWS = [['Name', 'Mia Novak'], ['Phone', '555 0142'], ['City', 'Lyon'], ['Spent', '84']]
type App = 'shop' | 'test' | 'ads'

/** The same stored object, seen by three applications. */
export function Redact() {
  const [app, setApp] = useState<App>('shop')
  const rows = app === 'ads' ? [...ROWS, ['Level', 'Gold']] : ROWS
  return (
    <>
      <p className="try">One file is stored. Choose who reads it.</p>
      <Choice label="The reader" value={app} onChange={setApp} options={[{ value: 'shop', label: 'Shop' }, { value: 'test', label: 'Analytics team' }, { value: 'ads', label: 'Marketing' }]} />
      <div className="clipboards">
        {[{ title: 'Stored in S3', rows: ROWS, out: false }, { title: app === 'shop' ? 'What the shop gets' : app === 'test' ? 'What analytics gets' : 'What marketing gets', rows, out: true }].map((p) => (
          <div key={p.title} className={p.out ? 'clip on' : 'clip'} style={{ opacity: 1 }}>
            <b>{p.title}</b>
            <table><tbody>
              {p.rows.map(([k, v]) => {
                const black = p.out && app === 'test' && (k === 'Name' || k === 'Phone')
                return <tr key={k}><td>{k}</td><td style={k === 'Level' ? { fontWeight: 700 } : undefined}>{black ? <span style={{ display: 'inline-block', width: '5em', height: '1em', background: 'var(--ink)' }}><span className="sr">removed</span></span> : v}</td></tr>
              })}
            </tbody></table>
          </div>
        ))}
      </div>
      <p className="result" aria-live="polite">
        <b>{app === 'shop' ? 'Normal access point. ' : 'Object Lambda access point. '}</b>
        {app === 'shop' ? 'No function runs. The shop gets the original.' : app === 'test' ? 'A function blacks out personal data on the way out. No second copy is stored.' : 'Another function adds the loyalty level from a database. The stored file does not change.'}
      </p>
    </>
  )
}
