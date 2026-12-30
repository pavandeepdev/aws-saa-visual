import { seededOrder } from './mock.ts'
import type { Question } from './types.ts'
import { markPhrases } from './text.ts'

/** Add or remove an option, never going past the number the question asks for. */
export function nextPick(q: Question, picked: number[], i: number): number[] {
  if (q.correct.length === 1) return [i]
  if (picked.includes(i)) return picked.filter((x) => x !== i)
  return picked.length < q.correct.length ? [...picked, i] : picked
}

export function QuestionCard({ q, name, seed, picked, checked, onPick, heading: Heading = 'h1' }: {
  q: Question
  /** Unique on the page. Groups the radio buttons. */
  name: string
  /** Decides the order of the options, so nobody learns the position instead of the answer. */
  seed: string
  /** Indexes into q.options, whatever order they are shown in. */
  picked: number[]
  checked: boolean
  onPick: (picked: number[]) => void
  heading?: 'h1' | 'h3'
}) {
  const many = q.correct.length > 1
  return (
    <div className="question">
      <Heading className="question-text">
        {checked ? markPhrases(q.text, q.keywords).map((p, i) => (p.marked ? <mark key={i}>{p.text}</mark> : p.text)) : q.text}
      </Heading>
      {checked && <p className="note">The marked words decide the answer.</p>}
      <fieldset disabled={checked}>
        <legend>{many ? `Choose ${q.correct.length}` : 'Choose one'}</legend>
        {seededOrder(q.options.length, seed).map((i) => {
          const o = q.options[i]
          const right = q.correct.includes(i)
          const state = !checked ? '' : right ? ' right' : picked.includes(i) ? ' wrong' : ' other'
          return (
            <label key={i} className={`option${state}`}>
              <input type={many ? 'checkbox' : 'radio'} name={name} id={`${name}-${i}`} checked={picked.includes(i)} onChange={() => onPick(nextPick(q, picked, i))} />
              <span>
                {o.text}
                {checked && <small><b>{right ? 'Correct. ' : 'Not this. '}</b>{o.why}</small>}
              </span>
            </label>
          )
        })}
      </fieldset>
    </div>
  )
}
