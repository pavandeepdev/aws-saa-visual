/* Checks every module. Run one module with: MODULE=m02 npm test */
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import type { ModuleContent } from '../engine/types.ts'
import { catalog } from './catalog.ts'

const only = process.env.MODULE
const here = import.meta.dirname
const ids = readdirSync(here).filter((d) => /^m\d\d$/.test(d) && existsSync(`${here}/${d}/content.ts`) && (!only || only.split(',').includes(d)))

for (const id of ids) {
  const { concepts, questions, cards, versus }: ModuleContent = await import(`./${id}/content.ts`)
  const names = concepts.map((c) => c.id)

  test(`${id}: is in the catalog and its stops run 1, 2, 3`, () => {
    assert.ok(catalog.some((m) => m.id === id))
    assert.deepEqual(concepts.map((c) => c.stop), concepts.map((_, i) => i + 1))
    assert.equal(new Set(names).size, names.length)
  })

  test(`${id}: every concept is taught, asked and recalled`, () => {
    for (const c of concepts) {
      assert.ok(c.plain.length && c.clues.length >= 2 && c.expert.length >= 2 && c.trap && c.hook, c.id)
      assert.ok(questions.some((q) => q.concept === c.id), `no question for ${c.id}`)
      assert.ok(cards.some((k) => k.concept === c.id), `no card for ${c.id}`)
    }
    assert.ok(versus.length > 0, 'no versus table')
    for (const v of versus) for (const r of v.rows) assert.equal(r.cells.length, v.columns.length, `${v.title}: ${r.label}`)
  })

  test(`${id}: questions are sound`, () => {
    const all = [...questions, ...cards]
    assert.equal(new Set(all.map((x) => x.id)).size, all.length, 'repeated id')
    for (const x of all) assert.ok(names.includes(x.concept), `${x.id}: unknown concept ${x.concept}`)
    for (const q of questions) {
      assert.ok(q.options.length >= 4 && q.options.every((o) => o.text && o.why), `${q.id}: options`)
      assert.equal(new Set(q.correct).size, q.correct.length, q.id)
      assert.ok(q.correct.length >= 1 && q.correct.length <= 2 && q.correct.every((i) => q.options[i]), `${q.id}: correct`)
      assert.equal(/\bTWO\b/.test(q.text), q.correct.length === 2, `${q.id}: say TWO when two are correct`)
      assert.ok(q.keywords.length > 0, `${q.id}: keywords`)
      for (const k of q.keywords) assert.ok(q.text.includes(k), `${q.id}: "${k}" is not in the text`)
    }
  })

  test(`${id}: the answer cannot be guessed from its place or length`, () => {
    const single = questions.filter((q) => q.correct.length === 1)
    for (const place of [0, 1, 2, 3]) {
      const share = single.filter((q) => q.correct[0] === place).length / single.length
      assert.ok(share <= 0.4, `${Math.round(share * 100)}% of answers are option ${place + 1}`)
    }
    const longest = single.filter((q) => q.options.every((o, i) => i === q.correct[0] || o.text.length < q.options[q.correct[0]].text.length))
    assert.ok(longest.length / single.length <= 0.5, `the right answer is the longest in ${longest.length} of ${single.length}: ${longest.map((q) => q.id).join(' ')}`)
  })
}
