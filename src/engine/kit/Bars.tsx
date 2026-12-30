import { useState } from 'react'
import { Choice } from '../Choice.tsx'

/** Compare things by size. Several metrics can share the same rows. */
export function Bars({ try: hint, metrics, items }: {
  try: string
  /** log: use when values differ by 100 times or more. */
  metrics: { id: string; label: string; log?: boolean; note?: string; format?: (v: number) => string }[]
  items: { name: string; values: Record<string, number>; note?: string }[]
}) {
  const [id, setId] = useState(metrics[0].id)
  const metric = metrics.find((m) => m.id === id)!
  const max = Math.max(...items.map((i) => i.values[id] ?? 0)) || 1
  const width = (v: number) => (v <= 0 ? 0 : metric.log ? Math.max(4, (Math.log10(v + 1) / Math.log10(max + 1)) * 100) : (v / max) * 100)
  const show = metric.format ?? ((v: number) => v.toLocaleString('en'))
  return (
    <>
      <p className="try">{hint}</p>
      {metrics.length > 1 && <Choice label="Compare by" value={id} onChange={setId} options={metrics.map((m) => ({ value: m.id, label: m.label }))} />}
      <ul className="hbars" aria-live="polite">
        {items.map((i) => (
          <li key={i.name}>
            <span><b>{i.name}</b> {i.values[id] === undefined ? 'Not offered' : show(i.values[id])}</span>
            <div className="track"><div style={{ width: `${width(i.values[id] ?? 0)}%` }} /></div>
            {i.note && <small>{i.note}</small>}
          </li>
        ))}
      </ul>
      {(metric.note || metric.log) && <p className="note">{metric.note}{metric.log && ' The bars use a log scale: each equal step is ten times more.'}</p>}
    </>
  )
}
