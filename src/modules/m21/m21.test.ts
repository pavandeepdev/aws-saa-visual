import assert from 'node:assert/strict'
import { test } from 'node:test'
import { anomalies, buildBucket, buildOrder, changeSet, clockCheck, DOMAINS, expectedRight, forecast, guessChance, lambdaFit, mailFate, overBudget, PARTS, patchRun, timePlan, totalPercent, weekHours } from './logic.ts'

test('cloudformation builds in the right order and only changes what differs', () => {
  assert.deepEqual(buildOrder([...PARTS]), [['fw', 'bucket'], ['db'], ['web'], ['lb']])
  assert.deepEqual(buildOrder(['web', 'bucket']), [['bucket', 'web']])
  assert.deepEqual(buildOrder([]), [])
  assert.deepEqual(changeSet(['fw', 'db'], ['fw', 'lb']), { add: ['db'], remove: ['lb'] })
})

test('service role: the user needs PassRole, the role needs the permission', () => {
  const base = { stack: true, withRole: true, pass: true, roleS3: true, userS3: false }
  assert.equal(buildBucket(base), 'ok')
  assert.equal(buildBucket({ ...base, pass: false }), 'no-pass')
  assert.equal(buildBucket({ ...base, roleS3: false, userS3: true }), 'role-weak')
  assert.equal(buildBucket({ ...base, withRole: false }), 'user-weak')
  assert.equal(buildBucket({ ...base, stack: false }), 'no-stack')
})

test('maintenance window stops starting work one hour before the end', () => {
  assert.deepEqual(patchRun(300, 25, 4), { rounds: 9, done: 225, missing: 75 })
  assert.equal(patchRun(300, 50, 1).done, 0)
  assert.equal(patchRun(300, 50, 6).missing, 0)
})

test('lambda stops at 15 minutes in the exam, and AWS allows up to 30 today', () => {
  assert.equal(lambdaFit(5, 1), 'yes')
  assert.equal(lambdaFit(15, 10), 'yes')
  assert.equal(lambdaFit(16, 1), 'today')
  assert.equal(lambdaFit(30, 1), 'today')
  assert.equal(lambdaFit(31, 1), 'time')
  assert.equal(lambdaFit(1, 32), 'memory')
})

test('cost tools: only the jump is unusual, a budget also catches normal growth', () => {
  assert.deepEqual(anomalies(), [7])
  assert.deepEqual(overBudget(1050), [7, 10, 11])
  const f = forecast(18)
  assert.equal(f.length, 18)
  assert.ok(f[0] > 1090 && f[0] < 1160 && f[17] > f[0])
  assert.deepEqual(weekHours(8, 18, 5), { on: 50, saved: 70 })
  assert.equal(weekHours(0, 24, 7).saved, 0)
})

test('email reaches the inbox only out of the sandbox and signed', () => {
  assert.equal(mailFate({ sandbox: true, customer: true, spf: true, dkim: true }), 'refused')
  assert.equal(mailFate({ sandbox: true, customer: false, spf: true, dkim: true }), 'inbox')
  assert.equal(mailFate({ sandbox: false, customer: true, spf: true, dkim: false }), 'spam')
})

test('exam numbers', () => {
  assert.equal(DOMAINS.reduce((s, d) => s + d.weight, 0), 100)
  assert.equal(guessChance(4, 1, 0), 0.25)
  assert.equal(guessChance(4, 1, 2), 0.5)
  assert.ok(Math.abs(guessChance(5, 2, 0) - 0.1) < 1e-9)
  assert.ok(Math.abs(guessChance(5, 2, 1) - 1 / 6) < 1e-9)
  assert.equal(expectedRight(40, 0, false), 40)
  assert.equal(expectedRight(40, 2, true), 53)
  assert.equal(totalPercent([100, 100, 100, 100]), 100)
  assert.equal(totalPercent([80, 80, 80, 50]), 74)
})

test('time plan and clock check', () => {
  const p = timePlan(130, 1.5, 15)
  assert.equal(p.first, 97.5)
  assert.equal(p.rest, 32.5)
  assert.deepEqual(p.marks.map((m) => m.left), [106, 81, 57, 33])
  assert.equal(timePlan(130, 2.5, 0).reached, 52)
  assert.equal(timePlan(130, 2.5, 0).rest, 0)
  assert.equal(clockCheck(33, 64, 130).ahead, 0)
  assert.ok(clockCheck(20, 50, 130).ahead < 0)
  assert.equal(clockCheck(65, 10, 130).each, 10)
})
