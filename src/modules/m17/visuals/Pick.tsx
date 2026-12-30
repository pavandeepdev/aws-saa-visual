import { Chooser, Sorter } from '../../../engine/kit/index.ts'

export const GuardrailSort = () => (
  <Sorter
    try="Barrier or camera? Put each guardrail where it belongs."
    items={[
      { name: 'Nobody may use Regions outside Europe', bin: 'prevent', why: 'The action must fail. That is an SCP.' },
      { name: 'Report resources without tags', bin: 'detect', why: 'It finds and reports. AWS Config does the looking.' },
      { name: 'Nobody may delete the central log bucket', bin: 'prevent', why: 'A deleted log cannot come back, so it has to be stopped before.' },
      { name: 'Show S3 buckets that can be read by everybody', bin: 'detect', why: '"Show" and "find" are camera words.' },
      { name: 'Members may not leave the organization', bin: 'prevent', why: '"May not" is a barrier word.' },
      { name: 'Alert when a root user has no MFA', bin: 'detect', why: 'It watches the setting and warns. It does not block the login.' },
    ]}
    bins={[
      { id: 'prevent', label: 'Barrier', hint: 'Preventive: stops it, uses SCPs' },
      { id: 'detect', label: 'Camera', hint: 'Detective: reports it, uses AWS Config' },
    ]}
  />
)

export const WhichCondition = () => (
  <Sorter
    try="You read these words in a question. Which condition key do you look for?"
    items={[
      { name: 'Only from the head office', bin: 'ip', why: 'It is about where the caller sits.' },
      { name: 'Every account of the company, new ones too', bin: 'org', why: 'One organization ID covers all accounts.' },
      { name: 'Resources must stay in Frankfurt', bin: 'region', why: 'It is about where the call goes to.' },
      { name: 'Terminate servers only after a second factor', bin: 'mfa', why: 'Second factor is MFA.' },
      { name: 'Block callers outside 198.51.100.0/24', bin: 'ip', why: 'That is an address range.' },
      { name: 'No one outside the organization reads the bucket', bin: 'org', why: 'Put it in the bucket policy.' },
      { name: 'Developers may not use US Regions', bin: 'region', why: 'Region of the call, not of the person.' },
    ]}
    bins={[
      { id: 'ip', label: 'SourceIp', hint: 'From where' },
      { id: 'region', label: 'RequestedRegion', hint: 'To where' },
      { id: 'mfa', label: 'MFA present', hint: 'How sure' },
      { id: 'org', label: 'PrincipalOrgID', hint: 'Whose family' },
    ]}
  />
)

export const EventTargets = () => (
  <Sorter
    try="EventBridge wants to use a target. Is there a guest list on the door, or does it need a uniform?"
    items={[
      { name: 'Lambda function', does: 'runs your code', bin: 'list', why: 'The function has a resource policy.' },
      { name: 'SQS queue', does: 'holds messages', bin: 'list', why: 'The queue has an access policy.' },
      { name: 'ECS task', does: 'runs a container', bin: 'role', why: 'A task has no guest list, so the rule wears a role.' },
      { name: 'SNS topic', does: 'sends messages to many', bin: 'list', why: 'The topic has an access policy.' },
      { name: 'Step Functions', does: 'runs a list of steps', bin: 'role', why: 'No resource policy, so a role is needed.' },
      { name: 'Systems Manager Run Command', does: 'runs commands on servers', bin: 'role', why: 'No resource policy, so a role is needed.' },
    ]}
    bins={[
      { id: 'list', label: 'Guest list', hint: 'Resource-based policy on the target' },
      { id: 'role', label: 'Uniform', hint: 'IAM role for the rule' },
    ]}
  />
)

export const DirectoryChooser = () => (
  <Chooser
    try="Find the right directory in two or three questions."
    start="office"
    tree={{
      office: { ask: 'Does the company already have Active Directory on-premises?', options: [{ label: 'Yes, and it must be connected', go: 'where' }, { label: 'No, or it must stay separate', go: 'size' }] },
      where: { ask: 'Where may the users be stored?', options: [{ label: 'On-premises only', go: 'connector' }, { label: 'In AWS as well', go: 'managed' }] },
      size: { ask: 'What do the applications need?', options: [{ label: 'Real Microsoft AD features, or many users', go: 'managed' }, { label: 'Only basic AD, small and cheap', go: 'simple' }] },
      connector: { answer: 'AD Connector', why: 'A proxy. Each login is sent to the directory on-premises.', clue: 'proxy, redirect, users managed on-premises' },
      managed: { answer: 'AWS Managed Microsoft AD', why: 'A real Microsoft AD in AWS. A trust links it to the one on-premises.', clue: 'trust, both directories, MFA, SQL Server' },
      simple: { answer: 'Simple AD', why: 'A small directory that stands alone. Closed to new customers since July 2026, but the exam may still name it.', clue: 'low cost, standalone, not joined with on-premises' },
    }}
  />
)
