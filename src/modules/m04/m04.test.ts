import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calm, certificate, drain, examine, judge, nextTarget, plan, route, serve, serversToRun, share, staff, strength, watch } from './logic.ts'

test('scaling: only two AZs survive the loss of an AZ', () => {
  assert.deepEqual(strength('up', 12, 'none'), { all: 8, left: 8 })
  assert.equal(strength('up', 6, 'server').left, 0)
  assert.equal(strength('out', 6, 'server').left, 5)
  assert.equal(strength('out', 6, 'zone').left, 0)
  assert.equal(strength('ha', 6, 'zone').left, 3)
  assert.equal(serversToRun(4, 2).total, 8)
  assert.equal(serversToRun(4, 3).total, 6)
})

test('load balancer: in turn, and never to an unhealthy server', () => {
  assert.equal(nextTarget(-1, [true, true, true]), 0)
  assert.equal(nextTarget(0, [true, false, true]), 2)
  assert.equal(nextTarget(2, [true, true, true]), 0)
  assert.equal(nextTarget(0, [false, false, false]), -1)
})

test('health: a TCP check does not see a crashed application', () => {
  assert.equal(examine('tcp', 'crashed').healthy, true)
  assert.equal(examine('http', 'crashed').healthy, false)
  assert.equal(examine('tcp', 'blocked').healthy, false)
  assert.equal(examine('http', 'path').healthy, false)
  assert.equal(examine('http', 'path').serves, true)
  assert.equal(examine('tcp', 'crashed').serves, false)
})

test('health: interval times limit decides how long errors last', () => {
  assert.equal(watch(30, 2, 400).errors, 40)
  assert.equal(watch(60, 6, 400).errors, 340)
  assert.equal(watch(5, 2, 400).errors, 10)
  assert.equal(watch(5, 2, 50).away.length, 1)
  assert.equal(watch(30, 2, 50).away.length, 0)
  assert.equal(watch(5, 2, 50).missing, 45)
})

test('alb: the first matching rule wins', () => {
  const both = { host: 'api.example.com', path: '/images/a.png' }
  assert.equal(route(['host', 'path', 'query'], both), 'host')
  assert.equal(route(['path', 'host', 'query'], both), 'path')
  assert.equal(route(['host', 'path', 'query'], { host: 'www.example.com', path: '/' }), 'default')
})

test('sticky: uneven load, but nobody is forgotten', () => {
  assert.ok(serve('none').forgotten > 0)
  assert.deepEqual(serve('none').load, [4, 4, 4])
  assert.equal(serve('sticky').forgotten, 0)
  assert.deepEqual(serve('sticky').load, [8, 2, 2])
  assert.equal(serve('shared').forgotten, 0)
  assert.deepEqual(serve('shared').load, [4, 4, 4])
})

test('cross-zone: the exam example with 2 and 8 servers', () => {
  assert.deepEqual(share(2, 8, true), { a: 10, b: 10 })
  assert.deepEqual(share(2, 8, false), { a: 25, b: 6.25 })
})

test('certificates: one on the classic, one per name with SNI', () => {
  assert.equal(certificate('classic', 'blog.com').ok, false)
  assert.equal(certificate('alb', 'blog.com').ok, true)
})

test('draining: a long delay finishes more, a short one leaves sooner', () => {
  assert.deepEqual(drain(0), { done: 0, cut: 5, gone: 0 })
  assert.deepEqual(drain(300), { done: 4, cut: 1, gone: 300 })
  assert.deepEqual(drain(3600), { done: 5, cut: 0, gone: 900 })
})

test('auto scaling group: never under min, never over max', () => {
  const day = staff(2, 8)
  assert.ok(day.every((s) => s.run >= 2 && s.run <= 8))
  assert.ok(day.some((s) => s.short > 0) && day.some((s) => s.idle > 0))
  assert.ok(staff(1, 12).every((s) => s.short === 0 && s.idle === 0))
})

test('policies: forecast and tracking together miss the least', () => {
  const short = (p: Parameters<typeof plan>[0]) => judge(plan(p)).short
  assert.ok(short('both') < short('tracking'))
  assert.ok(short('both') < short('predictive'))
  assert.ok(short('scheduled') > 0)
})

test('policies: predictive scaling alone never scales in', () => {
  const run = plan('predictive')
  assert.ok(run.every((n, i) => i === 0 || n >= run[i - 1]))
  assert.ok(plan('both').at(-1)! < run.at(-1)!)
})

test('cooldown: too short overshoots, too long stays hot', () => {
  assert.equal(calm(6, 5).peak, 6)
  assert.ok(calm(1, 5).peak > 10)
  assert.ok(calm(15, 5).hot > calm(6, 5).hot)
  assert.ok(calm(2, 1).hot < calm(6, 5).hot)
})
