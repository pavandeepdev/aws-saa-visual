import { Fragment, useState, type ReactNode } from 'react'
import { Choice, Flow, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { moderate, PHOTOS } from '../logic.ts'

const SAY = { block: ['Blocked', 'var(--bad)'], review: ['A person checks', 'var(--orange-text)'], publish: ['Published', 'var(--ok)'] } as const

/** Two lines on the confidence scale. */
export function Moderation() {
  const [low, setLow] = useState(50)
  const [high, setHigh] = useState(80)
  const top = Math.max(low, high)
  const results = PHOTOS.map((p) => moderate(p.score, low, top))
  const review = results.filter((r) => r === 'review').length
  return (
    <>
      <p className="try">Rekognition gives each photo a score: how sure it is that the photo is not suitable. Move both lines.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(96px, 1fr))', gap: 8 }}>
        {PHOTOS.map((p, i) => (
          <div key={p.name} style={{ background: 'var(--panel)', borderRadius: 8, padding: 8, display: 'grid', justifyItems: 'center', textAlign: 'center', fontSize: 14, border: `3px solid ${SAY[results[i]][1]}` }}>
            <svg viewBox="0 0 48 48" width="56" style={{ maxWidth: '100%' }} aria-hidden="true"><Glyph name={p.icon} /></svg>
            <b>{p.name}</b><span>{p.score}% sure</span><b style={{ color: SAY[results[i]][1] }}>{SAY[results[i]][0]}</b>
          </div>
        ))}
      </div>
      <label className="slider"><span>Send to a person from {low}%</span><input type="range" min="10" max="95" step="5" value={low} onChange={(e) => setLow(Number(e.target.value))} /></label>
      <label className="slider"><span>Block at once from {top}%</span><input type="range" min="10" max="95" step="5" value={high} onChange={(e) => setHigh(Number(e.target.value))} /></label>
      <p className={`result ${results[3] === 'publish' || results[0] === 'block' ? 'bad' : 'ok'}`} aria-live="polite">
        {results[3] === 'publish' ? <><b>The robbery was published. </b>The lines are too high.</>
          : results[0] === 'block' ? <><b>The beach party was blocked. </b>The lines are too low. This is a false alarm.</>
            : <><b>{review} {review === 1 ? 'photo goes' : 'photos go'} to a person. </b>In exam answers this human check is Amazon Augmented AI (A2I).</>}
      </p>
      <p className="note">Photos and scores are samples.</p>
    </>
  )
}

const FIELDS = [['Name', 'Maria Lopez'], ['Date', '12 May 2026'], ['Total', '90.00']]

/** The same scan, read in two ways. */
export function FormReader() {
  const [mode, setMode] = useState<'plain' | 'forms'>('plain')
  const [pick, setPick] = useState(2)
  const forms = mode === 'forms'
  return (
    <>
      <p className="try">Compare simple text reading with Textract. Then select a line on the scan.</p>
      <Choice label="Read the scan with" value={mode} onChange={setMode} options={[{ value: 'plain', label: 'Simple text reading' }, { value: 'forms', label: 'Textract forms' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.2fr)', gap: 12 }}>
        <div style={{ background: '#fff', color: '#10223a', padding: 12, borderRadius: 4, transform: 'rotate(-1.5deg)', display: 'grid', gap: 6, border: '1px solid #10223a' }}>
          <b>Claim form</b>
          {FIELDS.map(([k, v], i) => (
            <button key={k} type="button" aria-label={`Select ${k}`} onClick={() => setPick(i)} style={{ background: pick === i ? '#ffd9bd' : '#fff', color: '#10223a', border: '1.5px solid #8296aa', justifyContent: 'space-between', padding: '4px 8px', gap: 6, flexWrap: 'wrap' }}>
              <span>{k}</span><i style={{ fontFamily: 'cursive', color: '#0a5fa5' }}>{v}</i>
            </button>
          ))}
        </div>
        <pre className="stmt" style={{ borderColor: forms ? 'var(--ok)' : 'var(--line)' }}>
          {forms ? <>{'{\n'}{FIELDS.map(([k, v], i) => <span key={k} style={pick === i ? { background: 'var(--orange)', color: 'var(--orange-ink)' } : undefined}>{`  "${k}": "${v}"${i < 2 ? ',' : ''}\n`}</span>)}{'}'}</> : `Claim form Name Date\nMaria Lopez 12 May 2026\nTotal 90.00`}
        </pre>
      </div>
      <p className={`result ${forms ? 'ok' : 'bad'}`} aria-live="polite">{forms ? <><b>{FIELDS[pick][0]} belongs to {FIELDS[pick][1]}. </b>A program can store this in the right column, also when it was written by hand.</> : <><b>Words, but no order. </b>Which word is the name, and which is the date? A program cannot tell.</>}</p>
    </>
  )
}

export function WhoReadsIt() {
  return (
    <Sorter
      try="Three robots deal with words and pictures. Who gets the job?"
      bins={[{ id: 'r', label: 'Rekognition', hint: 'Looks' }, { id: 't', label: 'Textract', hint: 'Reads scans' }, { id: 'c', label: 'Comprehend', hint: 'Understands' }]}
      items={[
        { name: 'Handwritten claim forms', bin: 't', why: 'Handwriting and form fields.' },
        { name: 'Is there a dog in the photo?', bin: 'r', why: 'Labels for a picture.' },
        { name: 'Are these reviews positive?', bin: 'c', why: 'Sentiment of text.' },
        { name: 'Passport number from a scan', bin: 't', why: 'Data from an identity document.' },
        { name: 'Is this the same face?', bin: 'r', why: 'Face comparison.' },
        { name: 'Which companies does the article name?', bin: 'c', why: 'Names in text are called entities.' },
        { name: 'A table in a PDF report', bin: 't', why: 'Rows and columns stay in order.' },
        { name: 'Violent images', bin: 'r', why: 'Content moderation.' },
      ]}
    />
  )
}

/** A call, line by line, with the options that the exam names. */
export function CallWriter() {
  const [on, setOn] = useState({ redact: false, language: false, speakers: false })
  const flip = (k: keyof typeof on) => setOn({ ...on, [k]: !on[k] })
  const secret = (t: string) => (on.redact ? <mark>[PII]</mark> : <u>{t}</u>)
  const lines: [string, ReactNode][] = [
    ['Agent', <>Hello, how can I help?</>],
    ['Customer', <>My name is {secret('Maria Lopez')} and my card is {secret('4111 2222')}.</>],
    ['Customer', on.language ? <>¿Habla español?</> : <>Abla is panel?</>],
  ]
  return (
    <>
      <p className="try">Transcribe listens to a call. Switch its options on.</p>
      <svg viewBox="0 0 460 62" role="img" aria-label="Sound of the call" style={{ width: '100%', background: 'var(--panel)', borderRadius: 8 }}>
        {Array.from({ length: 64 }, (_, i) => { const h = 6 + Math.abs(Math.sin(i * 1.7) * Math.cos(i / 5)) * 44; return <rect key={i} x={8 + i * 7} y={31 - h / 2} width="4" height={h} rx="2" style={{ fill: 'var(--orange-text)' }} /> })}
      </svg>
      <div className="choice" role="group" aria-label="Options">
        <button type="button" aria-pressed={on.redact} onClick={() => flip('redact')}>Hide personal data</button>
        <button type="button" aria-pressed={on.language} onClick={() => flip('language')}>Find the language</button>
        <button type="button" aria-pressed={on.speakers} onClick={() => flip('speakers')}>Name the speakers</button>
      </div>
      <div style={{ background: 'var(--panel)', borderRadius: 6, padding: 14, display: 'grid', gap: 8 }} aria-live="polite">
        {lines.map(([who, line], i) => <p key={i}>{on.speakers && <b>{who}: </b>}{line}</p>)}
      </div>
      <p className={`result ${on.redact ? 'ok' : 'bad'}`} aria-live="polite">{on.redact ? <><b>Safe to share. </b>In the exam this is called PII redaction.</> : <><b>A name and a card number are in the text. </b>If the question says they must not appear, turn on redaction.</>}{!on.language && ' The last line is wrong, because the caller changed the language.'}</p>
      <p className="note">The call is invented.</p>
    </>
  )
}

const MARKS = { none: 'Plain', pause: 'Pause', strong: 'Emphasis', whisper: 'Whisper' } as const

/** Text to speech with a lexicon and SSML. */
export function ParrotVoice() {
  const [lexicon, setLexicon] = useState(false)
  const [mark, setMark] = useState<keyof typeof MARKS>('none')
  const words = ['Welcome', 'to', ...(lexicon ? ['Amazon', 'Web', 'Services'] : ['A', 'W', 'S']), 'today']
  const spoken = words.join(' ')
  const code = { none: 'Welcome to AWS today', pause: 'Welcome <break time="1s"/> to AWS today', strong: 'Welcome to AWS <emphasis>today</emphasis>', whisper: 'Welcome to AWS <amazon:effect name="whispered">today</amazon:effect>' }[mark]
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
  const speak = () => {
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(mark === 'pause' ? spoken.replace('Welcome ', 'Welcome. ') : spoken))
  }
  return (
    <>
      <p className="try">The parrot reads one sentence. Add a lexicon, then add a mark.</p>
      <label className="check"><input type="checkbox" checked={lexicon} onChange={(e) => setLexicon(e.target.checked)} /> Lexicon: AWS is spoken as Amazon Web Services</label>
      <Choice label="SSML mark" value={mark} onChange={setMark} options={Object.entries(MARKS).map(([value, label]) => ({ value: value as keyof typeof MARKS, label }))} />
      <pre className="stmt">{code}</pre>
      <div role="img" aria-label={`Spoken: ${spoken}`} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, minHeight: 92, padding: 14, background: 'var(--sky)', borderRadius: 8 }}>
        {words.map((w, i) => {
          const last = i === words.length - 1
          const size = last && mark === 'strong' ? { fontSize: 28, padding: '14px 18px' } : last && mark === 'whisper' ? { fontSize: 14, padding: '2px 10px', opacity: 0.75 } : { fontSize: 18, padding: '7px 12px' }
          return (
            <Fragment key={i}>
              {i === 1 && mark === 'pause' && <span style={{ padding: '7px 12px', fontSize: 14, borderRadius: 8, border: '2px dashed light-dark(#10223a,#fff)' }}>1 s silence</span>}
              <span style={{ ...size, borderRadius: 8, background: 'var(--orange)', color: 'var(--orange-ink)', fontFamily: 'var(--head)', fontWeight: 600 }}>{w}</span>
            </Fragment>
          )
        })}
      </div>
      {canSpeak && <div className="row-buttons"><button type="button" onClick={speak}>Hear the sentence</button></div>}
      <p className="result ok" aria-live="polite"><b>{lexicon ? 'The lexicon works in every text. ' : 'Without a lexicon the letters are read one by one. '}</b>{mark === 'none' ? 'SSML marks change one place in one text.' : `SSML: ${MARKS[mark].toLowerCase()} in this sentence only.`}</p>
      <p className="note">The button uses the voice of your browser, not Polly, and it ignores emphasis and whisper.</p>
    </>
  )
}

export function VoiceChain() {
  return (
    <Flow
      try="Translate accepts text only. See what must come before and after it."
      choose="The task"
      modes={[
        {
          label: 'Dub a video',
          nodes: [
            { id: 'v', at: [0, 0], label: 'English video', icon: 'camerafilm' }, { id: 'ts', at: [1.5, 0], label: 'Transcribe', icon: 'robot' }, { id: 'tl', at: [3, 0], label: 'Translate', icon: 'robot' },
            { id: 'p', at: [3, 1.3], label: 'Polly', icon: 'robot' }, { id: 'o', at: [1.5, 1.3], label: 'Spanish\nvoice', icon: 'topic' },
          ],
          edges: [['v>ts', 'sound'], ['ts>tl', 'text'], ['tl>p', 'text'], ['p>o', 'sound']],
          steps: [
            { text: 'Transcribe listens and writes the English text. You could stop here for English subtitles.', on: ['v', 'ts', 'v>ts'] },
            { text: 'Translate turns the English text into Spanish. You could stop here for Spanish subtitles.', on: ['ts', 'tl', 'ts>tl'] },
            { text: 'Polly speaks the Spanish text.', on: ['tl', 'p', 'o', 'tl>p', 'p>o'], tone: 'ok' },
          ],
        },
        {
          label: 'Without Transcribe',
          nodes: [{ id: 'v', at: [0, 0], label: 'English video', icon: 'camerafilm' }, { id: 'tl', at: [1.5, 0], label: 'Translate', icon: 'robot' }, { id: 'p', at: [3, 0], label: 'Polly', icon: 'robot' }],
          edges: [['v>tl', 'sound'], ['tl>p']],
          steps: [
            { text: 'Translate gets sound. It cannot listen, so the chain stops at the first step.', on: ['v'], off: ['v>tl', 'tl'], tone: 'bad' },
            { text: 'Remember the order: write it down, translate it, speak it.', on: ['v'], off: ['tl', 'p', 'v>tl', 'tl>p'], tone: 'bad' },
          ],
        },
      ]}
    />
  )
}
