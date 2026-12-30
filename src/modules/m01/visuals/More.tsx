import { Chooser, Flow, Sorter } from '../../../engine/kit/index.ts'

export const EdgeTrip = () => (
  <Flow
    try="A visitor in Tokyo opens a website that runs in Paris."
    choose="Images come from"
    modes={[
      {
        label: 'Paris only',
        nodes: [
          { id: 'user', at: [0, 0.5], label: 'Visitor\nTokyo', icon: 'user' },
          { id: 'region', at: [3, 0.5], label: 'Region\nParis', icon: 'building' },
        ],
        edges: [['user>region', 'long trip']],
        steps: [
          { text: 'The visitor asks for a picture. The request travels to Paris and back.', on: ['user', 'user>region'] },
          { text: 'The next visitor in Tokyo makes the same long trip. Every image is slow for everybody there.', on: ['user>region', 'region'], tone: 'bad' },
        ],
      },
      {
        label: 'An edge location',
        nodes: [
          { id: 'user', at: [0, 0.5], label: 'Visitor\nTokyo', icon: 'user' },
          { id: 'edge', at: [1.2, 0.5], label: 'Edge\nTokyo', icon: 'shop' },
          { id: 'region', at: [3, 0.5], label: 'Region\nParis', icon: 'building' },
        ],
        edges: [['user>edge', 'short'], ['edge>region', 'first time only']],
        steps: [
          { text: 'The visitor asks the corner shop nearby, the edge location.', on: ['user', 'user>edge'] },
          { text: 'The first time, the shop has no copy. It fetches one from Paris and keeps it.', on: ['edge', 'edge>region', 'region'] },
          { text: 'The next visitor gets the copy at once. The website still runs in Paris only.', on: ['user', 'user>edge', 'edge'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhoNeedsAccess = () => (
  <Chooser
    try="Who needs access? Answer as if you read it in a question."
    start="who"
    tree={{
      who: { ask: 'Who or what needs access?', options: [{ label: 'A person', go: 'person' }, { label: 'An AWS service, such as a server', go: 'role' }, { label: 'Another AWS account', go: 'cross' }] },
      person: { ask: 'How many people need the same access?', options: [{ label: 'One', go: 'user' }, { label: 'A team', go: 'group' }, { label: 'A whole company that already has logins', go: 'sso' }] },
      user: { answer: 'IAM user', why: 'One person, one user. Give it permissions through a group where you can.', clue: 'a new employee, individual access' },
      group: { answer: 'IAM group', why: 'Attach the policy once. Everyone who joins gets it.', clue: 'many developers, same permissions, least effort' },
      sso: { answer: 'IAM Identity Center', why: 'People keep the login they have and receive temporary access. You meet it again in module 17.', clue: 'existing corporate directory, single sign-on' },
      role: { answer: 'IAM role', why: 'The service wears a temporary badge. No key is stored anywhere.', clue: 'EC2 or Lambda must access, no long-term credentials' },
      cross: { answer: 'IAM role that the other account can assume', why: 'You trust their account in the role. You never hand out keys.', clue: 'cross-account access, third-party vendor' },
    }}
  />
)

export const MasterKey = () => (
  <Sorter
    try="Which tasks need the owner's master key, the root user? A normal administrator can do the rest."
    items={[
      { name: 'Create a login for a new colleague', bin: 'admin', why: 'Daily work. An administrator can do this.' },
      { name: 'Close the account', bin: 'root', why: 'Only the owner can close a single account.' },
      { name: 'Attach a policy to a group', bin: 'admin', why: 'Any user who has the permission can do this.' },
      { name: 'Change the email address of the account', bin: 'root', why: 'It belongs to the root login itself.' },
      { name: 'Start a server', bin: 'admin', why: 'Never use the master key for this.' },
      { name: 'Turn on MFA Delete for an S3 bucket', bin: 'root', why: 'Learn this one well. It makes deleting files harder, and only root can switch it on. More in module 9.' },
    ]}
    bins={[
      { id: 'root', label: 'Root user', hint: 'The master key in the safe' },
      { id: 'admin', label: 'Administrator', hint: 'A normal login with wide permissions' },
    ]}
  />
)

export const VisitorBadge = () => (
  <Flow
    try="An auditor from another company must read one bucket for two weeks."
    choose="You give them"
    modes={[
      {
        label: 'An access key',
        nodes: [
          { id: 'auditor', at: [0, 0.5], label: 'Auditor\ntheir account', icon: 'user' },
          { id: 'key', at: [1.5, 0.5], label: 'Access key', icon: 'key' },
          { id: 'bucket', at: [3, 0.5], label: 'Bucket\nyour account', icon: 'bucket' },
        ],
        edges: [['auditor>key'], ['key>bucket']],
        steps: [
          { text: 'You create an IAM user and send its access key to the auditor.', on: ['auditor', 'auditor>key', 'key'] },
          { text: 'The key works from any computer in the world, for whoever holds it.', on: ['key', 'key>bucket', 'bucket'] },
          { text: 'The audit ends. The key does not expire, and nobody remembers to delete it.', on: ['key', 'key>bucket', 'bucket'], tone: 'bad' },
        ],
      },
      {
        label: 'A role',
        nodes: [
          { id: 'auditor', at: [0, 0.5], label: 'Auditor\ntheir account', icon: 'user' },
          { id: 'role', at: [1.5, 0.5], label: 'Role\nyour account', icon: 'badge' },
          { id: 'bucket', at: [3, 0.5], label: 'Bucket\nyour account', icon: 'bucket' },
        ],
        edges: [['auditor>role', 'asks'], ['role>bucket', 'opens']],
        steps: [
          { text: 'You create a role. It says two things: the auditor\'s account may wear the badge, and the badge opens this one bucket.', on: ['role'] },
          { text: 'The auditor asks for the badge and gets one that stops working after a short time, one hour by default.', on: ['auditor', 'auditor>role', 'role'] },
          { text: 'With the badge they read the bucket and nothing else.', on: ['role', 'role>bucket', 'bucket'], tone: 'ok' },
          { text: 'The audit ends. You delete the role. No key is left anywhere.', on: ['bucket'], off: ['auditor>role', 'role'], tone: 'ok' },
        ],
      },
    ]}
  />
)
