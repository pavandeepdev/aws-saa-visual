import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { cleanCode, merge, newCode, showCode } from './merge.ts'

const folder = mkdtempSync(join(tmpdir(), 'aws-saa-visual-'))
process.env.TURSO_DATABASE_URL = `file:${join(folder, 'test.db')}`
after(() => rmSync(folder, { recursive: true, force: true }))
const { POST } = await import('../../api/progress.js')
const send = async (body: unknown) => {
  const res = await POST(new Request('http://x/api/progress', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }))
  return { status: res.status, body: await res.json() }
}

test('codes: new ones are valid and survive how people type them', () => {
  const code = newCode()
  assert.equal(cleanCode(showCode(code)), code)
  assert.equal(cleanCode(` ${showCode(code).toLowerCase()} `), code)
  assert.equal(cleanCode('oil00-00000-00000-00000'), '01100000000000000000')
  assert.equal(cleanCode('abc'), null)
  assert.equal(cleanCode('UUUUU-UUUUU-UUUUU-UUUUU'), null)
})

test('merge: topics ticked or cleared on either device are kept', () => {
  const m = (b: string[] | null, l: string[], r: string[]) => JSON.parse(merge('m01:done', b && JSON.stringify(b), JSON.stringify(l), JSON.stringify(r)))
  assert.deepEqual(m(null, ['a', 'b'], ['b', 'c']), ['b', 'c', 'a'])
  assert.deepEqual(m(['a', 'b'], ['b'], ['a', 'b', 'c']), ['b', 'c'])
  assert.deepEqual(m(['a'], ['a', 'x'], []), ['x'])
  assert.deepEqual(m(['a'], ['a'], []), [])
})

test('merge: cards and best scores', () => {
  const c = (level: number) => ({ level, due: '2027-01-01' })
  const m = (b: object, l: object, r: object) => JSON.parse(merge('m01:cards', JSON.stringify(b), JSON.stringify(l), JSON.stringify(r)))
  assert.deepEqual(m({ a: c(1), b: c(1) }, { a: c(0), b: c(1) }, { a: c(1), b: c(2) }), { a: c(0), b: c(2) })
  assert.deepEqual(m({}, { a: c(3) }, { a: c(1), b: c(1) }), { a: c(3), b: c(1) })
  const best = (right: number) => JSON.stringify({ right, total: 10 })
  assert.equal(merge('m01:best', null, best(9), best(5)), best(9))
  assert.equal(merge('m01:best', null, best(4), best(5)), best(5))
})

test('api: saves, refuses stale changes, keeps learners apart', async () => {
  const code = newCode(), key = 'm01:done'
  assert.equal((await send({ code, changes: {} })).status, 404)
  let r = await send({ code, create: true, changes: { [key]: { value: '["a"]', base: 0 } } })
  assert.deepEqual(r.body.items, { [key]: { value: '["a"]', version: 1 } })
  r = await send({ code, changes: { [key]: { value: '["a","b"]', base: 1 } } })
  assert.deepEqual(r.body.items[key], { value: '["a","b"]', version: 2 })
  for (const base of [0, 1]) {
    r = await send({ code, changes: { [key]: { value: '["stale"]', base } } })
    assert.deepEqual(r.body.items[key], { value: '["a","b"]', version: 2 })
  }
  assert.deepEqual((await send({ code: newCode(), create: true, changes: {} })).body.items, {})
})

test('api: refuses anything that is not progress', async () => {
  const code = newCode()
  const bad = [
    'not json', 'null', { code: 'short', changes: {} }, { code }, { code, changes: [] },
    { code, changes: { other: { value: '[]', base: 0 } } },
    { code, changes: { 'm22:done': { value: '[]', base: 0 } } },
    { code, changes: { 'm01:done': { value: '{}', base: 0 } } },
    { code, changes: { 'm01:done': { value: '["a"]', base: -1 } } },
    { code, changes: { 'm01:cards': { value: '{"a":{"level":"x"}}', base: 0 } } },
    { code, changes: { 'm01:best': { value: 'null', base: 0 } } },
    { code, changes: { 'm01:done': { value: JSON.stringify(['a'.repeat(9000)]), base: 0 } } },
  ]
  for (const body of bad) assert.equal((await send(body)).status, 400, JSON.stringify(body).slice(0, 80))
  assert.equal((await send('x'.repeat(200_001))).status, 413)
})
