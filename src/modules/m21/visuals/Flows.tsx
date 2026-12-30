import { Flow } from '../../../engine/kit/index.ts'

export const DoorToServer = () => (
  <Flow
    try="You need a command line on a private server."
    choose="Way in"
    modes={[
      {
        label: 'SSH and a bastion',
        nodes: [
          { id: 'admin', at: [0, 0.3], label: 'You', icon: 'user' },
          { id: 'thief', at: [0, 1.6], label: 'Stranger', icon: 'thief' },
          { id: 'bast', at: [1.5, 0.3], label: 'Bastion', icon: 'server' },
          { id: 'srv', at: [2.8, 0.3], label: 'Private\nserver', icon: 'server' },
          { id: 'work', at: [2.15, 1.6], label: 'Your work', icon: 'gear' },
        ],
        groups: [{ label: 'Your VPC', box: [1.25, 0, 2.7, 2.7] }],
        edges: [['admin>bast', 'port 22'], ['bast>srv'], ['thief>bast', 'tries too'], ['work>bast']],
        steps: [
          { text: 'You keep a key file and log in to the bastion, a server in the middle.', on: ['admin', 'admin>bast', 'bast'] },
          { text: 'From there you go on to the private server.', on: ['admin', 'admin>bast', 'bast', 'bast>srv', 'srv'] },
          { text: 'But port 22 of the bastion is open to the internet, and strangers knock as well.', on: ['bast', 'thief', 'thief>bast'], tone: 'bad' },
          { text: 'And you must patch the bastion, protect the keys and collect the logs yourself.', on: ['work', 'work>bast', 'bast'], tone: 'bad' },
        ],
      },
      {
        label: 'Session Manager',
        nodes: [
          { id: 'admin', at: [0, 0.3], label: 'You', icon: 'user' },
          { id: 'iam', at: [0, 1.6], label: 'IAM', icon: 'badge' },
          { id: 'ssm', at: [1.45, 0.3], label: 'Session\nManager', icon: 'gear' },
          { id: 'log', at: [1.45, 1.9], label: 'S3 or logs', icon: 'file' },
          { id: 'srv', at: [2.8, 0.3], label: 'Server\nwith agent', icon: 'server' },
        ],
        groups: [{ label: 'Your VPC', box: [2.5, 0, 1.45, 1.6] }],
        edges: [['srv>ssm', 'calls out'], ['admin>ssm'], ['iam>ssm'], ['ssm>log', 'record']],
        steps: [
          { text: 'The agent on the server calls Session Manager. The call goes out, so no door is open.', on: ['srv', 'srv>ssm', 'ssm'] },
          { text: 'You ask for a session. IAM decides whether you may have one.', on: ['admin', 'admin>ssm', 'iam', 'iam>ssm', 'ssm'] },
          { text: 'You type, and the server answers. No SSH, no key, no bastion.', on: ['admin', 'admin>ssm', 'ssm', 'srv>ssm', 'srv'], tone: 'ok' },
          { text: 'Everything can be recorded in S3 or CloudWatch Logs.', on: ['ssm', 'ssm>log', 'log'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const NightJobs = () => (
  <Flow
    try="200 films must be converted tonight. Each one takes four hours."
    choose="Design"
    modes={[
      {
        label: 'Lambda',
        nodes: [
          { id: 'in', at: [0.2, 0.4], label: 'Films', icon: 'bucket' },
          { id: 'fn', at: [1.5, 0.4], label: 'Lambda', icon: 'function' },
          { id: 'timer', at: [1.5, 1.7], label: 'Timer', icon: 'clock' },
          { id: 'out', at: [2.8, 0.4], label: 'Result', icon: 'bucket' },
        ],
        edges: [['in>fn', 'event'], ['fn>out'], ['timer>fn', 'stop']],
        steps: [
          { text: 'Each new film starts a Lambda function.', on: ['in', 'in>fn', 'fn'] },
          { text: 'After 15 minutes the timer stops the function. Not one film is finished.', on: ['timer', 'timer>fn'], off: ['fn>out', 'out'], tone: 'bad' },
        ],
      },
      {
        label: 'AWS Batch',
        nodes: [
          { id: 'in', at: [0, 0.4], label: 'Films', icon: 'bucket' },
          { id: 'queue', at: [1, 0.4], label: 'Job queue', icon: 'queue' },
          { id: 'batch', at: [2, 0.4], label: 'AWS Batch', icon: 'gear' },
          { id: 'spot', at: [3, 0.4], label: 'Spot\nservers', icon: 'server' },
          { id: 'img', at: [2, 1.8], label: 'Docker\nimage', icon: 'container' },
          { id: 'out', at: [3, 1.8], label: 'Result', icon: 'bucket' },
        ],
        edges: [['in>queue'], ['queue>batch'], ['batch>spot'], ['img>batch'], ['spot>out']],
        steps: [
          { text: '200 jobs wait in the queue. The program is packed in a Docker image.', on: ['in', 'in>queue', 'queue'] },
          { text: 'Batch counts the jobs and starts as many machines as needed. Here it takes Spot, which is cheap.', on: ['queue', 'queue>batch', 'batch', 'img', 'img>batch', 'batch>spot', 'spot'] },
          { text: 'One Spot Instance is taken away. You allowed a second try, so Batch starts the job again on another machine.', on: ['batch', 'batch>spot', 'spot'], tone: 'ok' },
          { text: 'All films are done, the queue is empty, and Batch removes the machines. The bill stops.', on: ['spot>out', 'out'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const PipeFlow = () => (
  <Flow
    try="Every night, the customers from Salesforce must arrive in AWS."
    choose="Way"
    modes={[
      {
        label: 'Your own code',
        nodes: [
          { id: 'sf', at: [0.1, 0.4], label: 'Salesforce', icon: 'cloud' },
          { id: 'fn', at: [1.5, 0.4], label: 'Your code', icon: 'function' },
          { id: 'dev', at: [1.5, 1.7], label: 'Developer', icon: 'user' },
          { id: 's3', at: [2.9, 0.4], label: 'S3', icon: 'bucket' },
        ],
        edges: [['sf>fn', 'API'], ['fn>s3'], ['dev>fn', 'repairs']],
        steps: [
          { text: 'A developer writes a function that asks the Salesforce API and saves the answer.', on: ['sf', 'sf>fn', 'fn', 'fn>s3', 's3', 'dev'] },
          { text: 'Salesforce changes its API. The code breaks, and somebody must repair it.', on: ['dev', 'dev>fn'], off: ['sf>fn'], tone: 'bad' },
        ],
      },
      {
        label: 'Amazon AppFlow',
        nodes: [
          { id: 'sf', at: [0.1, 0.4], label: 'Salesforce', icon: 'cloud' },
          { id: 'flow', at: [1.5, 0.4], label: 'AppFlow', icon: 'stream' },
          { id: 'when', at: [1.5, 1.8], label: 'Every night', icon: 'clock' },
          { id: 's3', at: [2.9, 0.4], label: 'S3', icon: 'bucket' },
          { id: 'red', at: [2.9, 1.8], label: 'Redshift', icon: 'database' },
        ],
        edges: [['sf>flow'], ['when>flow'], ['flow>s3'], ['flow>red']],
        steps: [
          { text: 'You choose a source and a target in the console. No code.', on: ['sf', 'sf>flow', 'flow', 'flow>s3', 's3'] },
          { text: 'You choose when it runs: on a schedule, after an event, or when you press start.', on: ['when', 'when>flow', 'flow'] },
          { text: 'On the way, AppFlow leaves out fields such as phone numbers and drops empty rows.', on: ['sf', 'sf>flow', 'flow'] },
          { text: 'Clean data arrives in S3 or Redshift. If the API changes, AWS repairs the connection.', on: ['flow', 'flow>s3', 's3', 'flow>red', 'red'], tone: 'ok' },
        ],
      },
    ]}
  />
)
