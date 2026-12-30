import assert from 'node:assert/strict'
import { test } from 'node:test'
import { capacityBill, evaluate, matches, openDoors, pickRegion, policiesFor, type City, type Law, type Statement } from './logic.ts'

const allowS3: Statement = { Effect: 'Allow', Action: 's3:*', Resource: '*' }
const denyDelete: Statement = { Effect: 'Deny', Action: 's3:DeleteObject', Resource: '*' }

test('policy: deny beats allow, in any order', () => {
  assert.equal(evaluate([allowS3, denyDelete], 's3:DeleteObject', 'x'), 'explicit-deny')
  assert.equal(evaluate([denyDelete, allowS3], 's3:DeleteObject', 'x'), 'explicit-deny')
  assert.equal(evaluate([allowS3, denyDelete], 's3:GetObject', 'x'), 'allow')
})

test('policy: nothing matching is denied by default', () => {
  assert.equal(evaluate([], 's3:GetObject', 'x'), 'default-deny')
  assert.equal(evaluate([allowS3], 'ec2:StartInstances', 'x'), 'default-deny')
})

test('policy: wildcards match, other symbols are literal', () => {
  assert.ok(matches('s3:Get*', 's3:GetObject'))
  assert.ok(!matches('s3:Get*', 's3:PutObject'))
  assert.ok(!matches('a.c', 'abc'))
  assert.equal(evaluate([allowS3], 'S3:getobject', 'x'), 'allow')
})

test('region: law first, then service, distance and price', () => {
  assert.equal(pickRegion('germany', 'newyork', false)['eu-central-1'], 'winner')
  assert.equal(pickRegion('germany', 'newyork', false)['us-east-1'], 'law')
  assert.equal(pickRegion('eu', 'paris', true)['eu-west-3'], 'service')
  assert.equal(pickRegion('none', 'mumbai', false)['ap-south-1'], 'winner')
  const tie = pickRegion('none', 'paris', false)
  assert.equal(tie['eu-west-3'], 'winner')
  assert.equal(tie['eu-central-1'], 'price')
})

test('region: every combination has exactly one winner', () => {
  for (const law of ['none', 'eu', 'germany'] as Law[])
    for (const city of ['paris', 'mumbai', 'newyork'] as City[])
      for (const isNew of [true, false]) {
        const fates = Object.values(pickRegion(law, city, isNew))
        assert.equal(fates.length, 5)
        assert.equal(fates.filter((f) => f === 'winner').length, 1)
      }
})

test('capacity: renting has no waste, owning trades idle for missing', () => {
  assert.deepEqual(capacityBill([1, 3], null), { have: [1, 3], paid: 8, idle: 0, missing: 0 })
  assert.deepEqual(capacityBill([1, 3], 2), { have: [2, 2], paid: 8, idle: 2, missing: 2 })
})

test('doors: MFA stops a stolen password but not stolen keys', () => {
  assert.equal(openDoors({ password: true, phone: false, keys: false }, false).console, true)
  assert.equal(openDoors({ password: true, phone: false, keys: false }, true).console, false)
  assert.equal(openDoors({ password: true, phone: true, keys: false }, true).console, true)
  assert.deepEqual(openDoors({ password: false, phone: false, keys: true }, true), { console: false, cli: true, sdk: true })
})

test('groups: Charles gets two policies, Fred only his inline one', () => {
  assert.deepEqual(policiesFor('Charles').map((p) => p.via), ['Developers', 'Audit team'])
  assert.deepEqual(policiesFor('Fred').map((p) => p.via), ['inline'])
})
