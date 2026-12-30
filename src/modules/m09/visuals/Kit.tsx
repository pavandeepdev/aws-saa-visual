import { Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const EncryptChooser = () => (
  <Chooser
    try="Which kind of encryption does the question want?"
    start="where"
    tree={{
      where: { ask: 'May AWS see the content while it encrypts?', options: [{ label: 'No. It must be encrypted before it leaves us', go: 'client' }, { label: 'Yes, that is fine', go: 'key' }] },
      key: { ask: 'May the key be stored in AWS?', options: [{ label: 'No. We send it with each request', go: 'c' }, { label: 'Yes', go: 'control' }] },
      control: { ask: 'Do you need control over the key, or a log of its use?', options: [{ label: 'No. As little work as possible', go: 's3' }, { label: 'Yes', go: 'layers' }] },
      layers: { ask: 'How many layers does the rule ask for?', options: [{ label: 'One, or it does not say', go: 'kms' }, { label: 'Two', go: 'dsse' }] },
      client: { answer: 'Client-side encryption', why: 'You lock and unlock. S3 stores scrambled data.', clue: 'before sending, AWS must not have access to the data' },
      c: { answer: 'SSE-C', why: 'S3 uses your key and forgets it. HTTPS only.', clue: 'customer-provided keys, not stored in AWS' },
      s3: { answer: 'SSE-S3', why: 'Free, automatic and already on.', clue: 'least operational overhead, no key management' },
      kms: { answer: 'SSE-KMS', why: 'Key policy, rotation and CloudTrail records.', clue: 'audit key usage, control access to the key' },
      dsse: { answer: 'DSSE-KMS', why: 'Two independent layers, both on the server side.', clue: 'dual-layer, multilayer encryption' },
    }}
  />
)

export const KmsPath = () => (
  <Flow
    try="Follow one download from a bucket with SSE-KMS."
    choose="The reader has"
    modes={[
      {
        label: 'Both permissions',
        nodes: [{ id: 'u', at: [0, 0.6], label: 'Reader', icon: 'user' }, { id: 's', at: [1.5, 0.6], label: 'S3 bucket', icon: 'bucket' }, { id: 'k', at: [3, 0], label: 'AWS KMS', icon: 'key' }, { id: 't', at: [3, 1.3], label: 'CloudTrail', icon: 'file' }],
        edges: [['u>s', 'get file'], ['s>k', 'Decrypt'], ['k>t', 'logged']],
        steps: [
          { text: 'The reader asks for the file and has s3:GetObject.', on: ['u', 'u>s', 's'] },
          { text: 'S3 asks KMS to unlock the data key, in the name of the reader.', on: ['s', 's>k', 'k'] },
          { text: 'The reader may use the key, so the file is unlocked and sent. The use of the key is recorded.', on: ['u', 's', 'k', 'k>t', 't'], tone: 'ok' },
        ],
      },
      {
        label: 'Only S3 permission',
        nodes: [{ id: 'u', at: [0, 0.5], label: 'Reader', icon: 'user' }, { id: 's', at: [1.5, 0.5], label: 'S3 bucket', icon: 'bucket' }, { id: 'k', at: [3, 0.5], label: 'AWS KMS', icon: 'key' }],
        edges: [['u>s', 'get file'], ['s>k', 'Decrypt']],
        steps: [
          { text: 'The reader has s3:GetObject. S3 finds the file.', on: ['u', 'u>s', 's'] },
          { text: 'KMS says no, because kms:Decrypt is missing. The reader sees "Access Denied", although the S3 rules are right.', on: ['s'], off: ['s>k'], tone: 'bad' },
        ],
      },
    ]}
  />
)

export const KeyRules = () => (
  <RuleOut
    try="Switch on what the question demands. See which method survives."
    needs={[
      { id: 'out', label: 'Keys never stored in AWS', on: true },
      { id: 'blind', label: 'AWS never sees the content' },
      { id: 'audit', label: 'AWS logs each use of the key' },
      { id: 'server', label: 'S3 does the encryption' },
      { id: 'easy', label: 'No key handling in the application' },
    ]}
    options={[
      { name: 'SSE-S3', note: 'Automatic. S3 owns the key.', fails: { out: 'S3 stores the key', blind: 'S3 encrypts, so it sees the content', audit: 'no log of key use for you' } },
      { name: 'SSE-KMS', note: 'Your rules on a key in KMS.', fails: { out: 'the key is in KMS', blind: 'S3 encrypts, so it sees the content' } },
      { name: 'SSE-C', note: 'Your key travels with each request.', fails: { blind: 'S3 encrypts, so it sees the content', audit: 'AWS keeps nothing about your key', easy: 'the application sends the key each time' } },
      { name: 'Client-side', note: 'You do everything before the upload.', fails: { audit: 'AWS does not see your own key', server: 'you encrypt, not S3', easy: 'the application encrypts and decrypts' } },
    ]}
  />
)

/** A zero-width space between the parts lets a long address wrap there on a phone. */
const url = (...parts: string[]) => parts.join('\u200b')

export const Origins = () => (
  <Sorter
    try="Your page is https://www.shop.com/cart. Is the other address the same origin?"
    bins={[{ id: 'same', label: 'Same origin', hint: 'No CORS needed' }, { id: 'other', label: 'Other origin', hint: 'CORS needed' }]}
    items={[
      { name: url('https://', 'www.shop.com', '/images'), bin: 'same', why: 'Only the path is different. Paths do not count.' },
      { name: url('http://', 'www.shop.com'), bin: 'other', why: 'The protocol is different.' },
      { name: url('https://', 'img.shop.com'), bin: 'other', why: 'The host is different, even with the same company name.' },
      { name: url('https://', 'www.shop.com', ':8443'), bin: 'other', why: 'The port is different. HTTPS normally uses 443.' },
      { name: url('https://', 'www.shop.com', ':443', '/x'), bin: 'same', why: '443 is the normal port for HTTPS, so nothing changes.' },
    ]}
  />
)

export const NeedsCode = () => (
  <Sorter
    try="MFA Delete is on. Does S3 ask for a code?"
    bins={[{ id: 'yes', label: 'Code needed' }, { id: 'no', label: 'No code' }]}
    items={[
      { name: 'Delete a version by its ID', bin: 'yes', why: 'This is final. The shredder is locked.' },
      { name: 'Delete a file the normal way', bin: 'no', why: 'It only adds a delete marker, which can be undone.' },
      { name: 'Suspend versioning', bin: 'yes', why: 'It would weaken the protection of all later files.' },
      { name: 'List deleted versions', bin: 'no', why: 'Looking does not destroy anything.' },
      { name: 'Upload a new version', bin: 'no', why: 'The old copy stays behind the new one.' },
    ]}
  />
)

export const ShareChooser = () => (
  <Chooser
    try="Somebody needs a private object. How do you let them in?"
    start="who"
    tree={{
      who: { ask: 'Does the person or program have an AWS identity?', options: [{ label: 'Yes', go: 'long' }, { label: 'No', go: 'cdn' }] },
      long: { ask: 'Who is it?', options: [{ label: 'An application on EC2 or Lambda', go: 'role' }, { label: 'Another AWS account', go: 'policy' }, { label: 'One of many teams on a shared bucket', go: 'point' }] },
      cdn: { ask: 'How are the files delivered?', options: [{ label: 'One file, straight from S3', go: 'pre' }, { label: 'Many files or worldwide, through CloudFront', go: 'signed' }] },
      role: { answer: 'IAM role', why: 'Temporary credentials, renewed by AWS.', clue: 'no long-term credentials' },
      policy: { answer: 'Bucket policy', why: 'It names the other account as Principal.', clue: 'cross-account' },
      point: { answer: 'S3 access point', why: 'A small policy per team.', clue: 'many teams, complex bucket policy' },
      pre: { answer: 'Pre-signed URL', why: 'One object, one action, a few minutes or hours.', clue: 'temporary access, without AWS credentials' },
      signed: { answer: 'CloudFront signed URL or signed cookies', why: 'Works at the edge. Cookies cover many files at once.', clue: 'premium content, distributed globally' },
    }}
  />
)

export const WhichLock = () => (
  <RuleOut
    try="Which protection does the question want? Add its demands."
    needs={[
      { id: 'root', label: 'Not even root may delete', on: true },
      { id: 'open', label: 'End date is unknown' },
      { id: 'spare', label: 'A few admins may override' },
      { id: 'fixed', label: 'Ends by itself on a date' },
    ]}
    options={[
      { name: 'Versioning', note: 'Undo for accidents.', fails: { root: 'versions can be deleted for good', open: 'it does not block deletion', fixed: 'it has no date', spare: 'it blocks nobody' } },
      { name: 'MFA Delete', note: 'A code for the shredder.', fails: { root: 'root can delete with the device', spare: 'only root holds the device', fixed: 'it has no date' } },
      { name: 'Governance mode', note: 'Locked, with a spare key.', fails: { root: 'the bypass right opens it', open: 'it needs a period' } },
      { name: 'Compliance mode', note: 'Locked, no spare key.', fails: { open: 'it needs a period, and you cannot shorten it', spare: 'nobody can override it' } },
      { name: 'Legal hold', note: 'A seal without a date.', fails: { fixed: 'someone must remove it by hand', spare: 'it blocks everybody until it is removed' } },
    ]}
  />
)

export const Counters = () => (
  <Flow
    try="Three teams share one bucket."
    choose="Rules are written"
    modes={[
      {
        label: 'In one bucket policy',
        nodes: [{ id: 'f', at: [0, 0], label: 'Finance', icon: 'users' }, { id: 's', at: [0, 1.1], label: 'Sales', icon: 'users' }, { id: 'a', at: [0, 2.2], label: 'Analysts', icon: 'users' }, { id: 'p', at: [1.5, 1.1], label: 'One long\npolicy', icon: 'file' }, { id: 'b', at: [3, 1.1], label: 'Bucket', icon: 'bucket' }],
        edges: [['f>p'], ['s>p'], ['a>p'], ['p>b']],
        steps: [
          { text: 'Every team, every prefix and every exception stands in the same document.', on: ['f', 's', 'a', 'f>p', 's>p', 'a>p', 'p'] },
          { text: 'You change a line for sales and make a mistake. Finance is locked out as well.', on: ['s', 's>p', 'p'], off: ['f>p'], tone: 'bad' },
        ],
      },
      {
        label: 'In access points',
        nodes: [{ id: 'f', at: [0, 0], label: 'Finance', icon: 'users' }, { id: 's', at: [0, 1.1], label: 'Sales', icon: 'users' }, { id: 'a', at: [0, 2.2], label: 'Analysts', icon: 'users' }, { id: 'pf', at: [1.5, 0], label: 'Finance\npoint', icon: 'door' }, { id: 'ps', at: [1.5, 1.1], label: 'Sales\npoint', icon: 'door' }, { id: 'pa', at: [1.5, 2.2], label: 'Analytics\npoint', icon: 'door' }, { id: 'b', at: [3, 1.1], label: 'Bucket', icon: 'bucket' }],
        edges: [['f>pf'], ['s>ps'], ['a>pa'], ['pf>b', 'finance/'], ['ps>b', 'sales/'], ['pa>b', 'read all']],
        steps: [
          { text: 'Each team uses its own counter, with its own address and a short policy.', on: ['f', 's', 'a', 'f>pf', 's>ps', 'a>pa', 'pf', 'ps', 'pa'] },
          { text: 'A change at the sales counter cannot hurt finance. The bucket policy stays short.', on: ['pf', 'ps', 'pa', 'pf>b', 'ps>b', 'pa>b', 'b'], tone: 'ok' },
        ],
      },
      {
        label: 'For one VPC only',
        nodes: [{ id: 'e', at: [0, 0.7], label: 'EC2', icon: 'server' }, { id: 'v', at: [1, 0.7], label: 'VPC\nendpoint', icon: 'gate' }, { id: 'p', at: [2, 0.7], label: 'Access\npoint', icon: 'door' }, { id: 'b', at: [3, 0.7], label: 'Bucket', icon: 'bucket' }],
        edges: [['e>v'], ['v>p'], ['p>b']],
        groups: [{ label: 'VPC', box: [0, 0.3, 2, 1.45] }],
        steps: [
          { text: 'The access point has a VPC origin. It accepts only traffic from this private network.', on: ['e', 'e>v', 'v', 'v>p', 'p'] },
          { text: 'Three policies must agree: the endpoint policy, the access point policy and the bucket policy.', on: ['v', 'p', 'p>b', 'b'], tone: 'ok' },
        ],
      },
    ]}
  />
)

const nodes = [{ id: 'app', at: [0, 1] as [number, number], label: 'App in\nEurope', icon: 'phone' }, { id: 'm', at: [1.4, 1] as [number, number], label: 'One global\naddress', icon: 'globe' }, { id: 'v', at: [3, 0] as [number, number], label: 'Virginia', icon: 'bucket' }, { id: 'i', at: [3, 1] as [number, number], label: 'Ireland', icon: 'bucket' }, { id: 's', at: [3, 2] as [number, number], label: 'Singapore', icon: 'bucket' }]
export const Branches = () => (
  <Flow
    try="An application in Europe calls the one number."
    choose="Today"
    modes={[
      {
        label: 'All branches open',
        nodes, edges: [['app>m'], ['m>v'], ['m>i'], ['m>s']],
        steps: [
          { text: 'The application knows one address only. The request enters the AWS network nearby.', on: ['app', 'app>m', 'm'] },
          { text: 'The nearest bucket answers: Ireland.', on: ['m', 'm>i', 'i'], tone: 'ok' },
          { text: 'Two-way replication keeps the three buckets in step. You have to set it up. There is a short delay.', on: ['v', 'i', 's'] },
        ],
      },
      {
        label: 'Ireland has trouble',
        nodes, edges: [['app>m'], ['m>v'], ['m>i'], ['m>s']],
        steps: [
          { text: 'Requests to Ireland fail.', on: ['app', 'app>m', 'm'], off: ['i', 'm>i'], tone: 'bad' },
          { text: 'You use the failover controls and set Ireland to passive. Within minutes traffic goes to Virginia. The application changes nothing.', on: ['app', 'app>m', 'm', 'm>v', 'v'], off: ['i'], tone: 'ok' },
        ],
      },
    ]}
  />
)
