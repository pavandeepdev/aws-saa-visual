import assert from 'node:assert/strict'
import { test } from 'node:test'
import { biased, checkRecord, failoverSeconds, isHealthy, km, route, SITES, stillOld, VISITORS, type World } from './logic.ts'

const world: World = { down: [], weights: { us: 70, eu: 20, ap: 10 }, bias: 0, hasDefault: true, roll: 0 }
const who = (id: string) => VISITORS.find((v) => v.id === id)!

test('distance and bias follow the formula in the guide', () => {
  assert.ok(Math.abs(km(SITES[0], SITES[1]) - 5450) < 200)
  assert.equal(biased(150, 50), 75)
})

test('Cape Town: closest is Singapore, fastest is Ireland', () => {
  assert.deepEqual(route('geoproximity', who('ct'), world).answer, ['ap'])
  assert.deepEqual(route('latency', who('ct'), world).answer, ['eu'])
})

test('health: simple ignores it, latency and multi-value skip broken sites', () => {
  const down = { ...world, down: ['us' as const] }
  assert.deepEqual(route('simple', who('ny'), down).answer, ['us'])
  assert.deepEqual(route('latency', who('ny'), down).answer, ['eu'])
  assert.deepEqual(route('multivalue', who('ny'), down).answer, ['eu', 'ap'])
  assert.deepEqual(route('failover', who('ny'), down).answer, ['eu'])
  assert.equal(route('multivalue', who('ny'), { ...world, down: ['us', 'eu', 'ap'] }).answer.length, 3)
})

test('geolocation needs a default', () => {
  assert.deepEqual(route('geolocation', who('sy'), world).answer, ['us'])
  assert.deepEqual(route('geolocation', who('sy'), { ...world, hasDefault: false }).answer, [])
  assert.deepEqual(route('geolocation', who('be'), { ...world, hasDefault: false }).answer, ['eu'])
})

test('geolocation and IP-based: default if the site is broken, else the most exact record', () => {
  const down = (...ids: World['down']) => ({ ...world, down: ids })
  assert.deepEqual(route('geolocation', who('be'), down('eu')).answer, ['us'])
  assert.deepEqual(route('geolocation', who('be'), { ...down('eu'), hasDefault: false }).answer, ['eu'])
  assert.deepEqual(route('geolocation', who('be'), down('eu', 'us')).answer, ['eu'])
  assert.deepEqual(route('ip', who('mu'), down('eu')).answer, ['us'])
  assert.deepEqual(route('ip', who('mu'), down('eu', 'us')).answer, ['eu'])
})

test('weights: weight 0 answers when all others are unhealthy', () => {
  const w = { ...world, weights: { us: 0, eu: 20, ap: 10 } }
  assert.deepEqual(route('weighted', who('ny'), { ...w, down: ['eu', 'ap'] }).answer, ['us'])
  for (const roll of [0, 0.5, 0.99]) assert.notDeepEqual(route('weighted', who('ny'), { ...w, roll, down: ['us', 'eu', 'ap'] }).answer, ['us'])
})

test('weights: the shares are respected, all zero means equal', () => {
  const share = (roll: number, weights = world.weights) => route('weighted', who('ny'), { ...world, weights, roll }).answer[0]
  assert.equal(share(0.69), 'us')
  assert.equal(share(0.71), 'eu')
  assert.equal(share(0.95), 'ap')
  assert.equal(share(0.5, { us: 0, eu: 0, ap: 0 }), 'eu')
})

test('records: alias at the root, never to EC2 names', () => {
  assert.ok(checkRecord('Alias', true, 'alb').ok)
  assert.ok(!checkRecord('CNAME', true, 'alb').ok)
  assert.ok(checkRecord('CNAME', false, 'partner').ok)
  assert.ok(!checkRecord('Alias', false, 'ec2name').ok)
  assert.ok(checkRecord('A', true, 'ip').ok)
})

test('timing: health share, failover time and TTL', () => {
  assert.ok(isHealthy(3) && !isHealthy(2))
  assert.equal(failoverSeconds(30, 3, 300), 390)
  assert.equal(stillOld(60, 30), 50)
  assert.equal(stillOld(1, 5), 0)
})
