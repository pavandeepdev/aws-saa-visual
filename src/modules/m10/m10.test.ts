import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterCrash, answers, devices, matches, mayEnter, nextRun, sayDays, seen, transferDays, useTruck, visit } from './logic.ts'

test('transfer times agree with the usual exam table at about 80% of the line', () => {
  const days = (tb: number, mbps: number) => transferDays(tb, mbps, 0.8)
  assert.equal(Math.round(days(10, 100)), 12)
  assert.equal(Math.round(days(10, 1000) * 24), 28)
  assert.ok(Math.abs(days(100, 100) - 124) < 10)
  assert.equal(Math.round(days(1000, 10000)), 12)
  assert.ok(useTruck(days(10, 100)) && !useTruck(days(10, 1000)))
  assert.deepEqual([devices(200), devices(211)], [1, 2])
  assert.deepEqual([sayDays(1 / 48), sayDays(0.5), sayDays(12), sayDays(120), sayDays(1157)], ['30 minutes', '12 hours', '12 days', '4 months', '3.2 years'])
})

test('a shelf serves until its time is over', () => {
  const first = visit({ until: 0 }, 0)
  assert.equal(first.hit, false)
  assert.equal(visit(first.shop, 23).hit, true)
  assert.equal(visit(first.shop, 24).hit, false)
})

test('an invalidation clears only the paths it names', () => {
  assert.ok(matches('/images/*', '/images/a.png') && !matches('/images/*', '/index.html') && matches('/*', '/index.html'))
  assert.equal(seen('/index.html', 3, 24, 4, ['/images/*']), 'old')
  assert.equal(seen('/index.html', 3, 24, 4, ['/index.html']), 'new')
  assert.equal(seen('/index.html', 20, 24, 4, []), 'new')
})

test('allowlist and blocklist are opposites', () => {
  assert.ok(mayEnter('allow', ['France'], 'France') && !mayEnter('allow', ['France'], 'Japan'))
  assert.ok(!mayEnter('block', ['France'], 'France') && mayEnter('block', ['France'], 'Japan'))
  assert.ok(mayEnter('none', [], 'Japan'))
})

test('a unicast address has one home, an anycast address answers nearby', () => {
  const own = ['a', 'b', 'c']
  assert.deepEqual([0, 1, 2].map((u) => answers('unicast', u, own, 'b')), [1, 1, 1])
  assert.deepEqual([0, 1, 2].map((u) => answers('anycast', u, own, 'b')), [0, 1, 2])
})

test('a changed file waits for the next run', () => {
  assert.equal(nextRun('hourly', 9.5), 10)
  assert.equal(nextRun('daily', 9.5), 26)
  assert.equal(nextRun('daily', 1), 2)
  assert.equal(nextRun('weekly', 9.5), 146)
  assert.equal(nextRun('weekly', 150), 314)
})

test('scratch loses data unless S3 has it', () => {
  assert.deepEqual([afterCrash('persistent', false), afterCrash('scratch', true), afterCrash('scratch', false)], ['kept', 'reload', 'lost'])
})
