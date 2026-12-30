import { Bars, Chooser, Flow, Sorter } from '../../../engine/kit/index.ts'

export const BucketNames = () => (
  <Sorter
    try="Will S3 accept this bucket name?"
    bins={[{ id: 'ok', label: 'Accepted' }, { id: 'no', label: 'Refused' }]}
    items={[
      { name: 'my-shop-photos-2026', bin: 'ok', why: 'Lowercase letters, numbers and hyphens are fine, if nobody else owns the name.' },
      { name: 'MyShopPhotos', bin: 'no', why: 'Capital letters are not allowed.' },
      { name: 'my_shop_photos', bin: 'no', why: 'Underscores are not allowed.' },
      { name: '192.168.5.4', bin: 'no', why: 'A name must not look like an IP address.' },
      { name: '4photos', bin: 'ok', why: 'A name may start with a number.' },
      { name: 'xn--photos', bin: 'no', why: 'The start xn-- is reserved.' },
    ]}
  />
)

export const WhichPolicy = () => (
  <Chooser
    try="Who needs the bucket? Follow the question to the right rule."
    start="who"
    tree={{
      who: { ask: 'Who needs access?', options: [{ label: 'A person in my account', go: 'user' }, { label: 'An AWS service such as EC2', go: 'role' }, { label: 'Another AWS account', go: 'cross' }, { label: 'The whole internet', go: 'public' }, { label: 'Nobody outside, ever', go: 'block' }] },
      user: { answer: 'IAM policy', why: 'Attach it to a group or role the person uses.', clue: 'an IAM user in the same account' },
      role: { answer: 'IAM role', why: 'The instance or function gets temporary credentials.', clue: 'an application on EC2, no stored keys' },
      cross: { answer: 'Bucket policy', why: 'Name the other account as Principal. That account also allows its own users.', clue: 'cross-account access, a partner account' },
      public: { answer: 'Bucket policy with Principal *', why: 'Turn off Block Public Access for this bucket first. For most websites, CloudFront with a private bucket is safer.', clue: 'anonymous visitors, public website' },
      block: { answer: 'Block Public Access on the account', why: 'It overrides every public policy, today and later.', clue: 'prevent data leaks, never public' },
    }}
  />
)

export const Website = () => (
  <Flow
    try="A visitor opens a website that is stored in a bucket."
    choose="The bucket"
    modes={[
      {
        label: 'Just created',
        nodes: [{ id: 'v', at: [0, 0.5], label: 'Visitor', icon: 'user' }, { id: 'p', at: [1.5, 0.5], label: 'Public access\nblocked', icon: 'gate' }, { id: 'b', at: [3, 0.5], label: 'Bucket\nindex.html', icon: 'bucket' }],
        edges: [['v>p', 'HTTP'], ['p>b']],
        steps: [
          { text: 'Website hosting is on and index.html is in the bucket. The visitor asks for the page.', on: ['v', 'v>p'] },
          { text: '"403 Forbidden". The file is there, but the public may not read it.', on: ['p'], off: ['p>b'], tone: 'bad' },
        ],
      },
      {
        label: 'Opened for reading',
        nodes: [{ id: 'v', at: [0, 0.5], label: 'Visitor', icon: 'user' }, { id: 'p', at: [1.5, 0.5], label: 'Policy: all\nmay read', icon: 'file' }, { id: 'b', at: [3, 0.5], label: 'Bucket\nindex.html', icon: 'bucket' }],
        edges: [['v>p', 'HTTP'], ['p>b']],
        steps: [
          { text: 'You turn off Block Public Access and add a policy that allows s3:GetObject to everybody.', on: ['p'] },
          { text: 'The page opens. The address is HTTP only, so the browser says "not secure".', on: ['v', 'v>p', 'p', 'p>b', 'b'], tone: 'ok' },
        ],
      },
      {
        label: 'Private, behind CloudFront',
        nodes: [{ id: 'v', at: [0, 0.5], label: 'Visitor', icon: 'user' }, { id: 'p', at: [1.5, 0.5], label: 'CloudFront', icon: 'shop' }, { id: 'b', at: [3, 0.5], label: 'Private\nbucket', icon: 'bucket' }],
        edges: [['v>p', 'HTTPS'], ['p>b', 'signed']],
        steps: [
          { text: 'The visitor talks to CloudFront over HTTPS, with your own domain name.', on: ['v', 'v>p', 'p'] },
          { text: 'Only CloudFront may read the bucket. The bucket itself stays closed. Module 10 shows how.', on: ['p', 'p>b', 'b'], tone: 'ok' },
        ],
      },
    ]}
  />
)

const three = [{ id: 'a', at: [0, 0.5] as [number, number], label: 'Bucket 1\nIreland', icon: 'bucket' }, { id: 'b', at: [1.5, 0.5] as [number, number], label: 'Bucket 2\nOhio', icon: 'bucket' }, { id: 'c', at: [3, 0.5] as [number, number], label: 'Bucket 3\nSydney', icon: 'bucket' }]
export const Replicate = () => (
  <Flow
    try="Three things about replication that questions love to test."
    choose="What happens to"
    modes={[
      {
        label: 'Old objects',
        nodes: [{ id: 'old', at: [0, 0], label: 'Old object', icon: 'box' }, { id: 'new', at: [0, 1.2], label: 'New object', icon: 'box' }, { id: 'a', at: [1.5, 0.6], label: 'Source', icon: 'bucket' }, { id: 'b', at: [3, 0.6], label: 'Target', icon: 'bucket' }],
        edges: [['old>a', 'last year'], ['new>a', 'today'], ['a>b', 'copies']],
        steps: [
          { text: 'An object was uploaded last year. Today you switch replication on.', on: ['old', 'old>a', 'a'] },
          { text: 'A new object arrives and is copied to the target within minutes.', on: ['new', 'new>a', 'a', 'a>b', 'b'], tone: 'ok' },
          { text: 'The old object is not copied. Run S3 Batch Replication once for everything that came before.', on: ['a'], off: ['old'], tone: 'bad' },
        ],
      },
      {
        label: 'A chain of three',
        nodes: three,
        edges: [['a>b', 'rule'], ['b>c', 'rule']],
        steps: [
          { text: 'Bucket 1 copies to bucket 2. Bucket 2 copies to bucket 3. You upload a file to bucket 1.', on: ['a'] },
          { text: 'It reaches bucket 2.', on: ['a', 'a>b', 'b'], tone: 'ok' },
          { text: 'It stops there. A replica is not replicated again. Add a second target to bucket 1 if bucket 3 needs the file.', on: ['b'], off: ['b>c'], tone: 'bad' },
        ],
      },
      {
        label: 'Deletes',
        nodes: [{ id: 'm', at: [0, 0], label: 'Delete\nmarker', icon: 'file' }, { id: 'd', at: [0, 1.3], label: 'Delete by\nversion ID', icon: 'fire' }, { id: 'a', at: [1.5, 0.6], label: 'Source', icon: 'bucket' }, { id: 'b', at: [3, 0.6], label: 'Target', icon: 'bucket' }],
        edges: [['m>a'], ['d>a'], ['a>b']],
        steps: [
          { text: 'A normal delete adds a delete marker. The marker is copied only if you switched that option on.', on: ['m', 'm>a', 'a', 'a>b'] },
          { text: 'A permanent delete of one version is never copied. The target keeps its copy, so nobody can wipe both sides at once.', on: ['b', 'd', 'd>a', 'a'], off: ['a>b'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const CrrSrr = () => (
  <Sorter
    try="Same city or another city?"
    bins={[{ id: 'crr', label: 'CRR', hint: 'Another Region' }, { id: 'srr', label: 'SRR', hint: 'Same Region' }]}
    items={[
      { name: 'Legal copy', does: 'A regulation asks for a copy far away.', bin: 'crr', why: 'Distance is the requirement, so it must be another Region.' },
      { name: 'One log bucket', does: 'Bring logs from ten buckets of one Region together.', bin: 'srr', why: 'Everything stays in one Region.' },
      { name: 'Readers in Asia', does: 'Data is in Europe. Reads from Asia are slow.', bin: 'crr', why: 'A copy near the readers shortens the trip.' },
      { name: 'Live test data', does: 'A test account needs production data. Data may not leave the country.', bin: 'srr', why: 'Another account is fine. Another Region is not needed, and here not allowed.' },
    ]}
  />
)

export const Events = () => (
  <Flow
    try="A photo arrives. Who hears the bell?"
    choose="The bell is wired to"
    modes={[
      {
        label: 'Lambda directly',
        nodes: [{ id: 'u', at: [0, 0.5], label: 'User', icon: 'phone' }, { id: 's', at: [1, 0.5], label: 'S3\nphotos/', icon: 'bucket' }, { id: 'l', at: [2, 0.5], label: 'Lambda', icon: 'function' }, { id: 't', at: [3, 0.5], label: 'S3\nthumbs/', icon: 'bucket' }],
        edges: [['u>s', 'photo'], ['s>l', 'event'], ['l>t', 'small']],
        steps: [
          { text: 'A user uploads cat.jpg. The rule listens for new objects that end in .jpg.', on: ['u', 'u>s', 's'] },
          { text: 'S3 calls the function. This works only if the resource policy of the function lets S3 call it.', on: ['s', 's>l', 'l'] },
          { text: 'The function saves a small copy under another prefix. With the same prefix it would call itself again and again.', on: ['l', 'l>t', 't'], tone: 'ok' },
        ],
      },
      {
        label: 'Several receivers',
        nodes: [{ id: 's', at: [0, 1], label: 'S3', icon: 'bucket' }, { id: 'n', at: [1.4, 1], label: 'SNS topic', icon: 'topic' }, { id: 'q', at: [3, 0], label: 'SQS queue', icon: 'queue' }, { id: 'l', at: [3, 1], label: 'Lambda', icon: 'function' }, { id: 'm', at: [3, 2], label: 'Email', icon: 'mail' }],
        edges: [['s>n', 'event'], ['n>q'], ['n>l'], ['n>m']],
        steps: [
          { text: 'Two S3 rules may not cover the same event and the same names. So S3 tells one SNS topic.', on: ['s', 's>n', 'n'] },
          { text: 'The topic tells everybody who subscribed. This is called fan-out.', on: ['n', 'n>q', 'n>l', 'n>m', 'q', 'l', 'm'], tone: 'ok' },
        ],
      },
      {
        label: 'EventBridge',
        nodes: [{ id: 's', at: [0, 1], label: 'S3', icon: 'bucket' }, { id: 'e', at: [1.4, 1], label: 'EventBridge\nrules', icon: 'signpost' }, { id: 'f', at: [3, 0], label: 'Step\nFunctions', icon: 'gear' }, { id: 'k', at: [3, 1.1], label: 'Kinesis', icon: 'stream' }, { id: 'a', at: [3, 2.2], label: 'Archive', icon: 'box' }],
        edges: [['s>e', 'all events'], ['e>f', 'by size'], ['e>k', 'by name'], ['e>a']],
        steps: [
          { text: 'You turn EventBridge on for the bucket once. S3 then sends it every event, without any rule in S3.', on: ['s', 's>e', 'e'] },
          { text: 'Rules look at the size, the name or the metadata, and choose among many services.', on: ['e', 'e>f', 'e>k', 'f', 'k'] },
          { text: 'Events can be archived and replayed later. The direct notifications cannot do that.', on: ['e', 'e>a', 'a'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const ClassChooser = () => (
  <Chooser
    try="Pick a storage class the way you should in the exam."
    start="known"
    tree={{
      known: { ask: 'Do you know how often the data is read?', options: [{ label: 'No, or it changes', go: 'int' }, { label: 'Often, all the time', go: 'zone' }, { label: 'Rarely', go: 'wait' }] },
      zone: { ask: 'Do your servers in one zone need single-digit milliseconds?', options: [{ label: 'No, normal speed is fine', go: 'std' }, { label: 'Yes, the lowest delay possible', go: 'exp' }] },
      wait: { ask: 'How long may a reader wait?', options: [{ label: 'Not at all', go: 'rare' }, { label: 'Less than 12 hours', go: 'gfr' }, { label: '12 hours or more', go: 'gda' }] },
      rare: { ask: 'How rare, and can you recreate it?', options: [{ label: 'About monthly, cannot be recreated', go: 'ia' }, { label: 'About monthly, can be recreated', go: 'oz' }, { label: 'About once a quarter, kept for months', go: 'gir' }] },
      int: { answer: 'S3 Intelligent-Tiering', why: 'It follows the real use and has no retrieval fee.', clue: 'unknown, unpredictable or changing access' },
      std: { answer: 'S3 Standard', why: 'No fee for reading and no minimum stay.', clue: 'frequently accessed, active data' },
      exp: { answer: 'S3 Express One Zone', why: 'Data sits in the same zone as your servers.', clue: 'single-digit millisecond latency, AI training, one AZ' },
      ia: { answer: 'S3 Standard-IA', why: 'Several zones, instant access, a fee per GB read. Minimum stay 30 days.', clue: 'infrequent, but rapid access when needed, backups' },
      oz: { answer: 'S3 One Zone-IA', why: 'Cheaper than Standard-IA, because it uses one zone. Minimum stay 30 days.', clue: 'reproducible data, secondary backup copy' },
      gir: { answer: 'S3 Glacier Instant Retrieval', why: 'Archive price with millisecond access. Minimum stay 90 days.', clue: 'once a quarter, milliseconds' },
      gfr: { answer: 'S3 Glacier Flexible Retrieval', why: '1 to 5 minutes, 3 to 5 hours, or 5 to 12 hours, depending on what you pay. Minimum stay 90 days.', clue: 'archive, retrieved within a few hours' },
      gda: { answer: 'S3 Glacier Deep Archive', why: 'The lowest price. 12 hours standard, 48 hours bulk. Minimum stay 180 days.', clue: 'retain 7 to 10 years, replace tapes, lowest cost' },
    }}
  />
)

const day = (v: number) => (v ? `${v} days` : 'None')
export const ClassBars = () => (
  <Bars
    try="Compare the classes. Notice that the first two charts point in opposite directions."
    metrics={[
      { id: 'keep', label: 'Price to keep', format: (v) => `$${v.toFixed(2)} per TB a month`, note: 'Approximate us-east-1 prices.' },
      { id: 'read', label: 'Price to read', format: (v) => (v ? `$${v} per TB read` : 'Free'), note: 'Approximate us-east-1 prices at standard retrieval speed. Bulk retrieval from Flexible Retrieval is free.' },
      { id: 'stay', label: 'Minimum stay', format: day },
      { id: 'wait', label: 'Longest wait', format: (v) => (v ? `${v} hours` : 'Milliseconds'), note: 'Slowest option of each class.' },
    ]}
    items={[
      { name: 'Standard', values: { keep: 23, read: 0, stay: 0, wait: 0 } },
      { name: 'Standard-IA', values: { keep: 12.5, read: 10, stay: 30, wait: 0 } },
      { name: 'One Zone-IA', values: { keep: 10, read: 10, stay: 30, wait: 0 } },
      { name: 'Glacier Instant', values: { keep: 4, read: 30, stay: 90, wait: 0 } },
      { name: 'Glacier Flexible', values: { keep: 3.6, read: 10, stay: 90, wait: 12 } },
      { name: 'Deep Archive', values: { keep: 0.99, read: 20, stay: 180, wait: 48 } },
    ]}
  />
)

export const Downhill = () => (
  <Sorter
    try="Can one lifecycle rule do this?"
    bins={[{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }]}
    items={[
      { name: 'Standard to Deep Archive', bin: 'yes', why: 'A rule may skip shelves on the way down.' },
      { name: 'Glacier Flexible to Standard', bin: 'no', why: 'Rules never go up. Restore the object, then copy it.' },
      { name: 'Delete old versions', does: 'Noncurrent versions, 90 days old', bin: 'yes', why: 'An expiration action can target noncurrent versions.' },
      { name: 'Encrypt old objects', bin: 'no', why: 'Rules only move and delete. Use S3 Batch Operations.' },
      { name: 'Clean unfinished uploads', does: 'Parts of multipart uploads that never ended', bin: 'yes', why: 'The rule aborts them after the number of days you set. It saves hidden costs.' },
      { name: 'Move when nobody reads it', bin: 'no', why: 'Rules look at age, not at reads. That is the job of Intelligent-Tiering.' },
    ]}
  />
)

export const SpeedChooser = () => (
  <Chooser
    try="S3 is too slow. What exactly is slow?"
    start="what"
    tree={{
      what: { ask: 'What is slow?', options: [{ label: 'Uploading', go: 'up' }, { label: 'Downloading', go: 'down' }, { label: 'Too many requests per second', go: 'rate' }, { label: 'The delay of each request', go: 'delay' }] },
      up: { ask: 'Why?', options: [{ label: 'The files are large', go: 'multi' }, { label: 'The users are far from the Region', go: 'accel' }] },
      down: { ask: 'What do people download?', options: [{ label: 'The same files, all over the world', go: 'cdn' }, { label: 'One very large file', go: 'range' }, { label: 'Only the start of a file', go: 'range' }] },
      multi: { answer: 'Multipart upload', why: 'Parts travel in parallel, and only a failed part is repeated.', clue: 'over 100 MB, unreliable network' },
      accel: { answer: 'S3 Transfer Acceleration', why: 'The upload enters AWS at the nearest edge location. Works together with multipart.', clue: 'users across continents upload to one bucket' },
      cdn: { answer: 'Amazon CloudFront', why: 'Copies wait at the edge, close to the readers.', clue: 'global users, static content, repeated reads' },
      range: { answer: 'Byte-range fetches', why: 'Ask for slices in parallel, or for one slice only.', clue: 'parallelise downloads, read the file header' },
      rate: { answer: 'More prefixes', why: 'Each prefix adds at least 3,500 writes and 5,500 reads per second.', clue: '503 Slow Down, thousands of requests per second' },
      delay: { answer: 'S3 Express One Zone', why: 'Single-digit milliseconds, in the zone of your servers.', clue: 'consistent single-digit millisecond latency' },
    }}
  />
)

export const Tools = () => (
  <Sorter
    try="Which tool does the foreman reach for?"
    bins={[{ id: 'batch', label: 'Batch Operations', hint: 'Acts' }, { id: 'inv', label: 'S3 Inventory', hint: 'Lists' }, { id: 'lens', label: 'Storage Lens', hint: 'Shows all' }, { id: 'sca', label: 'Class Analysis', hint: 'Advises' }]}
    items={[
      { name: 'Restore 2 million archives', bin: 'batch', why: 'One request, a long list, retries included.' },
      { name: 'Fastest growing bucket in 40 accounts', bin: 'lens', why: 'Only Storage Lens looks across the organization.' },
      { name: 'Which objects are not encrypted?', does: 'You need the object names.', bin: 'inv', why: 'The inventory file names each object with its encryption status.' },
      { name: 'When to move to Standard-IA?', bin: 'sca', why: 'It watches access by age and suggests a day.' },
      { name: 'Run a Lambda function on every object', bin: 'batch', why: 'Batch Operations can call your function once per object.' },
      { name: 'How many buckets lack versioning?', bin: 'lens', why: 'Data protection metrics are part of Storage Lens.' },
    ]}
  />
)
