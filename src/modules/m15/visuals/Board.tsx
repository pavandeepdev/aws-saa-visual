import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { INPUTS, type Kind, OUTPUTS, robotsFor, type Want } from '../logic.ts'

const IN_ICON: Record<Kind, string> = { image: 'camerafilm', scan: 'file', speech: 'topic', text: 'mail', docs: 'folder', clicks: 'phone' }
const OUT_ICON: Record<Want, string> = { labels: 'eye', text: 'file', speech: 'topic', meaning: 'chart', language: 'globe', answer: 'users', picks: 'box' }
const WHY: Record<string, string> = {
  Rekognition: 'looks at the picture', Textract: 'reads the scan', Transcribe: 'writes the speech down', Polly: 'speaks the text', Translate: 'changes the language',
  Comprehend: 'finds the mood and the names', Lex: 'understands the wish and replies', Kendra: 'finds the answer in the documents', Personalize: 'suggests the next thing',
}

/** Fill in In and Out, and see which robots do the work. */
export function InAndOut() {
  const [input, setInput] = useState<Kind>('speech')
  const [want, setWant] = useState<Want>('meaning')
  const chain = robotsFor(input, want)
  return (
    <>
      <p className="try">Choose what goes in and what must come out. The robots line up.</p>
      <Choice label="Goes in" value={input} onChange={setInput} options={INPUTS} />
      <Choice label="Must come out" value={want} onChange={setWant} options={OUTPUTS} />
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 104 }}>
        <svg viewBox="0 0 48 48" width="56" aria-hidden="true"><Glyph name={IN_ICON[input]} /></svg>
        {chain.map((r) => (
          <span key={r} style={{ display: 'grid', justifyItems: 'center', gap: 2, background: 'var(--orange)', color: 'var(--orange-ink)', padding: '10px 12px', borderRadius: 8, fontWeight: 700 }}>
            <svg viewBox="0 0 48 48" width="40" aria-hidden="true"><Glyph name="robot" /></svg>{r}
          </span>
        ))}
        {!chain.length && <b style={{ color: 'var(--bad)' }}>No robot</b>}
        <svg viewBox="0 0 48 48" width="56" aria-hidden="true"><Glyph name={OUT_ICON[want]} /></svg>
      </div>
      <p className={`result ${chain.length ? 'ok' : 'bad'}`} aria-live="polite">
        {chain.length ? <><b>{chain.join(', then ')}. </b>{chain.map((r) => `${r} ${WHY[r]}`).join('. ')}.</> : <><b>This pair is not an exam case. </b>Change one side.</>}
      </p>
    </>
  )
}

const ROUNDS: { say: string; right: string; others: string[]; word: string }[] = [
  { say: 'Create subtitles for a video archive', right: 'Transcribe', others: ['Polly', 'Translate', 'Rekognition'], word: 'Subtitles are speech written down.' },
  { say: 'Find photos that show a bicycle', right: 'Rekognition', others: ['Textract', 'Comprehend', 'Kendra'], word: 'An object in a photo.' },
  { say: 'Read totals from scanned invoices', right: 'Textract', others: ['Rekognition', 'Comprehend', 'Transcribe'], word: 'Scanned invoices are forms and tables.' },
  { say: 'Is this customer email angry or happy?', right: 'Comprehend', others: ['Lex', 'Kendra', 'Personalize'], word: 'The mood of a text is its sentiment.' },
  { say: 'An app that speaks the weather report', right: 'Polly', others: ['Transcribe', 'Lex', 'Translate'], word: 'Text becomes speech.' },
  { say: 'A chatbot that takes pizza orders', right: 'Lex', others: ['Connect', 'Polly', 'Comprehend'], word: 'A chatbot holds a conversation.' },
  { say: 'Receive customer calls without buying phone equipment', right: 'Connect', others: ['Lex', 'Transcribe', 'Polly'], word: 'A contact centre in the cloud.' },
  { say: 'Other customers like you also bought this', right: 'Personalize', others: ['Kendra', 'Comprehend', 'SageMaker'], word: 'A recommendation.' },
  { say: 'Ask "How many holidays do I have?" and get the answer from the staff handbook', right: 'Kendra', others: ['Lex', 'Comprehend', 'Textract'], word: 'A question answered from documents.' },
  { say: 'Show the shop in German, French and Hindi', right: 'Translate', others: ['Comprehend', 'Polly', 'Transcribe'], word: 'Localising is translating.' },
  { say: 'Data scientists train a model on their own data', right: 'SageMaker', others: ['Rekognition', 'Personalize', 'Comprehend'], word: 'Own model, own data.' },
  { say: 'Find patient names in clinical notes', right: 'Comprehend Medical', others: ['Textract', 'Transcribe', 'Kendra'], word: 'Clinical text and private health data.' },
  { say: 'Hide credit card numbers in call transcripts', right: 'Transcribe', others: ['Comprehend Medical', 'Lex', 'Connect'], word: 'Transcribe can redact personal data.' },
  { say: 'Check that a selfie shows the same person as a passport photo', right: 'Rekognition', others: ['Textract', 'Personalize', 'Lex'], word: 'Comparing faces.' },
]
/** Fixed shuffle: the right answer moves, but the same way each time. */
const optionsOf = (i: number) => {
  const list = [...ROUNDS[i].others]
  list.splice((i * 7 + 2) % 4, 0, ROUNDS[i].right)
  return list
}

/** Fourteen one-line cases. Speed and a streak. */
export function QuickCall() {
  const [answers, setAnswers] = useState<string[]>([])
  const [shown, setShown] = useState<string | null>(null)
  const i = answers.length
  const done = i === ROUNDS.length
  const right = answers.filter((a, k) => a === ROUNDS[k].right).length
  if (done) {
    const missed = ROUNDS.filter((r, k) => answers[k] !== r.right)
    return (
      <>
        <p className="try">The result of your quick round.</p>
        <div className="sort-now"><b>{right} of {ROUNDS.length} right</b><span>{missed.length ? 'Look at these again:' : 'You know every robot by its job.'}</span></div>
        {missed.length > 0 && <ul className="regions">{missed.map((m) => <li key={m.say}><b>{m.right}</b><span className="rule-why">{m.say}</span></li>)}</ul>}
        <div className="row-buttons"><button type="button" onClick={() => { setAnswers([]); setShown(null) }}>Play again</button></div>
      </>
    )
  }
  const round = ROUNDS[i]
  return (
    <>
      <p className="try">Name the robot from one line, as quickly as you can.</p>
      <div className="sort-now" aria-live="polite"><b style={{ fontSize: 22 }}>{round.say}</b><small>{i + 1} of {ROUNDS.length}, {right} right</small></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
        {optionsOf(i).map((o) => {
          const state = shown === null ? undefined : o === round.right ? { background: 'var(--ok)', color: 'var(--bg)' } : o === shown ? { background: 'var(--bad-bg)', borderColor: 'var(--bad)' } : undefined
          return <button key={o} type="button" style={state} disabled={shown !== null && o !== round.right && o !== shown} onClick={() => shown === null && setShown(o)}>{o}</button>
        })}
      </div>
      {shown !== null && (
        <>
          <p className={`result ${shown === round.right ? 'ok' : 'bad'}`} aria-live="polite"><b>{shown === round.right ? 'Right. ' : `It is ${round.right}. `}</b>{round.word}</p>
          <div className="row-buttons"><button type="button" className="primary" onClick={() => { setAnswers([...answers, shown]); setShown(null) }}>{i + 1 === ROUNDS.length ? 'See the result' : 'Next line'}</button></div>
        </>
      )}
    </>
  )
}
