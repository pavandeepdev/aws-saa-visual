import { useState } from 'react'
import { isDue, localDate, review, type CardState } from './review.ts'
import { sentence } from './text.ts'
import type { CourseModule } from './types.ts'
import { useStored } from './useStored.ts'

export function Recall({ module }: { module: CourseModule }) {
  const { Scene, cards, concepts } = module
  const [states, setStates] = useStored<Record<string, CardState>>(`${module.id}:cards`, {})
  // The queue is fixed when the session starts. A missed card goes to the back.
  const [queue, setQueue] = useState(() => cards.filter((c) => isDue(states[c.id], localDate(new Date()))).map((c) => c.id))
  const [shown, setShown] = useState(false)
  const card = cards.find((c) => c.id === queue[0])

  const answer = (knew: boolean) => {
    const id = queue[0]
    setStates({ ...states, [id]: review(states[id], knew, localDate(new Date())) })
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), id])
    setShown(false)
  }

  if (!card) {
    const next = cards.map((c) => states[c.id]?.due).filter(Boolean).sort()[0]
    const [y, m, d] = (next ?? localDate(new Date())).split('-').map(Number)
    return (
      <section className="band recall-done">
        <h1>You have walked the whole picture</h1>
        <p>Next review: <b>{new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</b>. Cards you know come back after 1, 3, 7 and 14 days.</p>
        <p className="row-buttons">
          <a className="button primary" href={`#/${module.id}/exam`}>Try exam questions</a>
          <a className="button" href="#/">All modules</a>
          <button type="button" onClick={() => { setQueue(cards.map((c) => c.id)); setShown(false) }}>Walk again now</button>
        </p>
        <Scene />
      </section>
    )
  }

  const concept = concepts.find((c) => c.id === card.concept)!
  return (
    <section className="band recall">
      <Scene focus={concept.stop} hideWords={!shown} />
      <div className="card">
        <p className="where"><span className="num">{concept.stop}</span>{concept.picture}</p>
        <h1>{card.front}</h1>
        {shown ? (
          <>
            <p className="back" aria-live="polite">{card.back}</p>
            <p className="note">{sentence(concept.hook)} {concept.hookWhy}</p>
            <p className="row-buttons">
              <button type="button" className="primary" onClick={() => answer(true)}>I knew it</button>
              <button type="button" onClick={() => answer(false)}>Not yet</button>
            </p>
          </>
        ) : (
          <>
            <p>Say the answer aloud before you look.</p>
            <p className="row-buttons"><button type="button" className="primary" onClick={() => setShown(true)}>Show the answer</button></p>
          </>
        )}
        <p className="note">{queue.length} {queue.length === 1 ? 'card' : 'cards'} left today. Progress is saved in this browser.</p>
      </div>
    </section>
  )
}
