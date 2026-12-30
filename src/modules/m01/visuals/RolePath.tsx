import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'

type Mode = 'role' | 'key'
const STEPS: Record<Mode, string[]> = {
  role: [
    'You attach a role to the server. The role says: may read the photos.',
    'AWS hands the server a temporary badge. The service that issues it is called STS.',
    'The server shows the badge to S3 and reads the file.',
    'A thief copies the badge. It stops working within hours, and the server already wears a new one.',
  ],
  key: [
    'You create a permanent access key for a user.',
    'You save the key in a file on the server.',
    'The server shows the key to S3 and reads the file. So far it looks the same.',
    'A thief copies the key. It works from anywhere until you notice and switch it off.',
  ],
}

export function RolePath() {
  const [mode, setMode] = useState<Mode>('role')
  const [step, setStep] = useState(0)
  const role = mode === 'role'
  const last = step === STEPS[mode].length - 1
  const token = (x: number, y: number) => role ? (
    <g transform={`translate(${x} ${y})`}>
      <rect className="s-orange" x="-17" y="-20" width="34" height="40" rx="4" />
      <rect className="s-paper" x="-12" y="-9" width="24" height="24" />
      <path className="s-tick" d="M-7 3l5 5 9-11" />
    </g>
  ) : (
    <g transform={`translate(${x} ${y})`}>
      <circle className="s-key" cx="-12" cy="0" r="9" />
      <path className="s-key" d="M-3 0h27m-9 0v8m8-8v8" />
    </g>
  )
  return (
    <>
      <p className="try">Follow both ways to the last step and compare.</p>
      <Choice label="The server proves itself with" value={mode} onChange={(m) => { setMode(m); setStep(0) }} options={[{ value: 'role', label: 'A role' }, { value: 'key', label: 'A saved key' }]} />
      <svg className="role-art" viewBox="0 0 600 300" role="img" aria-label={STEPS[mode][step]}>
        <g className={step > 1 ? 'dim' : undefined}>
          <rect className="s-paper" x="14" y="20" width="140" height="92" rx="6" />
          <text className="s-text s-on-paper" x="84" y={62}>{role ? 'AWS STS' : 'You'}</text>
          <text className="s-text s-small s-on-paper" x="84" y={86}>{role ? 'makes badges' : 'make the key'}</text>
        </g>
        <path className={`s-arrow${step === 1 ? ' on' : ''}`} d="M160 78l66 34m-15-1l15 1-6-13" />
        <g>
          <rect className="s-steel" x="238" y="60" width="124" height="136" rx="6" />
          {[72, 100, 128].map((y) => <rect key={y} className="s-ink" x="248" y={y} width="104" height="20" />)}
          <text className="s-text" x="300" y="220">EC2 server</text>
          {step >= 1 && token(300, 168)}
          {step === 0 && role && <text className="s-text s-small s-on-paper" x="300" y="174">role attached</text>}
        </g>
        <path className={`s-arrow${step === 2 ? ' on' : ''}`} d="M370 112l66-34m-9 13l9-13-15-1" />
        <g className={step === 2 ? undefined : 'dim'}>
          <path className="s-shirt" d="M446 34h140l-16 84H462z" />
          <ellipse className="s-window" cx="516" cy="34" rx="70" ry="14" />
          <text className="s-text s-on-ink" x="516" y="82">S3 photos</text>
          {step === 2 && token(436, 112)}
        </g>
        {last && (
          <g>
            <Thief />
            <path className="s-arrow on" d="M370 176l78 46m-15 0h15l-6-14" />
            <g className={role ? 'dim' : undefined}>{token(560, 240)}</g>
            <text className="s-text" x="500" y="292">{role ? 'Badge expires' : 'Key still works'}</text>
          </g>
        )}
      </svg>
      <p className={`result ${last ? (role ? 'ok' : 'bad') : ''}`} aria-live="polite"><b>Step {step + 1} of 4. </b>{STEPS[mode][step]}</p>
      <div className="row-buttons">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" className="primary" onClick={() => (last ? (setMode(role ? 'key' : 'role'), setStep(0)) : setStep(step + 1))}>
          {last ? (role ? 'Now try the saved key' : 'Now try the role') : 'Next step'}
        </button>
      </div>
    </>
  )
}

function Thief() {
  return (
    <g transform="translate(494 212)">
      <path className="s-ink" d="M-28 58c0-28 10-38 28-38s28 10 28 38z" />
      <circle className="s-skin" cx="0" cy="4" r="16" />
      <path className="s-ink" d="M-17-2c0-13 7-18 17-18s17 5 17 18zM-16 1h32v8h-32z" />
      <path className="s-paper" d="M-10 3h7v4h-7zM3 3h7v4H3z" />
    </g>
  )
}
