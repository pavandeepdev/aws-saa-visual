import { Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export function WhichBalancer() {
  return <RuleOut try="The exam describes needs, not names. Switch on what the question asks for. If you need a static IP and also something only an ALB can do, all four drop out. Then the answer is both: an NLB in front of an ALB." needs={[
    { id: 'path', label: 'Route by path or host' },
    { id: 'ip', label: 'Static IP address', on: true },
    { id: 'udp', label: 'UDP traffic' },
    { id: 'fast', label: 'Millions of requests, lowest latency' },
    { id: 'waf', label: 'AWS WAF in front' },
    { id: 'fw', label: 'Third-party firewall appliances' },
    { id: 'sni', label: 'Several certificates' },
    { id: 'lambda', label: 'Lambda as a target' },
  ]} options={[
    { name: 'Application Load Balancer', note: 'Layer 7. HTTP, HTTPS, WebSocket, gRPC', fails: { ip: 'it has a fixed name, but changing addresses', udp: 'it speaks HTTP and HTTPS only', fast: 'reading every request costs time', fw: 'it cannot send packets through an appliance' } },
    { name: 'Network Load Balancer', note: 'Layer 4. TCP, UDP, TLS. One static IP per AZ', fails: { path: 'it does not read the request', waf: 'WAF cannot be attached to it', fw: 'it is a front door, not a scanner', lambda: 'targets are EC2, IP addresses or an ALB' } },
    { name: 'Gateway Load Balancer', note: 'Layer 3. All IP packets, through appliances', fails: { path: 'it does not read the request', ip: 'visitors never address it directly', fast: 'inspection adds a stop on the way', waf: 'WAF cannot be attached to it', sni: 'it has no certificates', lambda: 'targets are appliances' } },
    { name: 'Classic Load Balancer', note: 'Old generation. Rarely a right answer', fails: { path: 'it has no such rules', ip: 'it has a fixed name, but changing addresses', udp: 'it does not support UDP', fast: 'it is the old generation', waf: 'WAF cannot be attached to it', fw: 'it cannot send packets through an appliance', sni: 'it holds one certificate', lambda: 'targets are EC2 instances only' } },
  ]} />
}

export function FixedAndClever() {
  return <Flow try="A bank allows only fixed addresses, and you need routing by path. Compare two designs." modes={[
    { label: 'ALB alone', nodes: [
      { id: 'bank', at: [0, 0.65], label: 'Bank\nfirewall', icon: 'wall' },
      { id: 'alb', at: [1.5, 0.65], label: 'ALB', icon: 'balancer' },
      { id: 'a', at: [3, 0], label: '/pay', icon: 'server' },
      { id: 'b', at: [3, 1.3], label: '/report', icon: 'server' },
    ], edges: [['bank>alb'], ['alb>a'], ['alb>b']], steps: [
      { text: 'The bank looks up the address of the ALB today and enters it in its firewall.', on: ['bank', 'alb', 'bank>alb'] },
      { text: 'Routing by path works well.', on: ['bank', 'alb', 'a', 'b', 'bank>alb', 'alb>a', 'alb>b'] },
      { text: 'Next week AWS scales the ALB and its addresses change. The firewall of the bank blocks the new ones.', on: ['bank', 'alb'], off: ['bank>alb'], tone: 'bad' },
    ] },
    { label: 'NLB, then ALB', nodes: [
      { id: 'bank', at: [0, 0.65], label: 'Bank\nfirewall', icon: 'wall' },
      { id: 'nlb', at: [1, 0.65], label: 'NLB\nElastic IP', icon: 'signpost' },
      { id: 'alb', at: [2, 0.65], label: 'ALB', icon: 'balancer' },
      { id: 'a', at: [3, 0], label: '/pay', icon: 'server' },
      { id: 'b', at: [3, 1.3], label: '/report', icon: 'server' },
    ], edges: [['bank>nlb'], ['nlb>alb'], ['alb>a'], ['alb>b']], steps: [
      { text: 'The NLB has one Elastic IP in each AZ. The bank enters these and never has to change them.', on: ['bank', 'nlb', 'bank>nlb'] },
      { text: 'The NLB passes the connection to the ALB, which is registered as its target.', on: ['bank', 'nlb', 'alb', 'bank>nlb', 'nlb>alb'] },
      { text: 'The ALB reads the path. Fixed address and clever routing together: a favourite of the exam.', on: ['bank', 'nlb', 'alb', 'a', 'b', 'bank>nlb', 'nlb>alb', 'alb>a', 'alb>b'], tone: 'ok' },
    ] },
  ]} />
}

export function ThroughTheScanner() {
  const nodes = [
    { id: 'net', at: [0, 0] as [number, number], label: 'Internet', icon: 'globe' },
    { id: 'gw', at: [1.5, 0] as [number, number], label: 'GWLB', icon: 'gate' },
    { id: 'app', at: [3, 0] as [number, number], label: 'Your servers', icon: 'server' },
    { id: 'f1', at: [0.9, 1.4] as [number, number], label: 'Appliance 1', icon: 'shield' },
    { id: 'f2', at: [2.1, 1.4] as [number, number], label: 'Appliance 2', icon: 'shield' },
  ]
  const edges: [string, string?][] = [['net>gw'], ['gw>app'], ['gw>f1'], ['gw>f2']]
  return <Flow try="Follow one good and one dangerous packet." choose="Packet" modes={[
    { label: 'Harmless', nodes, edges, steps: [
      { text: 'A packet arrives. The route table of the VPC sends all traffic to the Gateway Load Balancer first.', on: ['net', 'gw', 'net>gw'] },
      { text: 'The GWLB wraps the packet with GENEVE on port 6081 and gives it to one of the appliances.', on: ['gw', 'f1', 'gw>f1'] },
      { text: 'The appliance finds nothing bad and sends the packet back to the GWLB.', on: ['gw', 'f1', 'gw>f1'] },
      { text: 'The packet goes on to your servers, unchanged. The visitor and the server never see the scanner.', on: ['net', 'gw', 'app', 'gw>app'], tone: 'ok' },
    ] },
    { label: 'Dangerous', nodes, edges, steps: [
      { text: 'The packet arrives and is sent to the GWLB, as before.', on: ['net', 'gw', 'net>gw'] },
      { text: 'This time the second appliance is free. The GWLB spreads the work and adds no weak point.', on: ['gw', 'f2', 'gw>f2'] },
      { text: 'The appliance recognises an attack and drops the packet. It never reaches your servers.', on: ['gw', 'f2', 'app'], off: ['gw>app'], tone: 'ok' },
    ] },
  ]} />
}

export function WhichLane() {
  return <Sorter try="Which load balancer does each clue point to? The Classic is never the answer here." items={[
    { name: 'www.shop.com and api.shop.com on one balancer', bin: 'alb', why: 'Host names are in the request. Only layer 7 can read them.' },
    { name: 'Voice calls over UDP', bin: 'nlb', why: 'UDP is layer 4.' },
    { name: 'Intrusion detection from another vendor', bin: 'gw', why: 'Appliances of other vendors are the only job of a GWLB.' },
    { name: 'Customers must whitelist two IP addresses', bin: 'nlb', why: 'One static address per AZ, two AZs, two addresses.' },
    { name: 'Containers with random ports on one server', does: 'ECS dynamic port mapping', bin: 'alb', why: 'Each container registers with its own port in the target group.' },
    { name: 'GENEVE, port 6081', bin: 'gw', why: 'Learn this pair by heart. It appears nowhere else.' },
    { name: 'Send HTTP visitors to HTTPS', bin: 'alb', why: 'A redirect is an answer in HTTP, so the balancer must speak HTTP.' },
    { name: 'Offer a service through PrivateLink', bin: 'nlb', why: 'An endpoint service for an application starts with an NLB.' },
  ]} bins={[{ id: 'alb', label: 'ALB', hint: 'reads the order' }, { id: 'nlb', label: 'NLB', hint: 'fast lane' }, { id: 'gw', label: 'GWLB', hint: 'scanner' }]} />
}
