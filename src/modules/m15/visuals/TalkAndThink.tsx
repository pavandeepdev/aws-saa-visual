import { useState, type ReactNode } from 'react'
import { Choice, Chooser, Flow, Glyph } from '../../../engine/kit/index.ts'
import { GOODS, suggest } from '../logic.ts'

export function PhoneBooking() {
  return (
    <Flow
      try="A patient calls the dentist at night. Follow the call."
      choose="Entrance"
      modes={[
        {
          label: 'By phone',
          nodes: [
            { id: 'u', at: [0, 0], label: 'Patient', icon: 'user' }, { id: 'c', at: [1, 0], label: 'Connect', icon: 'phone' }, { id: 'l', at: [2, 0], label: 'Lex', icon: 'robot' }, { id: 'f', at: [3, 0], label: 'Lambda', icon: 'function' }, { id: 'db', at: [3, 1.2], label: 'Calendar', icon: 'clock' },
          ],
          edges: [['u>c'], ['c>l'], ['l>f'], ['f>db']],
          steps: [
            { text: 'Connect answers the call. It is the phone system.', on: ['u', 'c', 'u>c'] },
            { text: 'Connect passes the voice to Lex. Lex turns it into text and finds the intent: BookAppointment.', on: ['c', 'l', 'c>l'] },
            { text: 'Lex starts a Lambda function with the details, such as the day and the time.', on: ['l', 'f', 'l>f'] },
            { text: 'Lambda writes the appointment. Lex tells the patient that it is done.', on: ['f', 'db', 'f>db'], tone: 'ok' },
          ],
        },
        {
          label: 'By website chat',
          nodes: [{ id: 'u', at: [0, 0], label: 'Visitor', icon: 'screen' }, { id: 'l', at: [1.3, 0], label: 'Lex', icon: 'robot' }, { id: 'f', at: [2.7, 0], label: 'Lambda', icon: 'function' }],
          edges: [['u>l', 'types'], ['l>f']],
          steps: [
            { text: 'No phone call, so no Connect. The website talks to Lex directly.', on: ['u', 'l', 'u>l'] },
            { text: 'The rest is the same. Lex understands, Lambda acts.', on: ['l', 'f', 'l>f'], tone: 'ok' },
          ],
        },
      ]}
    />
  )
}

const SAYINGS: { text: string; intent: string; day?: string; time?: string }[] = [
  { text: 'I need to see the dentist on Monday at nine', intent: 'BookAppointment', day: 'Monday', time: '9:00' },
  { text: 'Can I come in on Friday?', intent: 'BookAppointment', day: 'Friday' },
  { text: 'My tooth hurts, do you have time?', intent: 'BookAppointment' },
  { text: 'Forget my visit next week, please', intent: 'CancelAppointment', day: 'next week' },
]

/** Different words, same wish. */
export function FindTheIntent() {
  const [i, setI] = useState(0)
  const s = SAYINGS[i]
  const slots = [['Day', s.day], ['Time', s.time]] as const
  const missing = s.intent === 'BookAppointment' ? slots.find(([, v]) => !v)?.[0] : undefined
  return (
    <>
      <p className="try">Choose what the caller says. Lex looks for the wish behind the words.</p>
      <div className="choice stack" role="group" aria-label="The caller says">
        {SAYINGS.map((x, k) => <button key={x.text} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.text}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))', gap: 8 }} aria-live="polite">
        <div className="group in"><b>Intent</b><span>{s.intent.replace('Appointment', ' Appointment')}</span></div>
        {slots.map(([k, v]) => <div key={k} className={v ? 'group in' : 'group'}><b>{k}</b><span>{v ?? (missing ? 'missing' : 'not needed')}</span></div>)}
      </div>
      <p className="result ok" aria-live="polite">{missing ? <><b>Lex asks back: "Which {missing.toLowerCase()} suits you?" </b>It repeats this until every slot is filled.</> : <><b>Complete. </b>Lex hands the intent and the slots to Lambda.</>}</p>
    </>
  )
}

type Bit = [string, ('person' | 'place' | 'thing' | 'health')?]
const MAILS: { label: string; mood: number; bits: Bit[]; phrase: string }[] = [
  { label: 'Angry email', mood: 8, bits: [['The '], ['blue lamp', 'thing'], [' broke after one day and nobody in '], ['Madrid', 'place'], [' answers me.']], phrase: 'blue lamp, one day' },
  { label: 'Happy email', mood: 94, bits: [['Thank you, '], ['Tom', 'person'], ['. The '], ['garden chair', 'thing'], [' is perfect and came early.']], phrase: 'garden chair' },
  { label: 'Plain email', mood: 50, bits: [['Please send the '], ['invoice', 'thing'], [' to our office in '], ['Oslo', 'place'], ['.']], phrase: 'invoice, office' },
  { label: 'Doctor\'s note', mood: 50, bits: [['Patient '], ['Ana Silva', 'health'], [', born '], ['3 March 1980', 'health'], [', takes '], ['ibuprofen', 'thing'], [' for a sore knee.']], phrase: 'ibuprofen, sore knee' },
]

/** What Comprehend sees in a text. */
export function MoodDial() {
  const [i, setI] = useState(0)
  const m = MAILS[i]
  const medical = i === 3
  const angle = Math.PI * (1 - m.mood / 100)
  return (
    <>
      <p className="try">Choose a text. The dial shows the mood, and the marks show what Comprehend found.</p>
      <Choice label="Text" value={String(i)} onChange={(v) => setI(Number(v))} options={MAILS.map((x, k) => ({ value: String(k), label: x.label }))} />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.6fr)', gap: 14, alignItems: 'center' }}>
        <svg viewBox="0 0 200 132" role="img" aria-label={medical ? 'Mood is not measured' : `Mood ${m.mood} of 100`} style={{ width: '100%', opacity: medical ? 0.35 : 1 }}>
          <path d="M20 104a80 80 0 0 1 40-69" style={{ fill: 'none', stroke: '#e2483a', strokeWidth: 22 }} />
          <path d="M60 35a80 80 0 0 1 80 0" style={{ fill: 'none', stroke: 'var(--d-steel)', strokeWidth: 22 }} />
          <path d="M140 35a80 80 0 0 1 40 69" style={{ fill: 'none', stroke: '#1f6fae', strokeWidth: 22 }} />
          <path d={`M100 104L${100 + Math.cos(angle) * 62} ${104 - Math.sin(angle) * 62}`} style={{ stroke: 'var(--ink)', strokeWidth: 6 }} />
          <circle cx="100" cy="104" r="9" style={{ fill: 'var(--ink)' }} />
          <text x="4" y="128" style={{ font: '600 23px var(--head)', fill: 'var(--ink)' }}>Bad</text><text x="196" y="128" textAnchor="end" style={{ font: '600 23px var(--head)', fill: 'var(--ink)' }}>Good</text>
        </svg>
        <p style={{ background: 'var(--panel)', borderRadius: 6, padding: 14, fontSize: 18 }}>{m.bits.map(([t, kind], k): ReactNode => kind ? <mark key={k} style={kind === 'health' ? { background: '#e2483a', color: '#fff' } : undefined}>{t}</mark> : t)}</p>
      </div>
      <p className="result ok" aria-live="polite">
        {medical
          ? <><b>Comprehend Medical. </b>Red marks are protected health information (PHI): a name and a birth date. It also finds the medicine.</>
          : <><b>Sentiment: {m.mood > 60 ? 'positive' : m.mood < 40 ? 'negative' : 'neutral'}. </b>Names found: {m.bits.filter(([, k]) => k === 'person' || k === 'place').map(([t]) => t).join(', ')}. Key phrases: {m.phrase}.</>}
      </p>
      <p className="note">Texts and values are samples.</p>
    </>
  )
}

const FILES = [
  { name: 'office-map.pdf', text: 'Broken laptop? Bring it to room 12.', words: ['broken', 'laptop'] },
  { name: 'it-policy.docx', text: 'Lock your laptop. Report a broken screen.', words: ['broken', 'laptop'] },
  { name: 'laptop-order.xlsx', text: 'Order list for new laptops.', words: ['laptop'] },
  { name: 'party-2024.html', text: 'Photos from the summer party.', words: [] },
]

/** A list of files or an answer. */
export function AskTheLibrarian() {
  const [how, setHow] = useState<'words' | 'kendra'>('words')
  const [rated, setRated] = useState(false)
  const kendra = how === 'kendra'
  return (
    <>
      <p className="try">An employee asks: "Where do I hand in a broken laptop?" Compare both ways to search.</p>
      <Choice label="Search with" value={how} onChange={setHow} options={[{ value: 'words', label: 'Keyword search' }, { value: 'kendra', label: 'Kendra' }]} />
      {kendra ? (
        <div className="fork-answer" style={{ background: 'var(--panel)', borderRadius: 6, padding: 16 }} aria-live="polite">
          <strong>Room 12</strong>
          <span>From <code>office-map.pdf</code>, page 1</span>
          <div className="row-buttons"><button type="button" aria-pressed={rated} onClick={() => setRated(!rated)}>This helped me</button></div>
        </div>
      ) : (
        <ul className="regions" aria-live="polite">
          {[...FILES].sort((a, b) => b.words.length - a.words.length).map((f) => <li key={f.name} className={f.words.length ? '' : 'out'}><b>{f.name}</b><span className="rule-why">{f.words.length ? `contains: ${f.words.join(', ')}` : 'no match'}</span></li>)}
        </ul>
      )}
      <p className={`result ${kendra ? 'ok' : ''}`} aria-live="polite">{kendra ? <><b>One answer, with its source. </b>{rated ? 'Kendra remembers the feedback and moves this result up. That is incremental learning.' : 'It understood the question and read inside the document.'}</> : <><b>Three files contain the words. </b>The employee still has to open and read them.</>}</p>
    </>
  )
}

/** The basket changes the shelf at once. */
export function ShopShelf() {
  const [basket, setBasket] = useState<string[]>([])
  const toggle = (g: string) => setBasket(basket.includes(g) ? basket.filter((x) => x !== g) : [...basket, g])
  const picks = suggest(basket)
  return (
    <>
      <p className="try">Put things into the basket. Watch what the shop offers next.</p>
      <div className="choice" role="group" aria-label="Basket">
        <span className="choice-label">You bought</span>
        {Object.keys(GOODS).map((g) => <button key={g} type="button" aria-pressed={basket.includes(g)} onClick={() => toggle(g)}>{g}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8 }} aria-live="polite">
        {picks.map((p) => (
          <div key={p} className={basket.length ? 'group in' : 'group'} style={{ justifyItems: 'center', textAlign: 'center' }}>
            <svg viewBox="0 0 48 48" width="52" aria-hidden="true"><Glyph name="box" /></svg><b>{p}</b>
          </div>
        ))}
      </div>
      <p className={`result ${basket.length ? 'ok' : ''}`} aria-live="polite">{basket.length ? <><b>For you. </b>Each purchase is sent to Personalize as an event, and the suggestions change in real time.</> : <><b>The same shelf for everyone. </b>Without history the shop can only show best sellers.</>}</p>
      <p className="note">Products are samples. The real service learns from the behaviour of all customers.</p>
    </>
  )
}

export function BuildARobot() {
  return (
    <Flow
      try="Predict an exam score. Follow the work at the bench."
      modes={[{
        label: 'SageMaker AI',
        nodes: [
          { id: 'd', at: [0, 0], label: 'Old results', icon: 'file' }, { id: 'l', at: [1, 0], label: 'Label', icon: 'badge' }, { id: 'b', at: [2, 0], label: 'Build', icon: 'gear' }, { id: 't', at: [3, 0], label: 'Train, tune', icon: 'chart' },
          { id: 'm', at: [3, 1.3], label: 'Model', icon: 'robot' }, { id: 'n', at: [1.6, 1.3], label: 'New student', icon: 'user' }, { id: 'p', at: [3, 2.5], label: 'Score: 780', icon: 'badge' },
        ],
        edges: [['d>l'], ['l>b'], ['b>t'], ['t>m'], ['n>m', 'ask'], ['m>p']],
        steps: [
          { text: 'Collect old examples: years of experience, hours of study, and the score each person reached.', on: ['d'] },
          { text: 'Label the data. Each example needs the right answer next to it.', on: ['d', 'l', 'd>l'] },
          { text: 'Choose a method, train on the examples and tune it until the error is small.', on: ['l', 'b', 't', 'l>b', 'b>t'] },
          { text: 'Deploy the finished model. SageMaker runs it behind an endpoint, an address that programs can call.', on: ['t', 'm', 't>m'] },
          { text: 'Send the data of a new student. The model predicts the score.', on: ['n', 'm', 'p', 'n>m', 'm>p'], tone: 'ok' },
        ],
      }]}
    />
  )
}

export function ReadyOrOwn() {
  return (
    <Chooser
      try="Take a ready robot or build one? Answer as the exam question would."
      start="job"
      tree={{
        job: { ask: 'Does a ready robot do this job?', options: [{ label: 'Yes: speech, text, pictures, chat, recommendations', go: 'skill' }, { label: 'No, the task is special to our company', go: 'team' }] },
        skill: { ask: 'What does the question stress?', options: [{ label: 'Least effort, no machine learning experience', go: 'ready' }, { label: 'Full control over the model and its training', go: 'own' }] },
        team: { ask: 'Who will build the model?', options: [{ label: 'Our data scientists', go: 'own' }, { label: 'Analysts who write SQL on Aurora', go: 'aurora' }] },
        ready: { answer: 'The ready-made AI service', why: 'Rekognition, Textract, Transcribe, Polly, Translate, Lex, Comprehend, Kendra or Personalize.', clue: 'least development effort, no ML expertise' },
        own: { answer: 'Amazon SageMaker AI', why: 'All steps from data to a running model in one place.', clue: 'build, train, deploy, data scientists, own algorithm' },
        aurora: { answer: 'Aurora Machine Learning', why: 'SQL functions call SageMaker or Comprehend from inside the database.', clue: 'predictions with SQL, no ML experience' },
      }}
    />
  )
}
