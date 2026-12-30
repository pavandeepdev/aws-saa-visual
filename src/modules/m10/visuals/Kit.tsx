import { Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

type At = [number, number]
const node = (id: string, x: number, y: number, label: string, icon: string) => ({ id, at: [x, y] as At, label, icon })

export const CdnOrCopy = () => (
  <Sorter
    try="Corner shop or second warehouse?"
    bins={[{ id: 'cdn', label: 'CloudFront', hint: 'Copies at the edge' }, { id: 'crr', label: 'Cross-Region Replication', hint: 'A full second bucket' }]}
    items={[
      { name: 'Product photos', does: 'Read all over the world. They hardly ever change.', bin: 'cdn', why: 'Static files for everybody are the classic case for a cache.' },
      { name: 'Exchange rates', does: 'Change every minute. Read by servers in two Regions.', bin: 'crr', why: 'A cache could show old numbers. Two Regions are few enough for replication.' },
      { name: 'Legal copy', does: 'A second full copy must exist in another Region.', bin: 'crr', why: 'A shelf at the edge is not a complete or lasting copy.' },
      { name: 'Attack protection', does: 'A public website fears floods of traffic.', bin: 'cdn', why: 'The edge absorbs the flood, together with AWS Shield and AWS WAF.' },
      { name: 'Lower S3 bill for a popular video', does: 'Millions of downloads of one file.', bin: 'cdn', why: 'Copies at the edge answer instead of the bucket, and data from S3 to CloudFront is free.' },
    ]}
  />
)

export const BackDoor = () => (
  <Flow
    try="Four ways to connect the shop with the depot. Watch who can go around the shop."
    choose="Origin"
    modes={[
      {
        label: 'Public bucket',
        nodes: [node('v', 0, 0, 'Visitor', 'user'), node('t', 0, 1.4, 'Copycat\nsite', 'thief'), node('c', 1.5, 0, 'CloudFront', 'shop'), node('b', 3, 0.7, 'Public\nbucket', 'bucket')],
        edges: [['v>c', 'HTTPS'], ['c>b'], ['t>b', 'direct']],
        steps: [
          { text: 'Visitors use the shop. The bucket is public, so that CloudFront can read it.', on: ['v', 'v>c', 'c', 'c>b', 'b'] },
          { text: 'Everybody else can read it as well. Your geo restriction and firewall at the shop are useless, and you pay for the downloads.', on: ['t', 't>b', 'b'], tone: 'bad' },
        ],
      },
      {
        label: 'Private bucket with OAC',
        nodes: [node('v', 0, 0, 'Visitor', 'user'), node('t', 0, 1.4, 'Copycat\nsite', 'thief'), node('c', 1.5, 0, 'CloudFront\nwith badge', 'shop'), node('b', 3, 0.7, 'Private\nbucket', 'bucket')],
        edges: [['v>c', 'HTTPS'], ['c>b', 'signed'], ['t>b', 'direct']],
        steps: [
          { text: 'With origin access control, CloudFront signs each request to the bucket.', on: ['v', 'v>c', 'c', 'c>b'] },
          { text: 'The bucket policy allows only this distribution. The direct way ends with 403.', on: ['c', 'c>b', 'b'], off: ['t>b'], tone: 'ok' },
        ],
      },
      {
        label: 'Private load balancer',
        nodes: [node('v', 0, 0.7, 'Visitor', 'user'), node('c', 1, 0.7, 'CloudFront', 'shop'), node('a', 2, 0.7, 'Private\nALB', 'balancer'), node('e', 3, 0.7, 'EC2', 'server')],
        edges: [['v>c'], ['c>a'], ['a>e']],
        groups: [{ label: 'Private subnets', box: [2, 0.25, 2, 1.5] }],
        steps: [
          { text: 'The load balancer has no public address. Nobody on the internet can call it.', on: ['a', 'e'] },
          { text: 'CloudFront reaches it through a VPC origin. The same works for a network load balancer or a single instance.', on: ['v', 'v>c', 'c', 'c>a', 'a', 'a>e', 'e'], tone: 'ok' },
        ],
      },
      {
        label: 'Public load balancer (older)',
        nodes: [node('v', 0, 0, 'Visitor', 'user'), node('t', 0, 1.4, 'Stranger', 'thief'), node('c', 1, 0, 'CloudFront', 'shop'), node('s', 2, 0.7, 'Security\ngroup', 'gate'), node('a', 3, 0.7, 'Public\nALB', 'balancer')],
        edges: [['v>c'], ['c>s'], ['t>s'], ['s>a']],
        steps: [
          { text: 'Without a VPC origin, the load balancer must be public. Its servers may be private.', on: ['v', 'v>c', 'c', 'c>s', 's', 's>a', 'a'] },
          { text: 'So its security group allows only the address ranges of CloudFront. Others are turned away.', on: ['s', 'a'], off: ['t>s'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhichOrigin = () => (
  <Sorter
    try="How does CloudFront reach each source?"
    bins={[{ id: 'oac', label: 'S3 origin with OAC', hint: 'Signed requests' }, { id: 'vpc', label: 'VPC origin', hint: 'Private address' }, { id: 'custom', label: 'Custom origin', hint: 'Any public HTTP server' }]}
    items={[
      { name: 'Private S3 bucket', does: 'It holds images. Nobody may open it directly.', bin: 'oac', why: 'CloudFront signs the requests, and the bucket policy accepts only them.' },
      { name: 'Internal load balancer', does: 'It stands in private subnets.', bin: 'vpc', why: 'A VPC origin reaches private load balancers and instances.' },
      { name: 'S3 static website endpoint', does: 'The bucket is set up as a website.', bin: 'custom', why: 'The website endpoint is a normal public HTTP address. OAC does not work with it.' },
      { name: 'Web server in your own data center', does: 'It is reachable from the internet.', bin: 'custom', why: 'An origin does not have to be in AWS. Any public HTTP server will do.' },
      { name: 'Bucket encrypted with SSE-KMS', does: 'Files must stay private.', bin: 'oac', why: 'OAC supports it. The key policy must allow CloudFront as well.' },
      { name: 'One EC2 instance without a public IP', bin: 'vpc', why: 'VPC origins work for single instances too.' },
    ]}
  />
)

export const Motorway = () => (
  <Flow
    try="A player in Australia, an application in two Regions."
    choose="The way"
    modes={[
      {
        label: 'Public internet',
        nodes: [node('p', 0, 0.5, 'Player', 'phone'), node('a', 1, 0.5, 'Network 1', 'signpost'), node('b', 2, 0.5, 'Network 2', 'signpost'), node('s', 3, 0.5, 'App in\nEurope', 'server')],
        edges: [['p>a', 'hop'], ['a>b', 'hop'], ['b>s', 'hop']],
        steps: [
          { text: 'The data goes from one provider to the next, in reality often ten times or more. Every hop takes time, and nobody guarantees the way.', on: ['p', 'p>a', 'a', 'a>b', 'b', 'b>s', 's'] },
          { text: 'One provider is overloaded. The game stutters, and you cannot do anything about it.', on: ['p', 'p>a', 'a'], off: ['b'], tone: 'bad' },
        ],
      },
      {
        label: 'Global Accelerator',
        nodes: [node('p', 0, 0.6, 'Player', 'phone'), node('e', 1.3, 0.6, 'Edge\n2 fixed IPs', 'signpost'), node('s', 3, 0, 'App in\nEurope', 'server'), node('u', 3, 1.3, 'App in\nthe US', 'server')],
        edges: [['p>e', 'short'], ['e>s', 'private'], ['e>u']],
        steps: [
          { text: 'The player calls one of two fixed addresses. The nearest edge location answers.', on: ['p', 'p>e', 'e'] },
          { text: 'From there the data uses the private network of AWS, all the way to the application. Nothing is cached.', on: ['e', 'e>s', 's'], tone: 'ok' },
        ],
      },
      {
        label: 'A Region fails',
        nodes: [node('p', 0, 0.6, 'Player', 'phone'), node('e', 1.3, 0.6, 'Edge\n2 fixed IPs', 'signpost'), node('s', 3, 0, 'App in\nEurope', 'server'), node('u', 3, 1.3, 'App in\nthe US', 'server')],
        edges: [['p>e'], ['e>s'], ['e>u', 'new way']],
        steps: [
          { text: 'The health check finds that Europe no longer answers.', on: ['p', 'p>e', 'e'], off: ['s'], tone: 'bad' },
          { text: 'In less than a minute traffic goes to the US. The player keeps the same IP address, so no DNS cache can get in the way.', on: ['p', 'p>e', 'e', 'e>u', 'u'], off: ['s'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const ShopOrRoad = () => (
  <RuleOut
    try="Switch on what the question asks for. Watch the wrong answers drop out."
    needs={[{ id: 'cache', label: 'Cache files near users' }, { id: 'udp', label: 'UDP traffic' }, { id: 'ip', label: 'Fixed IP addresses' }, { id: 'fail', label: 'Failover between Regions in a minute' }, { id: 'waf', label: 'Filter web requests at the edge' }]}
    options={[
      { name: 'CloudFront', note: 'Copies at the edge, HTTP and HTTPS.', fails: { udp: 'it carries HTTP and HTTPS only.', ip: 'its addresses normally change. The published list is long.' } },
      { name: 'Global Accelerator', note: 'Two fixed addresses, TCP and UDP, no cache.', fails: { cache: 'it stores nothing.', waf: 'AWS WAF does not attach to it, only to the load balancer behind it.' } },
      { name: 'Network Load Balancer', note: 'One Region, TCP and UDP, fixed addresses.', fails: { cache: 'it stores nothing.', fail: 'it works inside one Region.', waf: 'it does not look into web requests.' } },
      { name: 'Route 53 latency records', note: 'Answers with the address of the fastest Region.', fails: { cache: 'it only answers names.', ip: 'the answers change.', fail: 'clients may keep the old answer in their DNS cache.', waf: 'it never sees the web request.' } },
    ]}
  />
)

export const ToGlacier = () => (
  <Flow
    try="The truck must end in the archive. Which way works?"
    choose="Plan"
    modes={[
      {
        label: 'Straight to Glacier',
        nodes: [node('d', 0, 0.5, 'Your\nbuilding', 'building'), node('t', 1.5, 0.5, 'Snowball', 'truck'), node('g', 3, 0.5, 'Glacier\nclass', 'box')],
        edges: [['d>t', 'copy'], ['t>g']],
        steps: [
          { text: 'You copy the data onto the device over your local network and send it back.', on: ['d', 'd>t', 't'] },
          { text: 'This does not work. A Snowball import cannot write into a Glacier class.', on: ['t'], off: ['t>g'], tone: 'bad' },
        ],
      },
      {
        label: 'Through S3 Standard',
        nodes: [node('d', 0, 0.5, 'Your\nbuilding', 'building'), node('t', 1, 0.5, 'Snowball', 'truck'), node('s', 2, 0.5, 'S3\nStandard', 'bucket'), node('g', 3, 0.5, 'Glacier\nclass', 'box')],
        edges: [['d>t', 'copy'], ['t>s', 'import'], ['s>g', 'rule']],
        steps: [
          { text: 'AWS receives the device and imports the data into an S3 bucket.', on: ['d', 'd>t', 't', 't>s', 's'] },
          { text: 'A lifecycle rule moves the objects to Glacier. It can start on day 0.', on: ['s', 's>g', 'g'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const AtTheMine = () => (
  <Flow
    try="Cameras in a mine film day and night. The line to the outside is very thin."
    choose="Where the work is done"
    modes={[
      {
        label: 'In the Region',
        nodes: [node('c', 0, 0.5, 'Cameras\nin the mine', 'camera'), node('n', 1.5, 0.5, 'Thin line', 'signpost'), node('r', 3, 0.5, 'Servers in\nthe Region', 'server')],
        edges: [['c>n', 'all film'], ['n>r']],
        steps: [
          { text: 'All film must travel to the Region before anybody can look for danger.', on: ['c', 'c>n', 'n'] },
          { text: 'The line cannot carry it. The alarm would come hours too late.', on: ['c'], off: ['n>r'], tone: 'bad' },
        ],
      },
      {
        label: 'At the mine',
        nodes: [node('c', 0, 0.6, 'Cameras\nin the mine', 'camera'), node('s', 1.4, 0.6, 'Snowball\nEdge', 'box'), node('a', 3, 0, 'Alarm\non site', 'bell'), node('r', 3, 1.3, 'Amazon S3', 'bucket')],
        edges: [['c>s', 'all film'], ['s>a', 'at once'], ['s>r', 'later']],
        steps: [
          { text: 'The film goes to a device next to the mine. EC2 instances or Lambda functions run on it.', on: ['c', 'c>s', 's'] },
          { text: 'It raises the alarm at once, without any connection to AWS.', on: ['s', 's>a', 'a'], tone: 'ok' },
          { text: 'The important scenes stay on the disks and travel to S3 with the device.', on: ['s', 's>r', 'r'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const FourGarages = () => (
  <RuleOut
    try="Switch on the words you find in the question."
    needs={[{ id: 'smb', label: 'Windows, SMB' }, { id: 'nfs', label: 'Linux, NFS' }, { id: 'iscsi', label: 'iSCSI disks' }, { id: 's3', label: 'Shows S3 objects as files, for HPC' }, { id: 'az', label: 'Several zones' }]}
    options={[
      { name: 'Amazon EFS', note: 'Shared files for Linux, grows by itself.', fails: { smb: 'it does not support Windows.', iscsi: 'it offers files, not disks.', s3: 'it has no link to S3 and is not built for HPC.' } },
      { name: 'FSx for Windows', note: 'SMB, Active Directory, Windows permissions.', fails: { nfs: 'it speaks SMB, not NFS.', iscsi: 'it offers file shares, not disks.', s3: 'it is an office share, not an HPC system.' } },
      { name: 'FSx for Lustre', note: 'The fastest for computing, linked with S3.', fails: { smb: 'it is for Linux.', nfs: 'it has its own client, not NFS.', iscsi: 'it offers files, not disks.', az: 'it stays in one zone.' } },
      { name: 'FSx for NetApp ONTAP', note: 'NFS, SMB and iSCSI at the same time.', fails: { s3: 'in an exam question, HPC with S3 means Lustre.' } },
      { name: 'FSx for OpenZFS', note: 'NFS, very low delay, instant clones.', fails: { smb: 'it speaks NFS only.', iscsi: 'it offers files, not disks.', s3: 'in an exam question, HPC with S3 means Lustre.' } },
    ]}
  />
)

export const Lanes = () => (
  <Flow
    try="Walk over the bridge. The office sees something it knows, AWS sees something else."
    choose="Type"
    modes={[
      {
        label: 'S3 File Gateway',
        nodes: [node('a', 0, 0.6, 'Office\nprogram', 'screen'), node('g', 1, 0.6, 'File\nGateway', 'folder'), node('s', 2, 0.6, 'Amazon S3', 'bucket'), node('l', 3, 0.6, 'Glacier', 'box')],
        edges: [['a>g', 'NFS/SMB'], ['g>s', 'HTTPS'], ['s>l', 'rule']],
        steps: [
          { text: 'The program saves a file in a shared folder, as always.', on: ['a', 'a>g', 'g'] },
          { text: 'The gateway stores it as an object in S3. Recent files stay in its local cache, so opening them again is fast.', on: ['g', 'g>s', 's'], tone: 'ok' },
          { text: 'The gateway cannot write into a Glacier class itself. A lifecycle rule in S3 does that later.', on: ['s', 's>l', 'l'] },
        ],
      },
      {
        label: 'Volume, cached',
        nodes: [node('a', 0, 0.6, 'Office\nserver', 'server'), node('g', 1, 0.6, 'Hot part\nonly', 'disk'), node('s', 2, 0.6, 'All data\nin S3', 'bucket'), node('l', 3, 0.6, 'EBS\nsnapshot', 'camerafilm')],
        edges: [['a>g', 'iSCSI'], ['g>s', 'HTTPS'], ['s>l']],
        steps: [
          { text: 'The server sees a normal disk. The main copy of the data is in the cloud.', on: ['a', 'a>g', 'g', 'g>s', 's'] },
          { text: 'You need little local space. Reading data that is not in the cache takes longer.', on: ['g', 's'], tone: 'ok' },
        ],
      },
      {
        label: 'Volume, stored',
        nodes: [node('a', 0, 0.6, 'Office\nserver', 'server'), node('g', 1, 0.6, 'All data\nlocal', 'disk'), node('s', 2, 0.6, 'Backup\nin S3', 'bucket'), node('l', 3, 0.6, 'EBS\nsnapshot', 'camerafilm')],
        edges: [['a>g', 'iSCSI'], ['g>s', 'backup'], ['s>l']],
        steps: [
          { text: 'All data stays in the office. Every read is fast.', on: ['a', 'a>g', 'g'] },
          { text: 'Copies go to AWS as EBS snapshots. After a fire you create new volumes from them in AWS.', on: ['g', 'g>s', 's', 's>l', 'l'], tone: 'ok' },
        ],
      },
      {
        label: 'Tape',
        nodes: [node('a', 0, 0.6, 'Backup\nsoftware', 'screen'), node('g', 1, 0.6, 'Tape\nGateway', 'camerafilm'), node('s', 2, 0.6, 'Tapes in\nS3', 'bucket'), node('l', 3, 0.6, 'Glacier', 'box')],
        edges: [['a>g', 'iSCSI'], ['g>s', 'HTTPS'], ['s>l', 'eject']],
        steps: [
          { text: 'The backup software believes that it writes to a tape machine.', on: ['a', 'a>g', 'g'] },
          { text: 'The tapes are virtual and live in S3. When the software ejects one, it moves to Glacier.', on: ['g', 'g>s', 's', 's>l', 'l'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhichGateway = () => (
  <Chooser
    try="What does the program in the office expect to see?"
    start="see"
    tree={{
      see: { ask: 'The old program works with', options: [{ label: 'A shared folder', go: 'folder' }, { label: 'A disk', go: 'disk' }, { label: 'Backup tapes', go: 'tape' }] },
      folder: { ask: 'Where should the files live?', options: [{ label: 'In Amazon S3', go: 'file' }, { label: 'In FSx for Windows', go: 'fsx' }] },
      disk: { ask: 'Where must the complete data set be?', options: [{ label: 'In the cloud, to save local space', go: 'cached' }, { label: 'In the office, for low latency', go: 'stored' }] },
      file: { answer: 'S3 File Gateway', why: 'NFS or SMB on one side, objects in S3 on the other. Recent files are cached.', clue: 'on-premises, NFS or SMB, S3' },
      fsx: { answer: 'FSx File Gateway (older questions)', why: 'It cached an FSx for Windows share in the office. It is closed to new customers since October 2024. Today you connect to FSx directly.', clue: 'local cache for a Windows share in AWS' },
      cached: { answer: 'Volume Gateway, cached volumes', why: 'The main copy is in S3. Only the hot part uses local disks.', clue: 'iSCSI, reduce on-premises storage' },
      stored: { answer: 'Volume Gateway, stored volumes', why: 'Everything is local. AWS receives backups as EBS snapshots.', clue: 'iSCSI, entire data set on-premises' },
      tape: { answer: 'Tape Gateway', why: 'A virtual tape library. The backup software stays the same.', clue: 'replace physical tapes, keep backup software' },
    }}
  />
)

export const OldCounter = () => (
  <Flow
    try="Partners have sent files over SFTP for years. Their programs must stay as they are."
    choose="Behind the counter"
    modes={[
      {
        label: 'Your own server',
        nodes: [node('p', 0, 0.5, 'Partners', 'users'), node('e', 1.5, 0.5, 'SFTP server\non EC2', 'server'), node('d', 3, 0.5, 'Its disk', 'disk')],
        edges: [['p>e', 'SFTP'], ['e>d']],
        steps: [
          { text: 'It works, but you run the server: updates, users, disk space, backups.', on: ['p', 'p>e', 'e', 'e>d', 'd'] },
          { text: 'At night the server stops. No partner can deliver until somebody repairs it.', on: ['p'], off: ['e'], tone: 'bad' },
        ],
      },
      {
        label: 'Transfer Family',
        nodes: [node('p', 0, 0.5, 'Partners', 'users'), node('r', 1, 0.5, 'Same name\nin Route 53', 'signpost'), node('t', 2, 0.5, 'Transfer\nFamily', 'mail'), node('b', 3, 0.5, 'S3 or EFS', 'bucket')],
        edges: [['p>r', 'SFTP'], ['r>t'], ['t>b']],
        steps: [
          { text: 'The name stays the same, so the partners change nothing. It now leads to the managed service.', on: ['p', 'p>r', 'r', 'r>t', 't'] },
          { text: 'The files land in S3 or EFS. The service runs in several zones, and you manage no server.', on: ['t', 't>b', 'b'], tone: 'ok' },
        ],
      },
      {
        label: 'Who may enter',
        nodes: [node('p', 0, 0, 'Partner A', 'user'), node('t', 1.5, 0, 'Transfer\nFamily', 'mail'), node('d', 1.5, 1.4, 'Active\nDirectory', 'org'), node('b', 3, 0, 'Folder of\npartner A', 'folder')],
        edges: [['p>t', 'login'], ['t>d', 'check'], ['t>b', 'IAM role']],
        steps: [
          { text: 'The service can keep the users itself. Or it asks the directory that you already have.', on: ['p', 'p>t', 't', 't>d', 'd'] },
          { text: 'Each user gets an IAM role. It opens only the part of the bucket that belongs to this partner.', on: ['t', 't>b', 'b'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const Protocols = () => (
  <Sorter
    try="A customer stands at the counter. Which protocol is it?"
    bins={[{ id: 'sftp', label: 'SFTP', hint: 'Over SSH' }, { id: 'ftps', label: 'FTPS', hint: 'Over TLS' }, { id: 'ftp', label: 'FTP', hint: 'No protection' }, { id: 'no', label: 'Not this counter' }]}
    items={[
      { name: 'Login with an SSH key', does: 'A partner sends files over the internet.', bin: 'sftp', why: 'The S in front stands for Secure, and it runs over SSH.' },
      { name: 'Protected by a certificate', does: 'The old FTP inside a TLS connection.', bin: 'ftps', why: 'The S at the end is the same idea as in HTTPS.' },
      { name: 'An old program inside the VPC', does: 'It knows no encryption at all.', bin: 'ftp', why: 'Plain FTP is offered only inside a VPC, never over the internet.' },
      { name: 'Copy a file server every night', bin: 'no', why: 'That is DataSync. Transfer Family waits for users who bring files.' },
      { name: 'Files must land on FSx for Lustre', bin: 'no', why: 'Transfer Family stores in Amazon S3 or Amazon EFS.' },
    ]}
  />
)

export const WithAgent = () => (
  <Flow
    try="Does the mover need a helper in the building?"
    choose="From where to where"
    modes={[
      {
        label: 'Your building, no agent',
        nodes: [node('f', 0, 0.6, 'File\nserver', 'server'), node('d', 1.5, 0.6, 'DataSync', 'truck'), node('s', 3, 0.6, 'S3, EFS\nor FSx', 'bucket')],
        edges: [['f>d'], ['d>s']],
        groups: [{ label: 'Your building', box: [0, 0.2, 1, 1.5] }],
        steps: [
          { text: 'The task starts in AWS. It should copy from a file server in your building.', on: ['d', 'd>s', 's'] },
          { text: 'DataSync cannot look into your network from outside. The server speaks NFS or SMB only inside.', on: ['d'], off: ['f>d'], tone: 'bad' },
        ],
      },
      {
        label: 'Your building, with agent',
        nodes: [node('f', 0, 0.6, 'File\nserver', 'server'), node('a', 1, 0.6, 'Agent', 'robot'), node('d', 2, 0.6, 'DataSync', 'truck'), node('s', 3, 0.6, 'S3, EFS\nor FSx', 'bucket')],
        edges: [['f>a', 'NFS/SMB'], ['a>d', 'TLS'], ['d>s']],
        groups: [{ label: 'Your building', box: [0, 0.2, 2, 1.5] }],
        steps: [
          { text: 'The agent is a small virtual machine next to your storage. It reads the files over NFS or SMB.', on: ['f', 'f>a', 'a'] },
          { text: 'It sends them encrypted to DataSync. Permissions, owners and dates arrive with them.', on: ['a', 'a>d', 'd', 'd>s', 's'], tone: 'ok' },
        ],
      },
      {
        label: 'AWS to AWS',
        nodes: [node('f', 0, 0.6, 'EFS in\nIreland', 'folder'), node('d', 1.5, 0.6, 'DataSync', 'truck'), node('s', 3, 0.6, 'EFS in\nOhio', 'folder')],
        edges: [['f>d'], ['d>s']],
        steps: [
          { text: 'Both sides are AWS services: S3, EFS or FSx, in one Region or two.', on: ['f', 's'] },
          { text: 'No agent is needed. DataSync reaches both by itself.', on: ['f', 'f>d', 'd', 'd>s', 's'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const HowToMove = () => (
  <Chooser
    try="Data has to get into AWS. Which service brings it?"
    start="what"
    tree={{
      what: { ask: 'What do you need?', options: [{ label: 'Move or copy files', go: 'time' }, { label: 'Keep using files from the office', go: 'gw' }, { label: 'Partners send files by FTP', go: 'tf' }, { label: 'Move a database', go: 'dms' }] },
      time: { ask: 'How long would the network need?', options: [{ label: 'A week or less', go: 'sync' }, { label: 'Longer, or no usable line', go: 'snow' }] },
      sync: { answer: 'AWS DataSync', why: 'Once or on a schedule, to S3, EFS or FSx. Keeps permissions and metadata.', clue: 'NFS or SMB, schedule, preserve metadata' },
      snow: { answer: 'AWS Snowball', why: 'The data travels by truck. Outside the exam, today: AWS Data Transfer Terminal or a wider line.', clue: 'hundreds of TB, limited bandwidth' },
      gw: { answer: 'AWS Storage Gateway', why: 'A bridge for daily work, with a local cache.', clue: 'hybrid, on-premises application, low latency' },
      tf: { answer: 'AWS Transfer Family', why: 'A managed FTP counter in front of S3 or EFS.', clue: 'SFTP, partners, no change for clients' },
      dms: { answer: 'AWS Database Migration Service', why: 'It copies records and follows changes while the old database runs.', clue: 'database migration, minimal downtime' },
    }}
  />
)

export const ThreeFamilies = () => (
  <Sorter
    try="Disk, folder or bucket?"
    bins={[{ id: 'block', label: 'Block', hint: 'A disk' }, { id: 'file', label: 'File', hint: 'A shared folder' }, { id: 'object', label: 'Object', hint: 'A bucket' }]}
    items={[
      { name: 'Amazon EBS', does: 'A network disk for one instance.', bin: 'block', why: 'The instance formats it like a normal disk.' },
      { name: 'Amazon EFS', does: 'Many Linux instances open it together.', bin: 'file', why: 'It speaks NFS and has folders and permissions.' },
      { name: 'S3 Glacier Deep Archive', does: 'The cheapest place for old files.', bin: 'object', why: 'Glacier classes are part of S3.' },
      { name: 'Instance store', does: 'Fast, but empty after a stop.', bin: 'block', why: 'It is a real disk inside the host.' },
      { name: 'FSx for Lustre', does: 'For large calculations.', bin: 'file', why: 'All FSx types are file systems.' },
      { name: 'Amazon S3', does: 'Unlimited, reached with web requests.', bin: 'object', why: 'You read and write whole objects by key.' },
    ]}
  />
)

export const WhichStorage = () => (
  <Chooser
    try="The last question of many exam tasks: where does the data live?"
    start="who"
    tree={{
      who: { ask: 'Who uses the data?', options: [{ label: 'One server, as its disk', go: 'one' }, { label: 'Many servers, as shared files', go: 'many' }, { label: 'Users or programs, over the web', go: 'web' }] },
      one: { ask: 'May the data be lost when the instance stops?', options: [{ label: 'No', go: 'ebs' }, { label: 'Yes, speed is everything', go: 'store' }] },
      many: { ask: 'Which system do they use?', options: [{ label: 'Linux', go: 'linux' }, { label: 'Windows', go: 'win' }, { label: 'Both, or a mix of protocols', go: 'ontap' }] },
      linux: { ask: 'What kind of work?', options: [{ label: 'Websites, home folders, containers', go: 'efs' }, { label: 'HPC or machine learning', go: 'lustre' }, { label: 'We bring our ZFS server', go: 'zfs' }] },
      web: { ask: 'How often is it read?', options: [{ label: 'Now and then, or often', go: 's3' }, { label: 'Hardly ever, kept for years', go: 'glacier' }] },
      ebs: { answer: 'Amazon EBS', why: 'It outlives the instance and can be backed up with snapshots.', clue: 'boot volume, database on EC2' },
      store: { answer: 'Instance store', why: 'The disk is inside the host. Highest IOPS, no safety.', clue: 'temporary data, buffer, highest I/O' },
      efs: { answer: 'Amazon EFS', why: 'Shared over several zones. It grows by itself.', clue: 'Linux, POSIX, multiple AZs' },
      lustre: { answer: 'FSx for Lustre', why: 'Hundreds of GB per second, linked with S3.', clue: 'HPC, machine learning' },
      zfs: { answer: 'FSx for OpenZFS', why: 'The same file system, run by AWS.', clue: 'ZFS, NFS, clones' },
      win: { answer: 'FSx for Windows File Server', why: 'SMB and Active Directory.', clue: 'SMB, Windows, AD' },
      ontap: { answer: 'FSx for NetApp ONTAP', why: 'NFS, SMB and iSCSI on the same data.', clue: 'multi-protocol, NetApp' },
      s3: { answer: 'Amazon S3', why: 'A bucket never gets full, and each object has a web address.', clue: 'static files, data lake, HTTP' },
      glacier: { answer: 'S3 Glacier classes', why: 'The lowest price for data that rests.', clue: 'archive, compliance, years' },
    }}
  />
)
