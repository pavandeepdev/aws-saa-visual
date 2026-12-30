import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addKite, basket, blogStory, cheat, dayCost, knock, launch, newVisit, nextClick, pageStory, plan, rollout, serverFails, shopStory, visible, working, type Method } from './logic.ts'

test('stories: each step has one good move and one tempting wrong move, the last has none', () => {
  for (const story of [pageStory, shopStory, blogStory]) {
    story.slice(0, -1).forEach((s) => {
      assert.ok(s.pain, s.name)
      assert.equal(s.moves?.filter((m) => m.ok).length, 1, s.name)
      assert.ok((s.moves?.length ?? 0) >= 2, s.name)
    })
    assert.equal(story.at(-1)?.pain, undefined)
  }
})

test('zones: three zones are cheaper than two for the same promise', () => {
  assert.deepEqual(plan(6, 2), { each: 6, total: 12, left: 6 })
  assert.deepEqual(plan(6, 3), { each: 3, total: 9, left: 6 })
  for (let n = 1; n <= 12; n++) for (const z of [2, 3]) assert.ok(plan(n, z).left >= n)
})

test('price: committing to the minimum beats nothing and beats the peak', () => {
  for (let n = 0; n <= 10; n++) if (n !== 2) assert.ok(dayCost(2).cost < dayCost(n).cost, String(n))
  assert.equal(dayCost(2).idle, 0)
})

test('basket: what survives a click and a failure', () => {
  const run = (m: Method, ...steps: ((v: ReturnType<typeof newVisit>) => ReturnType<typeof newVisit>)[]) => basket(steps.reduce((v, s) => s(v), newVisit(m)))
  assert.equal(run('none', addKite, nextClick), 0)
  assert.equal(run('sticky', addKite, nextClick), 1)
  assert.equal(run('sticky', addKite, serverFails), 0)
  assert.equal(run('cookie', addKite, nextClick, serverFails), 1)
  assert.equal(run('store', addKite, nextClick, serverFails), 1)
  assert.ok(cheat(addKite(newVisit('cookie'))).cheated)
  assert.ok(!cheat(addKite(newVisit('store'))).cheated)
})

test('doors: only the chained groups pass every check', () => {
  const good = (d: Parameters<typeof knock>[0]) => knock(d).every((k) => k.want === k.got)
  assert.ok(good({ app: 'alb', db: 'app' }))
  assert.ok(!good({ app: 'all', db: 'app' }))
  assert.ok(!good({ app: 'alb', db: 'vpc' }))
  assert.ok(!good({ app: 'alb', db: 'ips' }))
})

test('photos: separate disks hide photos, a shared folder does not', () => {
  const p = { taken: [0, 1, 0], servers: 2, at: 0 }
  assert.deepEqual(visible(p, false), [true, false, true])
  assert.deepEqual(visible(p, true), [true, true, true])
})

test('launch: a golden image is fast, details stay out of it', () => {
  assert.ok(launch(['patch', 'install', 'code']).seconds < launch([]).seconds / 5)
  assert.equal(launch(['patch', 'install', 'code']).wrong.length, 0)
  assert.equal(launch(['address']).wrong.length, 1)
})

test('rollout: capacity never drops except with all at once and rolling', () => {
  const low = (p: keyof typeof rollout) => Math.min(...rollout[p].map(working))
  assert.equal(low('all'), 0)
  assert.equal(low('rolling'), 2)
  for (const p of ['extra', 'immutable', 'blue'] as const) assert.ok(low(p) >= 4, p)
})
