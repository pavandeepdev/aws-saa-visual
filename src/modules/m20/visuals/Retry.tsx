import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { BAD, MAX_TRIES, queueRun } from '../logic.ts'

const Letters = ({ list, x, y }: { list: number[]; x: number; y: number }) => (
  <>
    {list.map((m, i) => (
      <g key={m} transform={`translate(${x + i * 36} ${y})`}>
        <rect className={m === BAD ? 's-red' : 's-paper s-edge'} width="32" height="26" rx="3" />
        <path className={`s-mark s-fine ${m === BAD ? 's-light' : ''}`} strokeOpacity=".3" d="M2 3l14 10 14-10" />
        <text className={`s-text ${m === BAD ? 's-on-ink' : 's-on-paper'}`} x="16" y="20">{m}</text>
      </g>
    ))}
  </>
)

export function RetryLab() {
  const [kind, setKind] = useState<'standard' | 'fifo'>('fifo')
  const [dlq, setDlq] = useState(false)
  const [step, setStep] = useState(0)
  const q = queueRun(kind === 'fifo', dlq, step)
  const stuck = kind === 'fifo' && !dlq && q.tries >= MAX_TRIES
  const finished = q.waiting.length === 0
  return (
    <>
      <p className="try">Message 2 is damaged and fails every time. Press the button several times, then switch on the red tray and try again.</p>
      <Choice label="Queue" value={kind} onChange={(v) => { setKind(v); setStep(0) }} options={[{ value: 'fifo', label: 'FIFO, keeps the order' }, { value: 'standard', label: 'Standard' }]} />
      <label className="check"><input id="retry-dlq" type="checkbox" checked={dlq} onChange={(e) => { setDlq(e.target.checked); setStep(0) }} /> Dead-letter queue after {MAX_TRIES} tries</label>
      <svg className="flow" viewBox="0 0 460 190" role="img" aria-label={`Waiting ${q.waiting.join(', ') || 'none'}, done ${q.done.join(', ') || 'none'}, tray ${q.tray.join(', ') || 'none'}`}>
        <rect className="s-room" x="4" y="32" width="190" height="52" rx="6" /><Letters list={q.waiting} x={11} y={45} />
        <text className="s-text" x="99" y="22">Queue</text>
        <g className="flow-edge on"><path d="M199 58H221m-8-7l8 7-8 7M279 58H301m-8-7l8 7-8 7" /></g>
        <circle className="s-orange" cx="250" cy="58" r="26" /><text className="s-text s-on-orange" x="250" y="68" style={{ fontSize: 28 }}>λ</text>
        <text className="s-text" x="250" y="22">Lambda</text>
        <rect className="s-room" x="306" y="32" width="150" height="52" rx="6" /><Letters list={q.done} x={311} y={45} />
        <text className="s-text" x="381" y="22">Done</text>
        {!dlq && <g><rect x="190" y="130" width="120" height="52" rx="4" fill="none" stroke="var(--soft)" strokeWidth="2" strokeDasharray="6 5" /><text className="s-text s-small" x="250" y="162">No tray</text></g>}
        {dlq && (
          <g>
            <g className={`flow-edge ${q.tray.length ? 'on' : ''}`}><path d="M250 90V122m-7-8l7 8 7-8" /></g>
            <path className="s-red" d="M190 130h120v52H190z" /><path className="s-room" d="M198 130h104v44H198z" />
            <Letters list={q.tray} x={234} y={140} />
            <text className="s-text" x="384" y="162">Dead letters</text>
          </g>
        )}
      </svg>
      <div className="row-buttons">
        <button type="button" disabled={finished || step >= 14} onClick={() => setStep(step + 1)}>Process one message</button>
        <button type="button" disabled={!step} onClick={() => setStep(0)}>Start again</button>
      </div>
      <p className={`result ${finished ? 'ok' : stuck ? 'bad' : ''}`} aria-live="polite">
        {finished ? <><b>All good messages are done. </b>Message 2 waits in the tray. A person can look at it and send it back later.</>
          : stuck ? <><b>Stuck. </b>Message 2 failed {q.tries} times. A FIFO queue keeps the order inside a message group. All five belong to one group, so 3, 4 and 5 must wait.</>
            : q.tray.length ? <><b>Message 2 lies in the red tray. </b>It failed {MAX_TRIES} times. The messages behind it can go on.</>
            : q.tries ? <><b>Message 2 failed {q.tries} {q.tries === 1 ? 'time' : 'times'}. </b>{kind === 'fifo' ? 'It keeps its place in front.' : 'It comes back later, and the others go on.'}{!dlq && q.waiting.length === 1 ? ' Without a tray it returns for days, and every try costs money.' : ''}</>
              : <><b>{step ? 'Message 1 is done. ' : 'Five messages are waiting. '}</b>{step ? 'Lambda processed it, and it was deleted from the queue.' : 'Lambda takes them one by one.'}</>}
      </p>
    </>
  )
}
