import { Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const PushPull = () => (
  <Flow
    try="From a developer's laptop to a running container."
    choose="The execution role"
    modes={[
      {
        label: 'May read ECR',
        nodes: [
          { id: 'dev', at: [0, 0.4], label: 'Developer', icon: 'user' },
          { id: 'ecr', at: [1.5, 0.4], label: 'ECR', icon: 'bucket' },
          { id: 'task', at: [3, 0.4], label: 'Fargate\ntask', icon: 'container' },
        ],
        edges: [['dev>ecr', 'push'], ['ecr>task', 'pull']],
        steps: [
          { text: 'The developer builds an image and pushes it to a private repository in ECR.', on: ['dev', 'dev>ecr', 'ecr'] },
          { text: 'ECR scans the image and lists known security holes.', on: ['ecr'] },
          { text: 'A task has to start. The execution role is allowed to pull, so the image arrives and the container runs.', on: ['ecr', 'ecr>task', 'task'], tone: 'ok' },
        ],
      },
      {
        label: 'Has no permission',
        nodes: [
          { id: 'dev', at: [0, 0.4], label: 'Developer', icon: 'user' },
          { id: 'ecr', at: [1.5, 0.4], label: 'ECR', icon: 'bucket' },
          { id: 'task', at: [3, 0.4], label: 'Fargate\ntask', icon: 'container' },
        ],
        edges: [['dev>ecr', 'push'], ['ecr>task', 'pull']],
        steps: [
          { text: 'The image is in ECR, as before.', on: ['dev', 'dev>ecr', 'ecr'] },
          { text: 'ECR answers "access denied". The container never starts. Fix the IAM policy of the execution role, not the image.', on: ['ecr'], off: ['ecr>task', 'task'], tone: 'bad' },
        ],
      },
    ]}
  />
)

export const HarbourWords = () => (
  <Sorter
    try="Four words of the harbour master. Match each sentence."
    items={[
      { name: 'Image, CPU, memory, ports, role', bin: 'def', why: 'It is written once and used for every copy.' },
      { name: 'Keep five copies running', bin: 'svc', why: 'A service compares the wanted and the running number.' },
      { name: 'One running copy', bin: 'task', why: 'A task holds one or more containers that start and stop together.' },
      { name: 'Tell the ALB about new copies', bin: 'svc', why: 'The service registers and removes targets.' },
      { name: 'A job that runs once and ends', bin: 'task', why: 'Start a task without a service. It is not replaced.' },
      { name: 'The place where all of it runs', bin: 'clu', why: 'The cluster groups the services, tasks and capacity.' },
    ]}
    bins={[{ id: 'def', label: 'Task definition', hint: 'The order form' }, { id: 'task', label: 'Task', hint: 'The box' }, { id: 'svc', label: 'Service', hint: 'The promise' }, { id: 'clu', label: 'Cluster', hint: 'The harbour' }]}
  />
)

export const WhereToRun = () => (
  <Chooser
    try="A container has to run somewhere. Answer as the question describes it."
    start="a"
    tree={{
      a: { ask: 'Does the company already use Kubernetes?', options: [{ label: 'Yes', go: 'k' }, { label: 'No, or it is not mentioned', go: 'b' }] },
      b: { ask: 'Is a GPU or access to the host needed?', options: [{ label: 'Yes', go: 'ec2' }, { label: 'No', go: 'c' }] },
      c: { ask: 'What does the load look like?', options: [{ label: 'It comes and goes, or nobody wants to run servers', go: 'far' }, { label: 'Full and steady all year, lowest price matters most', go: 'ri' }, { label: 'Very short pieces of code, started by events', go: 'lam' }] },
      k: { ask: 'Who should look after the nodes?', options: [{ label: 'Nobody', go: 'ekf' }, { label: 'AWS, but we want EC2', go: 'mng' }, { label: 'We do it ourselves', go: 'self' }] },
      ec2: { answer: 'ECS with the EC2 launch type', why: 'You choose the instance type and control the host.', clue: 'GPU, custom AMI, agent on the host' },
      far: { answer: 'ECS on Fargate', why: 'No servers. You pay per task.', clue: 'least operational overhead, serverless containers' },
      ri: { answer: 'ECS on EC2 with Reserved Instances or Savings Plans', why: 'Full ships all year are cheaper to own. It costs you maintenance.', clue: 'steady state, already bought Reserved Instances' },
      lam: { answer: 'AWS Lambda', why: 'A container is more than you need. Lambda is in the next module.', clue: 'runs a few seconds, event-driven' },
      ekf: { answer: 'EKS on Fargate', why: 'Kubernetes without nodes.', clue: 'Kubernetes, no infrastructure management' },
      mng: { answer: 'EKS with managed node groups', why: 'AWS creates and updates the EC2 nodes in an Auto Scaling group.', clue: 'Kubernetes on EC2, Spot, less work' },
      self: { answer: 'EKS with self-managed nodes', why: 'You create the nodes and register them. Most freedom, most work.', clue: 'special configuration of nodes' },
    }}
  />
)

export const RoleSort = () => (
  <Sorter
    try="Which key card is needed, or missing?"
    items={[
      { name: 'The code reads files from S3', bin: 'task', why: 'The application does it while it runs. That is the task role.' },
      { name: 'Pull the image from ECR', bin: 'exec', why: 'This happens before the code exists on the machine. The execution role does it.' },
      { name: 'Register the server with the cluster', bin: 'inst', why: 'The ECS agent does it with the instance profile. It exists only with EC2.' },
      { name: 'Write items to DynamoDB', bin: 'task', why: 'Application work means task role.' },
      { name: 'Send container logs to CloudWatch', bin: 'exec', why: 'The log driver is started with the task and uses the execution role.' },
      { name: 'Insert a database password at start', bin: 'exec', why: 'ECS fetches the secret from Secrets Manager before the code starts.' },
      { name: 'The app gets "access denied" from SQS', bin: 'task', why: 'The app is running, so the start went well. Its own role lacks the right.' },
    ]}
    bins={[{ id: 'task', label: 'Task role', hint: 'Your code' }, { id: 'exec', label: 'Execution role', hint: 'The crane that starts it' }, { id: 'inst', label: 'Instance profile', hint: 'The ship, EC2 only' }]}
  />
)

export const RoleFlow = () => (
  <Flow
    try="Follow one task from start to work. Watch which card is used when."
    choose="Launch type"
    modes={[
      {
        label: 'EC2',
        groups: [{ label: 'EC2 instance', box: [1.05, 0, 1.2, 2.7] }],
        nodes: [
          { id: 'agent', at: [1.15, 0.5], label: 'ECS agent', icon: 'gear' },
          { id: 'code', at: [1.15, 1.7], label: 'Your code', icon: 'container' },
          { id: 'ecs', at: [0, 0.5], label: 'ECS', icon: 'org' },
          { id: 'ecr', at: [3, 0.5], label: 'ECR, logs', icon: 'bucket' },
          { id: 's3', at: [3, 1.7], label: 'S3', icon: 'folder' },
        ],
        edges: [['agent>ecs'], ['agent>ecr', 'pull'], ['code>s3', 'read']],
        steps: [
          { text: 'The agent registers the server with ECS. Card: instance profile.', on: ['agent', 'agent>ecs', 'ecs'] },
          { text: 'ECS wants a task here. The image is pulled and logging starts. Card: execution role.', on: ['agent', 'agent>ecr', 'ecr'] },
          { text: 'The program runs and reads S3. Card: task role. Another task on this server cannot use it.', on: ['code', 'code>s3', 's3'], tone: 'ok' },
        ],
      },
      {
        label: 'Fargate',
        nodes: [
          { id: 'far', at: [0.5, 0.2], label: 'Fargate', icon: 'cloud' },
          { id: 'code', at: [0.5, 1.5], label: 'Your code', icon: 'container' },
          { id: 'ecr', at: [3, 0.2], label: 'ECR, logs', icon: 'bucket' },
          { id: 's3', at: [3, 1.5], label: 'S3', icon: 'folder' },
        ],
        edges: [['far>ecr', 'pull'], ['far>code', 'start'], ['code>s3', 'read']],
        steps: [
          { text: 'There is no server of yours, so there is no instance profile.', on: ['far'] },
          { text: 'Fargate pulls the image and starts the container. Card: execution role.', on: ['far', 'far>ecr', 'ecr', 'far>code'] },
          { text: 'The program reads S3. Card: task role, exactly as with EC2.', on: ['code', 'code>s3', 's3'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const ScaleWhat = () => (
  <Chooser
    try="Something must grow. Tasks or instances, and by which rule?"
    start="a"
    tree={{
      a: { ask: 'What does the question describe?', options: [{ label: 'Tasks run, but they are too busy', go: 'b' }, { label: 'Tasks are pending, no room', go: 'c' }] },
      b: { ask: 'When does the load rise?', options: [{ label: 'With the number of web requests', go: 'req' }, { label: 'With calculation work', go: 'cpu' }, { label: 'Every weekday at nine', go: 'time' }, { label: 'When a queue gets long', go: 'queue' }] },
      c: { ask: 'Which launch type?', options: [{ label: 'EC2', go: 'cap' }, { label: 'Fargate', go: 'quota' }] },
      req: { answer: 'Target tracking on ALB requests per target', why: 'Each task keeps about the same number of requests.', clue: 'behind an ALB, request count' },
      cpu: { answer: 'Target tracking on average CPU', why: 'Service Auto Scaling keeps the CPU near your value. Memory works the same way.', clue: 'maintain 50 percent CPU' },
      time: { answer: 'Scheduled scaling', why: 'Known times need no measurement. Tasks are ready before the rush.', clue: 'predictable, every morning' },
      queue: { answer: 'Scale on queue length', why: 'A CloudWatch metric of the queue drives Service Auto Scaling.', clue: 'SQS, backlog, low CPU' },
      cap: { answer: 'Capacity provider', why: 'It makes the Auto Scaling group add instances when tasks lack CPU or memory.', clue: 'insufficient memory, PENDING' },
      quota: { answer: 'No instances to add', why: 'Fargate finds the place. If tasks still wait, check your account\'s Fargate limit and free addresses in the subnet.', clue: 'serverless' },
    }}
  />
)

export const Dispatch = () => (
  <Flow
    try="A task crashes and a new one starts at another address. Who tells the users?"
    choose="Users call"
    modes={[
      {
        label: 'The task directly',
        nodes: [
          { id: 'u', at: [0, 0.6], label: 'Users', icon: 'users' },
          { id: 't1', at: [3, 0], label: 'Task\n10.0.1.7', icon: 'container' },
          { id: 't2', at: [3, 1.35], label: 'New task\n10.0.2.9', icon: 'container' },
        ],
        edges: [['u>t1']],
        steps: [
          { text: 'Users know the address of the task. It works for now.', on: ['u', 'u>t1', 't1'] },
          { text: 'The task crashes. ECS starts a new one, but nobody knows its address.', on: ['u', 't2'], off: ['t1', 'u>t1'], tone: 'bad' },
        ],
      },
      {
        label: 'A load balancer',
        nodes: [
          { id: 'u', at: [0, 0.6], label: 'Users', icon: 'users' },
          { id: 'alb', at: [1.5, 0.6], label: 'ALB', icon: 'balancer' },
          { id: 't1', at: [3, 0], label: 'Task\n10.0.1.7', icon: 'container' },
          { id: 't2', at: [3, 1.35], label: 'New task\n10.0.2.9', icon: 'container' },
        ],
        edges: [['u>alb'], ['alb>t1'], ['alb>t2']],
        steps: [
          { text: 'Users call the load balancer. Its name never changes.', on: ['u', 'u>alb', 'alb', 'alb>t1', 't1'] },
          { text: 'The task crashes. The health check fails and the load balancer stops using it.', on: ['u', 'u>alb', 'alb'], off: ['t1', 'alb>t1'] },
          { text: 'The ECS service starts a new task and registers it with the load balancer. Users notice nothing.', on: ['u', 'u>alb', 'alb', 'alb>t2', 't2'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhichBalancer = () => (
  <RuleOut
    try="Which load balancer stands in front of the tasks? Switch on the needs."
    needs={[
      { id: 'path', label: 'Route by URL path', on: true },
      { id: 'fargate', label: 'Tasks on Fargate' },
      { id: 'link', label: 'Offer it through PrivateLink' },
      { id: 'tcp', label: 'Millions of TCP connections' },
    ]}
    options={[
      { name: 'Application Load Balancer', note: 'Web traffic, the normal choice', fails: { link: 'PrivateLink endpoint services use an NLB', tcp: 'it handles HTTP, not plain TCP' } },
      { name: 'Network Load Balancer', note: 'Extreme speed and fixed addresses', fails: { path: 'it does not read URLs' } },
      { name: 'Classic Load Balancer', note: 'Old, avoid it', fails: { path: 'it has no path rules', fargate: 'it does not support Fargate', link: 'PrivateLink does not support it', tcp: 'the NLB is built for this' } },
    ]}
  />
)

export const WhichStorage = () => (
  <RuleOut
    try="Pick storage for ECS tasks. Add needs until one is left."
    needs={[
      { id: 'keep', label: 'Files remain when a task ends', on: true },
      { id: 'share', label: 'Shared by tasks in several AZs' },
      { id: 's3', label: 'Data already lives in an S3 bucket' },
      { id: 'fast', label: 'Own fast disk for one task' },
    ]}
    options={[
      { name: 'Disk of the task', note: 'Built in, 20 GB on Fargate by default', fails: { keep: 'it is deleted with the task', share: 'each task has its own', s3: 'it is not connected to S3' } },
      { name: 'Amazon EFS', note: 'Shared files, works with EC2 and Fargate', fails: { s3: 'files would have to be copied from S3 first', fast: 'it is a network file system for many' } },
      { name: 'Amazon S3 Files', note: 'Shows a bucket as a file system', fails: { fast: 'it is shared access to a bucket' } },
      { name: 'Amazon EBS volume', note: 'One volume for one task', fails: { keep: 'in a service it is always deleted with the task', share: 'it lives in one AZ', s3: 'it is not connected to S3' } },
    ]}
  />
)

export const BellFlow = () => (
  <Flow
    try="Three reasons to ring the bell. The boxes exist only while there is work."
    choose="The bell rings for"
    modes={[
      {
        label: 'An upload',
        nodes: [
          { id: 'c', at: [0, 0], label: 'Client', icon: 'user' },
          { id: 's3', at: [1.5, 0], label: 'S3 bucket', icon: 'bucket' },
          { id: 'eb', at: [3, 0], label: 'EventBridge', icon: 'bell' },
          { id: 't', at: [3, 1.3], label: 'Fargate task', icon: 'container' },
          { id: 'd', at: [1.5, 1.3], label: 'DynamoDB', icon: 'database' },
        ],
        edges: [['c>s3', 'upload'], ['s3>eb', 'event'], ['eb>t', 'run task'], ['t>d', 'result']],
        steps: [
          { text: 'A client uploads a file. S3 sends an event to EventBridge.', on: ['c', 'c>s3', 's3', 's3>eb', 'eb'] },
          { text: 'A rule matches the event and starts one ECS task on Fargate.', on: ['eb', 'eb>t', 't'] },
          { text: 'The task uses its task role to read the file and write the result to DynamoDB. Then it ends, and so does the bill.', on: ['t', 't>d', 'd'], tone: 'ok' },
        ],
      },
      {
        label: 'The clock',
        nodes: [
          { id: 'eb', at: [0, 0.3], label: 'Every hour', icon: 'clock' },
          { id: 't', at: [1.5, 0.3], label: 'Fargate task', icon: 'container' },
          { id: 's3', at: [3, 0.3], label: 'S3 bucket', icon: 'bucket' },
        ],
        edges: [['eb>t', 'run task'], ['t>s3', 'files']],
        steps: [
          { text: 'An EventBridge schedule rings every hour.', on: ['eb'] },
          { text: 'A task starts, processes the files of the last hour and ends. No server waits in between.', on: ['eb>t', 't', 't>s3', 's3'], tone: 'ok' },
        ],
      },
      {
        label: 'A stopped task',
        nodes: [
          { id: 't', at: [0, 0.3], label: 'ECS task', icon: 'container' },
          { id: 'eb', at: [1, 0.3], label: 'EventBridge', icon: 'bell' },
          { id: 'sns', at: [2, 0.3], label: 'SNS', icon: 'topic' },
          { id: 'a', at: [3, 0.3], label: 'Admin', icon: 'mail' },
        ],
        edges: [['t>eb'], ['eb>sns'], ['sns>a']],
        steps: [
          { text: 'A container exits. ECS reports the change to EventBridge by itself.', on: ['t>eb', 'eb'], off: ['t'] },
          { text: 'A rule looks for the state "stopped" and sends the event to an SNS topic.', on: ['eb', 'eb>sns', 'sns'] },
          { text: 'The administrator gets an email. No code was written.', on: ['sns', 'sns>a', 'a'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const StartWhat = () => (
  <Sorter
    try="How should this container work start?"
    items={[
      { name: 'A nightly report', bin: 'rule', why: 'A schedule starts one task. It ends when the report is done.' },
      { name: 'A public web shop', bin: 'svc', why: 'It must answer at any moment, so a number of tasks always runs.' },
      { name: 'Ten thousand jobs in SQS', bin: 'q', why: 'Tasks poll the queue, and their number follows its length.' },
      { name: 'A video lands in S3 twice a day', bin: 'rule', why: 'The upload event starts a task. Waiting all day would cost money.' },
      { name: 'An API behind an ALB', bin: 'svc', why: 'The service keeps the tasks alive and registers them.' },
      { name: 'Orders that arrive in sudden waves and may wait', bin: 'q', why: 'The queue holds the wave until enough tasks run.' },
    ]}
    bins={[{ id: 'svc', label: 'Always-on service', hint: 'With a desired count' }, { id: 'rule', label: 'EventBridge rule', hint: 'One task per event or time' }, { id: 'q', label: 'Service on a queue', hint: 'Scales on length' }]}
  />
)

export const EcsOrEks = () => (
  <RuleOut
    try="Harbour master or big wheel? Switch on what the company says."
    needs={[
      { id: 'k8s', label: 'Keep Kubernetes files and tools', on: true },
      { id: 'cloud', label: 'Must also run in other clouds' },
      { id: 'cp', label: 'AWS runs the manager' },
      { id: 'simple', label: 'Least to learn' },
    ]}
    options={[
      { name: 'Amazon ECS', note: 'AWS\'s own manager, simple', fails: { k8s: 'it has its own API', cloud: 'it is an AWS service' } },
      { name: 'Amazon EKS', note: 'Standard Kubernetes, run by AWS', fails: { simple: 'Kubernetes is a large subject' } },
      { name: 'Kubernetes on EC2', note: 'Everything by hand', fails: { cp: 'you run the control plane', simple: 'it is the hardest way' } },
    ]}
  />
)

export const WhereAnywhere = () => (
  <Chooser
    try="The containers must run in your own building. Which service?"
    start="a"
    tree={{
      a: { ask: 'Is Kubernetes named?', options: [{ label: 'Yes', go: 'k' }, { label: 'No, the company uses ECS', go: 'e' }] },
      e: { ask: 'Is there a stable connection to AWS?', options: [{ label: 'Yes', go: 'ecsa' }, { label: 'No', go: 'no' }] },
      k: { ask: 'Whose hardware is it?', options: [{ label: 'Our own servers', go: 'eksa' }, { label: 'AWS should deliver a rack', go: 'out' }] },
      ecsa: { answer: 'ECS Anywhere', why: 'Install the ECS agent and the SSM agent on each server. Tasks use the launch type EXTERNAL.', clue: 'on-premises servers, same ECS console' },
      no: { answer: 'Not ECS Anywhere', why: 'Its manager lives in the Region. Without a connection nothing new can start. EKS Anywhere can run alone.', clue: 'disconnected, air-gapped' },
      eksa: { answer: 'EKS Anywhere', why: 'The whole cluster runs with you, based on the EKS Distro. The EKS Connector can show it in the console.', clue: 'Kubernetes on premises, disconnected' },
      out: { answer: 'AWS Outposts', why: 'AWS installs and maintains its own rack in your building. You meet it in module 21.', clue: 'AWS hardware on premises, same APIs' },
    }}
  />
)

export const RadioCut = () => (
  <Flow
    try="Cut the connection to AWS and see who can still replace a broken box."
    choose="Your building runs"
    modes={[
      {
        label: 'ECS Anywhere',
        groups: [{ label: 'AWS Region', box: [0, 0, 1.6, 1.55] }, { label: 'On premises', box: [1.9, 0, 2.1, 1.55] }],
        nodes: [
          { id: 'm', at: [0.25, 0.5], label: 'ECS\nmanager', icon: 'org' },
          { id: 's', at: [2.05, 0.5], label: 'Your server', icon: 'server' },
          { id: 'c', at: [3, 0.5], label: 'Task', icon: 'container' },
        ],
        edges: [['m>s', 'orders'], ['s>c']],
        steps: [
          { text: 'Each server has the ECS agent and the SSM agent. They take orders from the manager in the Region.', on: ['m', 'm>s', 's', 's>c', 'c'] },
          { text: 'The line is cut and a task crashes. The manager cannot reach the server, so no new task starts.', on: ['m', 's'], off: ['m>s', 'c'], tone: 'bad' },
        ],
      },
      {
        label: 'EKS Anywhere',
        groups: [{ label: 'AWS Region', box: [0, 0, 1.6, 1.55] }, { label: 'On premises', box: [1.9, 0, 2.1, 1.55] }],
        nodes: [
          { id: 'm', at: [0.25, 0.5], label: 'EKS console\n(optional)', icon: 'screen' },
          { id: 's', at: [2.05, 0.5], label: 'Kubernetes\nmanager', icon: 'org' },
          { id: 'c', at: [3, 0.5], label: 'Pod', icon: 'container' },
        ],
        edges: [['m>s', 'view'], ['s>c', 'start']],
        steps: [
          { text: 'The whole cluster is in your building, with its manager. The EKS Connector lets you look at it from AWS.', on: ['m', 'm>s', 's', 's>c', 'c'] },
          { text: 'The line is cut and a pod crashes. The local manager starts a new one. You only lose the view from AWS.', on: ['s', 's>c', 'c'], off: ['m>s'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const FargateOk = () => (
  <Sorter
    try="Would you hang it on the cloud hook, or do you need your own ship?"
    items={[
      { name: 'A web API with quiet nights', bin: 'far', why: 'Tasks come and go with the traffic, and you pay only for them.' },
      { name: 'Image recognition on a GPU', bin: 'ec2', why: 'Fargate has no GPUs.' },
      { name: 'A two-hour job once a week', bin: 'far', why: 'Start one task, pay for two hours.' },
      { name: 'A security agent on every host', bin: 'ec2', why: 'You need access to the host. Fargate has none that you can reach.' },
      { name: 'A team without system administrators', bin: 'far', why: 'Nothing to patch. This is the usual exam reason.' },
      { name: 'Unused Reserved Instances', bin: 'ec2', why: 'You already pay for the ships, so load them.' },
      { name: 'Containers that share files on EFS', bin: 'far', why: 'EFS works with both. Without servers, Fargate is the simpler choice.' },
    ]}
    bins={[{ id: 'far', label: 'Fargate', hint: 'Pay for the box' }, { id: 'ec2', label: 'EC2', hint: 'Your own ship' }]}
  />
)
