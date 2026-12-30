import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'

const KEYS = ['cat.jpg', '2026/may/cat.jpg', '2026/may/dog.jpg', '2026/june/cat.jpg']

/** The same four objects, shown the way the console draws them and the way S3 stores them. */
export function Keys() {
  const [view, setView] = useState<'console' | 's3'>('console')
  const [key, setKey] = useState(KEYS[1])
  const cut = key.lastIndexOf('/') + 1
  const [prefix, name] = [key.slice(0, cut), key.slice(cut)]
  return (
    <>
      <p className="try">Select a file and read its label. Then see what S3 really stores.</p>
      <Choice label="Look at the bucket" value={view} onChange={setView} options={[{ value: 'console', label: 'As the console shows it' }, { value: 's3', label: 'As S3 stores it' }]} />
      <div className="choice stack" role="group" aria-label="Objects">
        {KEYS.map((k) => {
          const depth = view === 'console' ? k.split('/').length - 1 : 0
          return (
            <button key={k} type="button" aria-pressed={k === key} onClick={() => setKey(k)} style={{ marginLeft: depth * 28 }}>
              {view === 'console' ? (depth ? `Folder ${k.split('/').slice(0, -1).join(' / ')}: ` : '') + k.split('/').at(-1) : k}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: 8 }}>
        {[['Bucket', 'my-bucket'], ['Prefix', prefix || '(none)'], ['Object name', name]].map(([label, v]) => (
          <div key={label} className="result"><small>{label}</small><br /><code><b>{v}</b></code></div>
        ))}
      </div>
      <p className="result" aria-live="polite">
        <b>Key: </b><code>{key}</code>. {view === 'console'
          ? 'The console draws folders to help you. They do not exist.'
          : 'A flat list of long names. "All files from May" means "all keys that start with 2026/may/".'}
      </p>
    </>
  )
}
