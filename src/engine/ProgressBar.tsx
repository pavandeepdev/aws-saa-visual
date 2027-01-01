/** "3 of 12 topics done" with a bar. */
export function ProgressBar({ done, total }: { done: number; total: number }) {
  const percent = Math.floor((done / total) * 100)
  return (
    <div className="done-bar">
      <p role="status"><b>{done === total ? `All ${total} topics done` : `${done} of ${total} topics done`}</b><span>{percent}%</span></p>
      <div className="track" aria-hidden="true"><div style={{ width: `${percent}%` }} /></div>
    </div>
  )
}
