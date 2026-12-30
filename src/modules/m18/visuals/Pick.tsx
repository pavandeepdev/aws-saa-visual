import { Chooser, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const WhichWay = () => (
  <Sorter
    try="You read this in a question. Where must the lock be?"
    items={[
      { name: 'Traffic between browser and load balancer', bin: 'road', why: 'It moves, so it needs TLS.' },
      { name: 'EBS volumes must be encrypted at rest', bin: 'store', why: 'At rest and an AWS service: server side with KMS.' },
      { name: 'AWS must not be able to read the files', bin: 'home', why: 'Only a lock from before the upload can promise this.' },
      { name: 'Stop a man in the middle', bin: 'road', why: 'The middle is the road.' },
      { name: 'A database administrator must not see the ID numbers', bin: 'home', why: 'The app locks the field before writing it.' },
      { name: 'Encrypt S3 objects with the least effort', bin: 'store', why: 'S3 does it by itself for every new object.' },
    ]}
    bins={[
      { id: 'road', label: 'Road', hint: 'In transit, TLS' },
      { id: 'store', label: 'Store', hint: 'Server side' },
      { id: 'home', label: 'Home', hint: 'Client side' },
    ]}
  />
)

export const KeyRules = () => (
  <RuleOut
    try="Switch on what the question asks for. Which key is left?"
    needs={[
      { id: 'share', label: 'Share with another account' },
      { id: 'policy', label: 'Decide who may use it', on: true },
      { id: 'free', label: 'No monthly price' },
      { id: 'auto', label: 'Automatic rotation' },
      { id: 'origin', label: 'Bring your own key material' },
      { id: 'alone', label: 'Hardware only for you' },
    ]}
    options={[
      { name: 'AWS owned key', note: 'Free. You never see it. Default in SSE-S3', fails: { share: 'cannot be shared', policy: 'no policy for you', origin: 'made by AWS', alone: 'shared hardware', auto: 'AWS decides, you cannot plan on it' } },
      { name: 'AWS managed key', note: 'Free. Named aws/service. Changes every year', fails: { share: 'its policy cannot be changed', policy: 'its policy cannot be changed', origin: 'made by AWS', alone: 'shared hardware' } },
      { name: 'Customer managed key', note: '$1 a month. You write the key policy', fails: { free: 'costs $1 a month', origin: 'KMS makes the material', alone: 'shared hardware' } },
      { name: 'Imported key', note: '$1 a month. Material comes from you', fails: { free: 'costs $1 a month', auto: 'only on demand or by hand', alone: 'shared hardware' } },
      { name: 'Key in CloudHSM', note: 'Your own vault, paid by the hour', fails: { free: 'you pay for each HSM', auto: 'you rotate it yourself', share: 'no key policy for other accounts' } },
    ]}
  />
)

export const SecretRules = () => (
  <RuleOut
    try="Cross out what cannot do the job."
    needs={[
      { id: 'rotate', label: 'Automatic rotation' },
      { id: 'free', label: 'No storage cost' },
      { id: 'expire', label: 'Value must expire' },
      { id: 'big', label: 'Value of 6 KB' },
      { id: 'region', label: 'Copy in a second Region' },
    ]}
    options={[
      { name: 'Parameter Store, standard', note: 'Free, 4 KB, 10,000 parameters', fails: { rotate: 'you would have to build it', expire: 'policies need the advanced tier', big: 'the limit is 4 KB', region: 'you would have to copy it' } },
      { name: 'Parameter Store, advanced', note: '$0.05 a month each, 8 KB, policies', fails: { rotate: 'you would have to build it', free: 'costs $0.05 a month each', region: 'you would have to copy it' } },
      { name: 'Secrets Manager', note: '$0.40 a month each, rotation, replicas', fails: { free: 'costs $0.40 a month each', expire: 'it replaces values, it does not let them expire' } },
    ]}
  />
)

export const HsmSort = () => (
  <Sorter
    try="Bank with many lockers, or your own vault?"
    items={[
      { name: 'Encrypt EBS, S3 and RDS with little effort', bin: 'kms', why: 'All three work with KMS out of the box.' },
      { name: 'Single-tenant hardware is required', bin: 'hsm', why: 'Single tenant means the machine is yours alone.' },
      { name: 'Access controlled with IAM and key policies', bin: 'kms', why: 'CloudHSM has its own users for keys.' },
      { name: 'Speed up Oracle TDE or TLS', bin: 'hsm', why: 'The hardware takes the heavy work off the servers.' },
      { name: 'AWS must not be able to recover the keys', bin: 'hsm', why: 'If you lose the login, the keys are gone.' },
      { name: 'High availability without any setup', bin: 'kms', why: 'With CloudHSM you add machines in several AZs yourself.' },
    ]}
    bins={[
      { id: 'kms', label: 'KMS', hint: 'Shared hardware, run by AWS' },
      { id: 'hsm', label: 'CloudHSM', hint: 'Hardware only for you' },
    ]}
  />
)

export const WafPlaces = () => (
  <Sorter
    try="Can the letter reader stand here? Put each door in its place."
    items={[
      { name: 'Application Load Balancer', bin: 'yes', why: 'It handles HTTP, layer 7.' },
      { name: 'Network Load Balancer', bin: 'no', why: 'The most common trap. It works on layer 4 and never opens the letter.' },
      { name: 'CloudFront', bin: 'yes', why: 'The web ACL is then global, created in us-east-1.' },
      { name: 'EC2 instance directly', bin: 'no', why: 'Put a load balancer or CloudFront in front.' },
      { name: 'API Gateway', bin: 'yes', why: 'Works with REST APIs.' },
      { name: 'Global Accelerator', bin: 'no', why: 'Attach WAF to the ALB behind it.' },
      { name: 'Cognito user pool', bin: 'yes', why: 'Protects the login pages.' },
      { name: 'AppSync GraphQL API', bin: 'yes', why: 'GraphQL travels over HTTP.' },
    ]}
    bins={[
      { id: 'yes', label: 'WAF works', hint: 'Speaks HTTP' },
      { id: 'no', label: 'WAF does not', hint: 'Needs a layer 7 door' },
    ]}
  />
)

export const DefenceChooser = () => (
  <Chooser
    try="An attack is in the question. Walk to the answer."
    start="kind"
    tree={{
      kind: { ask: 'What kind of attack is it?', options: [{ label: 'A flood of traffic', go: 'layer' }, { label: 'Harmful text inside a request', go: 'waf' }] },
      layer: { ask: 'What is the flood made of?', options: [{ label: 'Network packets: SYN, UDP', go: 'extra' }, { label: 'HTTP requests to the website', go: 'http' }] },
      extra: { ask: 'Does the company want more than basic protection?', options: [{ label: 'No, basic is enough', go: 'std' }, { label: 'Yes: experts, reports, no extra bill', go: 'adv' }] },
      http: { ask: 'What else does the question say?', options: [{ label: 'Lowest cost', go: 'rate' }, { label: 'Frequent, complex attacks and 24/7 support', go: 'adv' }] },
      waf: { answer: 'AWS WAF', why: 'It reads layer 7: SQL injection, cross-site scripting, headers, countries.', clue: 'SQL injection, XSS, block by request content' },
      std: { answer: 'Shield Standard', why: 'Already on for every customer, free, for layers 3 and 4.', clue: 'no extra cost, SYN flood, UDP reflection' },
      adv: { answer: 'Shield Advanced', why: '$3,000 a month per organization, with the response team, cost protection and automatic WAF rules.', clue: 'response team, cost protection, sophisticated attacks' },
      rate: { answer: 'CloudFront with a WAF rate-based rule', why: 'The edge absorbs the traffic. WAF blocks addresses that send too much.', clue: 'HTTP flood, bad bots, same addresses' },
    }}
  />
)

export const WhichProtector = () => (
  <Sorter
    try="The most asked choice of this module. Who takes the job?"
    items={[
      { name: 'Find credit card numbers in S3', bin: 'macie', why: 'Sensitive data plus S3 is always Macie.' },
      { name: 'Scan container images for known holes', bin: 'inspector', why: 'Known holes are CVEs. The mason checks the wall.' },
      { name: 'An access key is used from a strange country', bin: 'guardduty', why: 'Strange behaviour is written in the logs.' },
      { name: 'Block SQL injection', bin: 'waf', why: 'Only the gate guard reads and blocks requests.' },
      { name: 'EC2 instance contacts a mining pool', bin: 'guardduty', why: 'Seen in flow logs and DNS logs.' },
      { name: 'Which servers run an old library?', bin: 'inspector', why: 'Software versions, not behaviour.' },
      { name: 'Limit requests from one address', bin: 'waf', why: 'A rate-based rule.' },
      { name: 'Prove where personal data is stored', bin: 'macie', why: 'Privacy rules point to Macie.' },
    ]}
    bins={[
      { id: 'waf', label: 'WAF', hint: 'Gate guard' },
      { id: 'guardduty', label: 'GuardDuty', hint: 'Watchman' },
      { id: 'inspector', label: 'Inspector', hint: 'Mason' },
      { id: 'macie', label: 'Macie', hint: 'Hound' },
    ]}
  />
)
