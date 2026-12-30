import assert from 'node:assert/strict'
import { test } from 'node:test'
import { alarmStates, compliant, composite, CPU, HAPPENINGS, matches, perPeriod, seen, TIMELINE, whereFound } from './logic.ts'

test('Short peaks vanish in a five minute average and stay in the maximum', () => {
  assert.ok(Math.max(...perPeriod(CPU, 5, 'avg')) < 80)
  assert.ok(Math.max(...perPeriod(CPU, 1, 'avg')) > 90)
  assert.ok(Math.max(...perPeriod(CPU, 5, 'max')) > 90)
})
test('Memory needs the unified agent and a role', () => {
  assert.equal(seen('agent', 'logs', true), false)
  assert.equal(seen('agent', 'unified', false), false)
  assert.equal(seen('agent', 'unified', true), true)
  assert.equal(seen('any-agent', 'logs', true), true)
  assert.equal(seen('nothing', 'none', false), true)
})
test('Alarm: M of N periods', () => {
  assert.deepEqual(alarmStates([50, 90, 50, 90, 90], 80, 1, 1), ['OK', 'ALARM', 'OK', 'ALARM', 'ALARM'])
  assert.deepEqual(alarmStates([50, 90, 50, 90, 90, 90], 80, 3, 3), ['OK', 'OK', 'OK', 'OK', 'OK', 'ALARM'])
  assert.deepEqual(alarmStates([null, null], 80, 1, 1), ['INSUFFICIENT_DATA', 'INSUFFICIENT_DATA'])
})
test('Composite alarms, patterns, retention and compliance', () => {
  assert.equal(composite(true, false, 'and'), false)
  assert.equal(composite(true, false, 'or'), true)
  assert.equal(HAPPENINGS.filter((h) => matches(h, 'ec2', 'any')).length, 2)
  assert.equal(HAPPENINGS.filter((h) => matches(h, 'ec2', 'stopped')).length, 1)
  assert.equal(whereFound(30, 'management', false).any, true)
  assert.equal(whereFound(30, 'data', false).any, false)
  assert.equal(whereFound(400, 'management', false).any, false)
  assert.equal(whereFound(400, 'data', true).any, true)
  assert.deepEqual(TIMELINE.filter((t) => !compliant(t.open)).map((t) => t.day), ['Wed', 'Thu'])
})
