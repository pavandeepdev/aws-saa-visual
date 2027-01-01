import assert from 'node:assert/strict'
import { test } from 'node:test'
import { catalog } from '../modules/catalog.ts'
import { isCorrect } from './grade.ts'
import { buildMock, clock, DOMAINS, domainScores, seededOrder } from './mock.ts'
import { breakLong, markPhrases, sentence } from './text.ts'
import { addDays, isDue, review } from './review.ts'

test('review: gaps grow 1, 3, 7, 14 and then stay at 14', () => {
  let s = review(undefined, true, '2026-12-30')
  assert.deepEqual(s, { level: 1, due: '2026-12-31' })
  const gaps = [3, 7, 14, 14]
  for (const g of gaps) {
    const day = s.due
    s = review(s, true, day)
    assert.equal(s.due, addDays(day, g))
  }
})

test('review: a miss starts over and is due today', () => {
  const s = review({ level: 3, due: '2026-12-30' }, false, '2026-12-30')
  assert.deepEqual(s, { level: 0, due: '2026-12-30' })
  assert.ok(isDue(s, '2026-12-30'))
  assert.ok(!isDue({ level: 1, due: '2026-12-31' }, '2026-12-30'))
})

test('grade: needs the exact set, in any order', () => {
  assert.ok(isCorrect([2, 0], [0, 2]))
  assert.ok(!isCorrect([0], [0, 2]))
  assert.ok(!isCorrect([0, 1], [0, 2]))
})

test('text: marks phrases, also when they overlap or are missing', () => {
  assert.deepEqual(markPhrases('a cheap fast db', ['fast', 'cheap', 'nope']).filter((p) => p.marked).map((p) => p.text), ['cheap', 'fast'])
  assert.equal(markPhrases('abcdef', ['bcd', 'cde']).map((p) => p.text).join(''), 'abcdef')
  assert.equal(sentence('Go'), 'Go.')
  assert.equal(sentence('Go!'), 'Go!')
})

test('mock: right size, no repeats, domains weighted like the exam', () => {
  const pool = DOMAINS.flatMap((d) => Array.from({ length: 60 }, (_, i) => ({ id: `${d.id}${i}`, domain: d.id })))
  for (const size of [20, 65]) {
    const m = buildMock(pool, size)
    assert.equal(m.length, size)
    assert.equal(new Set(m).size, size)
    for (const d of DOMAINS) assert.ok(Math.abs(m.filter((q) => q.domain === d.id).length - (size * d.weight) / 100) <= 1.5)
  }
})

test('mock: a short domain is topped up from the others', () => {
  const pool = [...Array.from({ length: 70 }, (_, i) => ({ id: `s${i}`, domain: 'secure' as const })), { id: 'c', domain: 'cost' as const }]
  assert.equal(buildMock(pool, 65).length, 65)
})

test('mock: clock and domain scores', () => {
  assert.equal(clock(130 * 60_000), '2:10:00')
  assert.equal(clock(-5), '0:00:00')
  assert.deepEqual(domainScores([{ domain: 'cost', right: true }, { domain: 'cost', right: false }]).map((d) => [d.id, d.right, d.total]), [['cost', 1, 2]])
})

test('options: the order is complete, repeatable and fair', () => {
  assert.deepEqual(seededOrder(5, 'a'), seededOrder(5, 'a'))
  const first = [0, 0, 0, 0]
  for (let i = 0; i < 4000; i++) {
    const order = seededOrder(4, `${i}q1`)
    assert.deepEqual([...order].sort(), [0, 1, 2, 3])
    first[order[0]]++
  }
  for (const n of first) assert.ok(n > 850 && n < 1150, `option opens ${n} of 4000 times`)
})

test('long names: break between their parts, short names stay whole', () => {
  assert.deepEqual(breakLong('Use aws:MultiFactorAuthPresent here'), ['Use ', 'aws:', 'Multi', 'Factor', 'Auth', 'Present', ' here'])
  assert.deepEqual(breakLong('StatusCheckFailed_System'), ['Status', 'Check', 'Failed_', 'System'])
  assert.deepEqual(breakLong('CloudFront with DynamoDB'), ['CloudFront with DynamoDB'])
})

test('progress: the catalog knows how many topics each module has', async () => {
  for (const m of catalog) assert.equal(m.topics, (await import(`../modules/${m.id}/content.ts`)).concepts.length, m.id)
})
