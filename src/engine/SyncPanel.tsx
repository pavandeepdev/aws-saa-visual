import { useState, type FormEvent } from 'react'
import { cleanCode, showCode } from './merge.ts'
import { connect, disconnect, syncNow, useSync } from './sync.ts'

const PROBLEMS = {
  failed: 'Could not reach the server. Your progress is safe in this browser. Try again in a moment.',
  'unknown-code': 'We do not know this code. Check each letter and number.',
  typo: 'A code has 20 letters and numbers, such as ABCDE-12345-FGHJK-67890.',
}

/** Lets a learner keep the same progress on several devices, without an account. */
export function SyncPanel() {
  const { status, code } = useSync()
  const [asking, setAsking] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null)
  const [copied, setCopied] = useState(false)

  const run = async (wanted?: string) => {
    setBusy(true)
    setProblem(null)
    const result = await connect(wanted)
    setBusy(false)
    if (result === 'failed' || result === 'unknown-code') setProblem(result)
    else { setAsking(false); setTyped('') }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = cleanCode(typed)
    if (clean) void run(clean)
    else setProblem('typo')
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(showCode(code!)); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* The code is on the page and can be selected. */ }
  }

  if (code) return (
    <div className="sync">
      <p><b>Your code:</b> <code id="sync-code">{showCode(code)}</code></p>
      <p>Enter this code on your other device. Save it somewhere safe: a lost code cannot be recovered, and anyone who has it can change your progress.</p>
      <div className="row-buttons">
        <button type="button" onClick={copy}>{copied ? '✓ Copied' : 'Copy code'}</button>
        <button type="button" onClick={disconnect}>Stop sync on this device</button>
        {status === 'failed' && <button type="button" onClick={() => void syncNow()}>Try again</button>}
      </div>
      <p role="status">{status === 'failed' ? PROBLEMS.failed : status === 'unknown-code' ? PROBLEMS['unknown-code'] : status === 'saving' ? 'Saving…' : '✓ Progress saved'}</p>
    </div>
  )
  return (
    <div className="sync">
      <p>Use your progress on your phone and computer. No account needed.</p>
      {asking ? (
        <form className="row-buttons" onSubmit={submit}>
          <input id="sync-input" aria-label="Your code" placeholder="Your code" autoComplete="off" autoCapitalize="characters" spellCheck={false} autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} />
          <button type="submit" className="primary" disabled={busy}>{busy ? 'Connecting…' : 'Connect'}</button>
          <button type="button" onClick={() => { setAsking(false); setProblem(null) }}>Cancel</button>
        </form>
      ) : (
        <div className="row-buttons">
          <button type="button" disabled={busy} onClick={() => void run()}>{busy ? 'Connecting…' : 'Get a sync code'}</button>
          <button type="button" disabled={busy} onClick={() => { setAsking(true); setProblem(null) }}>I have a code</button>
        </div>
      )}
      {problem && <p role="alert">{PROBLEMS[problem]}</p>}
    </div>
  )
}
