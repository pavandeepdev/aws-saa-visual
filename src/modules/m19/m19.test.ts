import assert from 'node:assert/strict'
import { test } from 'node:test'
import { block, canTalk, contains, dxAlive, firstMissing, meshLinks, overlaps, pickRoute, readNacl, reserved, smallestSubnet, throughDoor, usable, vpnSpeed, walk, type Rulebook } from './logic.ts'

test('cidr: blocks, sizes and the five reserved addresses', () => {
  assert.deepEqual(block('192.168.0.0', 26), { size: 64, first: '192.168.0.0', last: '192.168.0.63' })
  assert.deepEqual(block('10.0.3.77', 24), { size: 256, first: '10.0.3.0', last: '10.0.3.255' })
  assert.deepEqual(block('255.255.255.255', 0), { size: 2 ** 32, first: '0.0.0.0', last: '255.255.255.255' })
  assert.deepEqual(reserved('10.0.0.0', 24), ['10.0.0.0', '10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.255'])
  assert.equal(usable(28), 11)
})

test('cidr: 27 servers fit a /27, 28 and 29 need a /26', () => {
  assert.equal(smallestSubnet(27), 27)
  assert.equal(smallestSubnet(28), 26)
  assert.equal(smallestSubnet(29), 26)
  assert.equal(smallestSubnet(1), 28)
  assert.equal(smallestSubnet(70000), null)
})

test('cidr: contains and overlaps', () => {
  assert.ok(contains('0.0.0.0/0', '8.8.8.8'))
  assert.ok(!contains('10.0.0.0/16', '10.1.0.1'))
  assert.ok(overlaps('10.0.0.0/16', '10.0.5.0/24'))
  assert.ok(!overlaps('10.0.0.0/16', '10.1.0.0/16'))
})

test('routes: the most specific match wins, in any order', () => {
  const routes = [{ cidr: '0.0.0.0/0', target: 'nat' }, { cidr: '10.0.0.0/16', target: 'local' }]
  assert.equal(pickRoute(routes, '10.0.4.4')?.target, 'local')
  assert.equal(pickRoute([...routes].reverse(), '10.0.4.4')?.target, 'local')
  assert.equal(pickRoute(routes, '198.51.100.7')?.target, 'nat')
  assert.equal(pickRoute([routes[1]], '198.51.100.7'), null)
})

test('nacl: lowest number first, then deny by default', () => {
  const allow = { number: 100, action: 'ALLOW', cidr: '0.0.0.0/0' } as const
  assert.deepEqual(readNacl([allow, { number: 200, action: 'DENY', cidr: '203.0.113.9/32' }], '203.0.113.9'), { action: 'ALLOW', by: 100 })
  assert.deepEqual(readNacl([allow, { number: 50, action: 'DENY', cidr: '203.0.113.9/32' }], '203.0.113.9'), { action: 'DENY', by: 50 })
  assert.deepEqual(readNacl([], '203.0.113.9'), { action: 'DENY', by: null })
})

test('packet: the security group remembers, the network ACL does not', () => {
  const none: Rulebook = { sgIn: false, sgOut: false, naclIn443: false, naclInEph: false, naclOut443: false, naclOutEph: false }
  const states = (r: ReturnType<typeof walk>) => r.gates.map((g) => g.state)
  assert.deepEqual(walk('in', { ...none, naclIn443: true, sgIn: true, naclOutEph: true }), walk('in', { ...none, naclIn443: true, sgIn: true, naclOutEph: true, sgOut: true }))
  assert.equal(walk('in', { ...none, naclIn443: true, sgIn: true, naclOutEph: true }).ok, true)
  assert.deepEqual(states(walk('in', { ...none, naclIn443: true, sgIn: true })), ['pass', 'pass', 'auto', 'stop'])
  assert.deepEqual(states(walk('in', none)), ['stop', 'unseen', 'unseen', 'unseen'])
  assert.deepEqual(states(walk('out', { ...none, sgOut: true, naclOut443: true, naclInEph: true })), ['pass', 'pass', 'pass', 'auto'])
})

test('gateway path, peering, mesh and VPN speed', () => {
  assert.equal(firstMissing({ gateway: true, route: false, address: false, rules: true }), 'route')
  assert.equal(firstMissing({ gateway: true, route: true, address: true, rules: true }), null)
  assert.equal(canTalk(['AB', 'BC'], 'A', 'C'), false)
  assert.equal(canTalk(['AB', 'BC'], 'C', 'B'), true)
  assert.equal(meshLinks(5), 10)
  assert.equal(vpnSpeed(3, 'vgw'), 1.25)
  assert.equal(vpnSpeed(3, 'tgw'), 7.5)
})

test('direct connect: what survives', () => {
  const ok = { device1: false, site1: false, device3: false }
  assert.equal(dxAlive('single', { ...ok, device1: true }).links.length, 0)
  assert.equal(dxAlive('high', { ...ok, site1: true }).links.length, 1)
  assert.equal(dxAlive('high', { ...ok, site1: true, device3: true }).links.length, 0)
  assert.equal(dxAlive('max', { ...ok, site1: true, device3: true }).links.length, 1)
  assert.equal(dxAlive('backup', { ...ok, site1: true }).vpn, true)
})

test('doors: NAT is IPv4 outbound, egress-only is IPv6 outbound', () => {
  assert.equal(throughDoor('IPv4', 'nat', 'server').ok, true)
  assert.equal(throughDoor('IPv4', 'nat', 'internet').ok, false)
  assert.equal(throughDoor('IPv6', 'eigw', 'server').ok, true)
  assert.equal(throughDoor('IPv6', 'eigw', 'internet').ok, false)
  assert.equal(throughDoor('IPv4', 'eigw', 'server').ok, false)
  assert.equal(throughDoor('IPv6', 'igw', 'internet').ok, true)
})
