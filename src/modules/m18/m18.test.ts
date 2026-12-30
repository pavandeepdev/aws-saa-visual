import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blockedBy, certRegion, certState, flood, kmsBill, LETTERS, readable, replicated, shareSnapshot } from './logic.ts'

test('encryption: only client side hides data from the service', () => {
  assert.deepEqual(readable(new Set()), { sender: true, road: true, service: true, disk: true })
  assert.deepEqual(readable(new Set(['tls', 'server'])), { sender: true, road: false, service: true, disk: false })
  assert.equal(readable(new Set(['client'])).service, false)
})

test('kms bill: rotation stops adding cost after the second', () => {
  assert.equal(kmsBill(1, 0, 0).total, 1)
  assert.equal(kmsBill(1, 2, 0).total, 3)
  assert.equal(kmsBill(1, 9, 0).total, 3)
  assert.equal(kmsBill(0, 0, 1).calls, 3)
})

test('sharing a snapshot needs own key, key policy, share and IAM', () => {
  assert.equal(shareSnapshot({ key: 'default', keyPolicy: true, shared: true, iam: true }), 'default-key')
  assert.equal(shareSnapshot({ key: 'own', keyPolicy: false, shared: true, iam: true }), 'no-key')
  assert.equal(shareSnapshot({ key: 'own', keyPolicy: true, shared: true, iam: true }), 'ok')
})

test('replication: only SSE-KMS needs extra steps', () => {
  const none = { option: false, targetKey: false, role: false }
  assert.ok(replicated('SSE-S3', none) && replicated('SSE-C', none))
  assert.ok(!replicated('SSE-KMS', { option: true, targetKey: true, role: false }))
  assert.ok(replicated('SSE-KMS', { option: true, targetKey: true, role: true }))
})

test('certificates: CloudFront and edge APIs read from us-east-1', () => {
  assert.equal(certRegion('cloudfront', 'eu-west-1'), 'us-east-1')
  assert.equal(certRegion('edge-api', 'eu-west-1'), 'us-east-1')
  assert.equal(certRegion('alb', 'eu-west-1'), 'eu-west-1')
  assert.equal(certRegion('ec2', 'eu-west-1'), null)
  assert.equal(certState(100, 'imported', false), 'fine')
  assert.equal(certState(160, 'acm', true), 'renewed')
  assert.equal(certState(160, 'imported', true), 'warned')
  assert.equal(certState(200, 'acm', false), 'expired')
})

test('waf and floods', () => {
  assert.equal(LETTERS.filter((l) => blockedBy(l, ['sqli', 'xss', 'rate', 'geo'])).length, 4)
  assert.equal(blockedBy(LETTERS[1], []), null)
  const none = { cloudfront: false, waf: false, scaling: false, advanced: false }
  assert.equal(flood('network', 100, none).up, true)
  assert.equal(flood('http', 100, none).up, false)
  assert.equal(flood('http', 100, { ...none, cloudfront: true, waf: true }).up, true)
  // The size the reader starts with: the answer of q20 must keep the site up.
  assert.equal(flood('http', 200, { ...none, cloudfront: true, waf: true }).up, true)
  assert.equal(flood('http', 200, { ...none, cloudfront: true }).up, false)
})
