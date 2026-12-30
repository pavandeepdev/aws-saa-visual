import { Flow } from '../../../engine/kit/index.ts'

export const ManyAccounts = () => (
  <Flow
    try="A thief steals the password of a developer. How far can they go?"
    choose="The company has"
    modes={[
      {
        label: 'One account',
        nodes: [
          { id: 'thief', at: [0, 1], label: 'Thief', icon: 'thief' },
          { id: 'test', at: [2, 0], label: 'Test server', icon: 'server' },
          { id: 'live', at: [2, 1], label: 'Live database', icon: 'database' },
          { id: 'logs', at: [2, 2], label: 'Logs', icon: 'file' },
        ],
        groups: [{ label: 'One AWS account', box: [1.55, 0, 1.9, 3] }],
        edges: [['thief>test'], ['thief>live'], ['thief>logs']],
        steps: [
          { text: 'Tests, live data and logs all sit in one account.', on: ['test', 'live', 'logs'] },
          { text: 'The thief signs in as the developer and reaches the test server.', on: ['thief', 'thief>test', 'test'] },
          { text: 'One policy was too wide. The thief deletes the live database and the logs that would show it.', on: ['thief', 'thief>live', 'thief>logs'], off: ['live', 'logs'], tone: 'bad' },
        ],
      },
      {
        label: 'Many accounts',
        nodes: [
          { id: 'thief', at: [0, 1], label: 'Thief', icon: 'thief' },
          { id: 'test', at: [2, 0], label: 'Test server', icon: 'server' },
          { id: 'live', at: [2, 1.15], label: 'Live database', icon: 'database' },
          { id: 'logs', at: [2, 2.3], label: 'Logs', icon: 'file' },
        ],
        groups: [{ label: 'Dev account', box: [1.55, 0, 1.9, 1.05] }, { label: 'Prod account', box: [1.55, 1.15, 1.9, 1.05] }, { label: 'Log account', box: [1.55, 2.3, 1.9, 1.05] }],
        edges: [['thief>test'], ['thief>live'], ['thief>logs']],
        steps: [
          { text: 'Each job has its own account. CloudTrail in every account sends its logs to the log account.', on: ['test', 'live', 'logs'] },
          { text: 'The thief reaches the test server in the dev account.', on: ['thief', 'thief>test', 'test'] },
          { text: 'The other accounts are separate boxes. The live data and the logs are safe.', on: ['thief', 'test', 'live', 'logs'], off: ['thief>live', 'thief>logs'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const GuardrailFlow = () => (
  <Flow
    try="A developer does something against the rules. Compare the barrier with the camera."
    choose="Guardrail"
    modes={[
      {
        label: 'Preventive',
        nodes: [
          { id: 'dev', at: [0, 0.4], label: 'Developer', icon: 'user' },
          { id: 'scp', at: [1.5, 0.4], label: 'SCP', icon: 'gate' },
          { id: 'res', at: [3, 0.4], label: 'Server in\nSydney', icon: 'server' },
        ],
        edges: [['dev>scp'], ['scp>res']],
        steps: [
          { text: 'The rule: only European Regions. Control Tower has turned it into an SCP on the OU.', on: ['scp'] },
          { text: 'The developer tries to start a server in Sydney.', on: ['dev', 'dev>scp', 'scp'] },
          { text: 'The barrier is down. The call fails and the server never exists.', on: ['scp'], off: ['scp>res', 'res'], tone: 'ok' },
        ],
      },
      {
        label: 'Detective',
        nodes: [
          { id: 'dev', at: [0, 0], label: 'Developer', icon: 'user' },
          { id: 'res', at: [1.5, 0], label: 'Server\nwithout tag', icon: 'server' },
          { id: 'config', at: [3, 0], label: 'AWS Config', icon: 'camera' },
          { id: 'sns', at: [3, 1.35], label: 'SNS topic', icon: 'topic' },
          { id: 'admin', at: [1.5, 2.1], label: 'Admin', icon: 'user' },
          { id: 'fn', at: [1.5, 1.2], label: 'Lambda', icon: 'function' },
        ],
        edges: [['dev>res'], ['config>res', 'checks'], ['config>sns', 'alert'], ['sns>admin'], ['sns>fn'], ['fn>res']],
        steps: [
          { text: 'The developer starts a server and forgets the tags. Nothing stops it.', on: ['dev', 'dev>res', 'res'] },
          { text: 'AWS Config looks at the settings and marks the server NON_COMPLIANT.', on: ['config', 'config>res', 'res'] },
          { text: 'An alert goes to an SNS topic, which tells the administrator.', on: ['config>sns', 'sns', 'sns>admin', 'admin'] },
          { text: 'The same alert starts a Lambda function that adds the missing tags. Found, reported and repaired.', on: ['sns>fn', 'fn', 'fn>res', 'res'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const UniformOrList = () => (
  <Flow
    try="A job in account A copies a table to a bucket in account B."
    choose="The job uses"
    modes={[
      {
        label: 'A role in B',
        nodes: [
          { id: 'table', at: [0.2, 0], label: 'DynamoDB\ntable', icon: 'database' },
          { id: 'job', at: [0.2, 1.3], label: 'Job', icon: 'gear' },
          { id: 'role', at: [2.6, 0], label: 'Role in B', icon: 'badge' },
          { id: 'bucket', at: [2.6, 1.3], label: 'S3 bucket', icon: 'bucket' },
        ],
        groups: [{ label: 'Account A', box: [0, -0.2, 1.5, 2.6] }, { label: 'Account B', box: [2, -0.2, 2, 2.6] }],
        edges: [['job>table', 'read'], ['job>role', 'assume'], ['role>bucket', 'write']],
        steps: [
          { text: 'The job reads the first rows with its own permissions.', on: ['job', 'job>table', 'table'] },
          { text: 'To write, it puts on the uniform: a role in account B.', on: ['job', 'job>role', 'role'] },
          { text: 'Now it can write to the bucket.', on: ['role', 'role>bucket', 'bucket'] },
          { text: 'But in this uniform it cannot read the table any more. It must change clothes for each batch.', on: ['role'], off: ['job>table'], tone: 'bad' },
        ],
      },
      {
        label: 'A bucket policy',
        nodes: [
          { id: 'table', at: [0.2, 0], label: 'DynamoDB\ntable', icon: 'database' },
          { id: 'job', at: [0.2, 1.3], label: 'Job', icon: 'gear' },
          { id: 'list', at: [2.6, 0], label: 'Bucket\npolicy', icon: 'file' },
          { id: 'bucket', at: [2.6, 1.3], label: 'S3 bucket', icon: 'bucket' },
        ],
        groups: [{ label: 'Account A', box: [0, -0.2, 1.5, 2.6] }, { label: 'Account B', box: [2, -0.2, 2, 2.6] }],
        edges: [['job>table', 'read'], ['list>bucket', 'guards'], ['job>bucket', 'write']],
        steps: [
          { text: 'Account B writes the job on the guest list: the bucket policy.', on: ['list', 'list>bucket', 'bucket'] },
          { text: 'The job stays itself and reads the table.', on: ['job', 'job>table', 'table'] },
          { text: 'In the same moment it writes to the bucket. An IAM policy in A must allow this as well.', on: ['job', 'job>table', 'table', 'job>bucket', 'bucket'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const AccessLogin = () => (
  <Flow
    try="Follow one employee from the login page to a production account."
    modes={[
      {
        label: 'Login',
        nodes: [
          { id: 'user', at: [0, 0.65], label: 'Employee', icon: 'user' },
          { id: 'idc', at: [1.5, 0.65], label: 'Identity\nCenter', icon: 'badge' },
          { id: 'ad', at: [1.5, 2], label: 'Active\nDirectory', icon: 'users' },
          { id: 'acct', at: [3, 0], label: 'AWS account', icon: 'building' },
          { id: 'app', at: [3, 1.35], label: 'Salesforce', icon: 'cloud' },
        ],
        edges: [['user>idc', 'login'], ['idc>ad', 'who is it?'], ['idc>acct', 'role'], ['idc>app', 'SAML 2.0']],
        steps: [
          { text: 'The employee opens one web page and signs in once, with MFA.', on: ['user', 'user>idc', 'idc'] },
          { text: 'Identity Center asks the company directory who this is. No password is copied.', on: ['idc', 'idc>ad', 'ad'] },
          { text: 'The page shows the accounts and apps this person may open.', on: ['idc', 'acct', 'app'] },
          { text: 'They choose an account. The permission set becomes a role there, with temporary credentials.', on: ['idc', 'idc>acct', 'acct'], tone: 'ok' },
          { text: 'Salesforce opens with the same login. No second password.', on: ['idc', 'idc>app', 'app'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const DirectoryPaths = () => (
  <Flow
    try="A user logs in to a Windows server in AWS. Who checks the password?"
    choose="Directory"
    modes={[
      {
        label: 'Managed AD',
        nodes: [
          { id: 'user', at: [0, 1.2], label: 'User', icon: 'user' },
          { id: 'aws', at: [1.5, 1.2], label: 'Managed AD', icon: 'users' },
          { id: 'office', at: [3, 1.2], label: 'Office AD', icon: 'users' },
        ],
        groups: [{ label: 'AWS', box: [1.35, 0.85, 1.3, 1.4] }, { label: 'On-premises', box: [2.8, 0.85, 1.2, 1.4] }],
        edges: [['user>aws', 'login'], ['aws>office', 'trust']],
        steps: [
          { text: 'A user who was created in AWS is checked right there.', on: ['user', 'user>aws', 'aws'] },
          { text: 'A user from the office works too. The two directories trust each other.', on: ['user', 'user>aws', 'aws', 'aws>office', 'office'], tone: 'ok' },
          { text: 'The line to the office breaks. Users who live in AWS can still log in.', on: ['user', 'user>aws', 'aws'], off: ['aws>office'], tone: 'ok' },
        ],
      },
      {
        label: 'AD Connector',
        nodes: [
          { id: 'user', at: [0, 1.2], label: 'User', icon: 'user' },
          { id: 'aws', at: [1.5, 1.2], label: 'Connector', icon: 'phone' },
          { id: 'office', at: [3, 1.2], label: 'Office AD', icon: 'users' },
        ],
        groups: [{ label: 'AWS', box: [1.35, 0.85, 1.3, 1.4] }, { label: 'On-premises', box: [2.8, 0.85, 1.2, 1.4] }],
        edges: [['user>aws', 'login'], ['aws>office', 'proxy']],
        steps: [
          { text: 'The connector holds no users. It works like a telephone.', on: ['user', 'user>aws', 'aws'] },
          { text: 'It asks the directory in the office and passes the answer back.', on: ['aws', 'aws>office', 'office'], tone: 'ok' },
          { text: 'The line to the office breaks. Now nobody can log in.', on: ['user', 'user>aws', 'aws'], off: ['aws>office'], tone: 'bad' },
        ],
      },
      {
        label: 'Simple AD',
        nodes: [
          { id: 'user', at: [0, 1.2], label: 'User', icon: 'user' },
          { id: 'aws', at: [1.5, 1.2], label: 'Simple AD', icon: 'file' },
          { id: 'office', at: [3, 1.2], label: 'Office AD', icon: 'users' },
        ],
        groups: [{ label: 'AWS', box: [1.35, 0.85, 1.3, 1.4] }, { label: 'On-premises', box: [2.8, 0.85, 1.2, 1.4] }],
        edges: [['user>aws', 'login'], ['aws>office', 'no link']],
        steps: [
          { text: 'A small directory in AWS checks its own users.', on: ['user', 'user>aws', 'aws'], tone: 'ok' },
          { text: 'It can never be joined with the office. People from there need a second login.', on: ['aws'], off: ['aws>office'], tone: 'bad' },
        ],
      },
    ]}
  />
)
