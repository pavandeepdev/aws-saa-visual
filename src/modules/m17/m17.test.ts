import assert from 'node:assert/strict'
import { test } from 'node:test'
import { arnFor, checkTag, evaluateAll, levelVerdict, scpAccess, storageBill, type Facts } from './logic.ts'

test('scp: every level must allow, and a deny anywhere wins', () => {
  assert.deepEqual(scpAccess([['full'], ['full'], ['full']], 's3', false, true), { allowed: true, reason: 'ok' })
  assert.deepEqual(scpAccess([['full'], ['full', 'deny-s3'], ['full']], 's3', false, true), { allowed: false, reason: 'deny', at: 1 })
  assert.deepEqual(scpAccess([['full'], ['only-ec2'], ['full']], 's3', false, true), { allowed: false, reason: 'missing', at: 1 })
  assert.equal(scpAccess([['full'], ['only-ec2'], ['full']], 'ec2', false, true).allowed, true)
  assert.equal(levelVerdict([], 's3'), 'missing')
})

test('scp: never grants, and never touches the management account', () => {
  assert.equal(scpAccess([['full']], 's3', false, false).reason, 'no-iam')
  assert.equal(scpAccess([['deny-s3']], 's3', true, true).allowed, true)
  assert.equal(scpAccess([['full']], 's3', true, false).allowed, false)
})

test('evaluation order', () => {
  const base: Facts = { deny: false, scp: true, resource: false, identity: true, boundary: 'none' }
  assert.deepEqual(evaluateAll(base), { allowed: true, stop: 'allowed' })
  assert.equal(evaluateAll({ ...base, deny: true, resource: true }).stop, 'deny')
  assert.equal(evaluateAll({ ...base, scp: false, resource: true }).stop, 'scp')
  assert.equal(evaluateAll({ ...base, identity: false }).stop, 'identity')
  assert.equal(evaluateAll({ ...base, boundary: 'silent' }).stop, 'boundary')
  assert.equal(evaluateAll({ ...base, identity: false, resource: true, boundary: 'silent' }).allowed, true)
})

test('billing: one large bill is never dearer than three small ones', () => {
  assert.equal(Math.round(storageBill(50_000)), 1150)
  assert.equal(Math.round(storageBill(120_000)), 2690)
  assert.ok(storageBill(120_000) < 3 * storageBill(40_000))
})

test('s3 arns and tags', () => {
  assert.equal(arnFor('s3:ListBucket'), 'bucket')
  assert.equal(arnFor('s3:GetObject'), 'objects')
  assert.equal(checkTag('costcenter', '100'), 'bad-case')
  assert.equal(checkTag('CostCenter', '999'), 'bad-value')
  assert.equal(checkTag('CostCenter', '200'), 'ok')
  assert.equal(checkTag(null, ''), 'untagged')
})
