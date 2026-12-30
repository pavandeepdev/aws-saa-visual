import { Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const WaitOrNot = () => (
  <Flow
    try="The shipping service breaks for ten minutes. Compare both designs."
    choose="Buying sends the order"
    modes={[
      {
        label: 'Directly',
        nodes: [
          { id: 'user', at: [0, 0.5], label: 'Customer', icon: 'user' },
          { id: 'buy', at: [1.5, 0.5], label: 'Buying', icon: 'server' },
          { id: 'ship', at: [3, 0.5], label: 'Shipping', icon: 'server' },
        ],
        edges: [['user>buy', 'order'], ['buy>ship', 'call, wait']],
        steps: [
          { text: 'A customer orders. Buying calls shipping and waits for the answer.', on: ['user', 'user>buy', 'buy', 'buy>ship'] },
          { text: 'Shipping is down. Buying gets no answer, so it fails as well. The customer sees an error.', on: ['user'], off: ['ship', 'buy>ship', 'buy'], tone: 'bad' },
        ],
      },
      {
        label: 'Through a queue',
        nodes: [
          { id: 'user', at: [0, 0.5], label: 'Customer', icon: 'user' },
          { id: 'buy', at: [1, 0.5], label: 'Buying', icon: 'server' },
          { id: 'q', at: [2, 0.5], label: 'SQS queue', icon: 'queue' },
          { id: 'ship', at: [3, 0.5], label: 'Shipping', icon: 'server' },
        ],
        edges: [['user>buy', 'order'], ['buy>q', 'send'], ['ship>q', 'poll']],
        steps: [
          { text: 'Buying puts the order in the queue and answers the customer at once.', on: ['user', 'user>buy', 'buy', 'buy>q', 'q'] },
          { text: 'Shipping is down. The customer does not notice. Orders wait in the queue.', on: ['user', 'buy', 'q', 'buy>q'], off: ['ship', 'ship>q'] },
          { text: 'Shipping is back. It takes the waiting orders one after another. Nothing was lost.', on: ['ship', 'ship>q', 'q'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const MessageLife = () => (
  <Flow
    try="Follow one order from the shelf to the database."
    choose="The worker"
    modes={[
      {
        label: 'Deletes the message',
        nodes: [
          { id: 'p', at: [0, 0], label: 'Producer', icon: 'server' },
          { id: 'q', at: [1.5, 0], label: 'SQS queue', icon: 'queue' },
          { id: 'w', at: [1.5, 1.2], label: 'Worker', icon: 'gear' },
          { id: 'db', at: [3, 1.2], label: 'Database', icon: 'database' },
        ],
        edges: [['p>q', 'send'], ['w>q', 'poll'], ['w>db', 'insert']],
        steps: [
          { text: 'The producer calls SendMessage. SQS stores the order safely and says so.', on: ['p', 'p>q', 'q'] },
          { text: 'The worker asks for messages with ReceiveMessage. It gets up to 10. SQS hides them from others.', on: ['w', 'w>q', 'q'] },
          { text: 'The worker does the job. Here it writes the order to a database.', on: ['w', 'w>db', 'db'] },
          { text: 'The worker calls DeleteMessage. Only now is the message gone.', on: ['w', 'w>q', 'q'], tone: 'ok' },
        ],
      },
      {
        label: 'Forgets to delete',
        nodes: [
          { id: 'p', at: [0, 0], label: 'Producer', icon: 'server' },
          { id: 'q', at: [1.5, 0], label: 'SQS queue', icon: 'queue' },
          { id: 'w', at: [1.5, 1.2], label: 'Worker', icon: 'gear' },
          { id: 'db', at: [3, 1.2], label: 'Database', icon: 'database' },
        ],
        edges: [['p>q', 'send'], ['w>q', 'poll'], ['w>db', 'insert']],
        steps: [
          { text: 'The order is received and written to the database, as before.', on: ['w', 'w>q', 'q', 'w>db', 'db'] },
          { text: 'No DeleteMessage was sent. After the visibility timeout the order is back on the shelf.', on: ['q'], off: ['w>q'] },
          { text: 'It is received again, and the order is in the database twice.', on: ['w', 'w>q', 'w>db'], off: ['db'], tone: 'bad' },
        ],
      },
    ]}
  />
)

export const QueueTrouble = () => (
  <Chooser
    try="Something is wrong with a queue. Name the symptom as a question would."
    start="s"
    tree={{
      s: { ask: 'What do you see?', options: [{ label: 'Work is done twice', go: 'twice' }, { label: 'Messages vanish before anyone reads them', go: 'ret' }, { label: 'The same messages fail again and again', go: 'dlq' }, { label: 'The queue keeps growing', go: 'grow' }, { label: 'A high bill for an almost empty queue', go: 'poll' }] },
      twice: { ask: 'When does it happen?', options: [{ label: 'When a job takes longer than usual', go: 'vis' }, { label: 'When the producer sends the same thing twice', go: 'fifo' }] },
      vis: { answer: 'Raise the visibility timeout', why: 'The message became visible while the worker was still busy. For rare long jobs, call ChangeMessageVisibility.', clue: 'processed twice, takes longer than 30 seconds' },
      fifo: { answer: 'FIFO queue with deduplication', why: 'The same deduplication ID within 5 minutes counts once. A visibility timeout cannot help, because these are two messages.', clue: 'exactly once, duplicate submissions' },
      ret: { answer: 'Raise the retention period', why: 'Default 4 days, maximum 14 days.', clue: 'consumers offline over a long weekend' },
      dlq: { answer: 'Dead-letter queue', why: 'After the maximum receive count, SQS moves the message aside.', clue: 'malformed message, cannot be processed' },
      grow: { answer: 'Scale the workers on queue length', why: 'A CloudWatch alarm on the number of messages adds instances to the Auto Scaling group.', clue: 'backlog increases, low CPU' },
      poll: { answer: 'Long polling', why: 'Wait up to 20 seconds in one request instead of asking again and again.', clue: 'empty responses, reduce API calls' },
    }}
  />
)

export const ScaleDesign = () => (
  <Flow
    try="A sale begins. See who is overwhelmed in each design."
    choose="Orders go"
    modes={[
      {
        label: 'Straight to the database',
        nodes: [
          { id: 'u', at: [0, 0.4], label: 'Customers', icon: 'users' },
          { id: 'web', at: [1.5, 0.4], label: 'Web servers', icon: 'server' },
          { id: 'db', at: [3, 0.4], label: 'RDS', icon: 'database' },
        ],
        edges: [['u>web', '10x'], ['web>db', 'insert']],
        steps: [
          { text: 'The web tier has Auto Scaling and handles the rush well.', on: ['u', 'u>web', 'web'] },
          { text: 'All web servers write at once. The database refuses some inserts, and those orders are gone.', on: ['web'], off: ['web>db', 'db'], tone: 'bad' },
        ],
      },
      {
        label: 'Through a queue',
        nodes: [
          { id: 'web', at: [0, 1.4], label: 'Web servers', icon: 'server' },
          { id: 'q', at: [1, 1.4], label: 'SQS queue', icon: 'queue' },
          { id: 'asg', at: [2, 1.4], label: 'Workers\n(ASG)', icon: 'users' },
          { id: 'db', at: [3, 1.4], label: 'RDS', icon: 'database' },
          { id: 'cw', at: [1.5, 0], label: 'CloudWatch\nalarm', icon: 'bell' },
        ],
        edges: [['web>q', 'send'], ['asg>q', 'poll'], ['q>cw', 'length'], ['cw>asg', 'scale'], ['asg>db', 'insert']],
        steps: [
          { text: 'Web servers drop each order in the queue. SQS accepts any amount.', on: ['web', 'web>q', 'q'] },
          { text: 'The queue gets long. SQS reports its length to CloudWatch, and the alarm fires.', on: ['q', 'q>cw', 'cw'] },
          { text: 'The alarm makes the Auto Scaling group add workers.', on: ['cw', 'cw>asg', 'asg'] },
          { text: 'Workers insert the orders at a speed the database can take. When the queue is short again, the group shrinks.', on: ['asg', 'asg>q', 'asg>db', 'db'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const QueueType = () => (
  <RuleOut
    try="Switch on what the question demands and see what survives."
    needs={[
      { id: 'order', label: 'Strict order', on: true },
      { id: 'once', label: 'No duplicates' },
      { id: 'speed', label: '50,000 messages a second' },
      { id: 'replay', label: 'Replay old data' },
      { id: 'nocap', label: 'Gone as soon as the work is done' },
    ]}
    options={[
      { name: 'SQS standard', note: 'Nearly unlimited speed', fails: { order: 'order is only best effort', once: 'a message can arrive twice', replay: 'messages are deleted after the work' } },
      { name: 'SQS FIFO', note: 'Order and no repeats, 300 to 3,000 a second', fails: { speed: 'too slow for the exam limits', replay: 'messages are deleted after the work' } },
      { name: 'Kinesis Data Streams', note: 'Order per shard, very fast, keeps data', fails: { once: 'readers can see a record twice', nocap: 'records stay on the belt for everybody' } },
    ]}
  />
)

export const PhoneOrSpeaker = () => (
  <Flow
    try="One new order, three receivers. See what changes when a fourth one is added."
    choose="Buying tells everyone"
    modes={[
      {
        label: 'One by one',
        nodes: [
          { id: 'b', at: [0, 1], label: 'Buying', icon: 'server' },
          { id: 'm', at: [3, 0], label: 'Email', icon: 'mail' },
          { id: 'f', at: [3, 1], label: 'Fraud', icon: 'shield' },
          { id: 's', at: [3, 2], label: 'Shipping', icon: 'truck' },
        ],
        edges: [['b>m'], ['b>f'], ['b>s']],
        steps: [
          { text: 'Buying has code for each receiver and calls them one after another.', on: ['b', 'b>m', 'm', 'b>f', 'f', 'b>s', 's'] },
          { text: 'A new receiver means new code in buying. One slow receiver delays all the others.', on: ['b', 'm', 's'], off: ['b>f', 'f'], tone: 'bad' },
        ],
      },
      {
        label: 'Through a topic',
        nodes: [
          { id: 'b', at: [0, 1], label: 'Buying', icon: 'server' },
          { id: 't', at: [1.5, 1], label: 'SNS topic', icon: 'topic' },
          { id: 'm', at: [3, 0], label: 'Email', icon: 'mail' },
          { id: 'f', at: [3, 1], label: 'Fraud', icon: 'shield' },
          { id: 's', at: [3, 2], label: 'Shipping', icon: 'truck' },
          { id: 'n', at: [1.5, 2], label: 'New: SMS', icon: 'phone' },
        ],
        edges: [['b>t', 'publish'], ['t>m'], ['t>f'], ['t>s'], ['t>n']],
        steps: [
          { text: 'Buying publishes once to the topic. That is all it has to do.', on: ['b', 'b>t', 't'] },
          { text: 'SNS pushes a copy to every subscriber.', on: ['t', 't>m', 'm', 't>f', 'f', 't>s', 's'] },
          { text: 'A new receiver subscribes to the topic. Buying does not change.', on: ['t', 't>n', 'n'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const CanSubscribe = () => (
  <Sorter
    try="Can it subscribe to an SNS topic directly?"
    items={[
      { name: 'SQS queue', does: 'a shelf for messages', bin: 'yes', why: 'The most important one for the exam. It gives you fan-out.' },
      { name: 'Email address', does: 'an operator\'s inbox', bin: 'yes', why: 'The person confirms once, then gets every message.' },
      { name: 'S3 bucket', does: 'file storage', bin: 'no', why: 'S3 can send events to SNS. To store messages in S3, put Data Firehose in between.' },
      { name: 'Lambda function', does: 'runs code', bin: 'yes', why: 'SNS starts the function with the message as input.' },
      { name: 'DynamoDB table', does: 'a database', bin: 'no', why: 'A Lambda function has to write the item.' },
      { name: 'Data Firehose', does: 'pours data into storage', bin: 'yes', why: 'This is how messages reach S3, Redshift or OpenSearch.' },
      { name: 'HTTPS address', does: 'any web server', bin: 'yes', why: 'SNS sends the message as a web request and retries for a while.' },
      { name: 'Kinesis data stream', does: 'a belt of live data', bin: 'no', why: 'Not directly. Of the streaming services, only Data Firehose can subscribe.' },
    ]}
    bins={[{ id: 'yes', label: 'Subscribes directly' }, { id: 'no', label: 'Needs a helper' }]}
  />
)

export const FanOut = () => (
  <Flow
    try="The fraud service is down for a day. Which design loses orders?"
    choose="Behind the topic"
    modes={[
      {
        label: 'Services directly',
        nodes: [
          { id: 'b', at: [0, 0.5], label: 'Buying', icon: 'server' },
          { id: 't', at: [1.5, 0.5], label: 'SNS topic', icon: 'topic' },
          { id: 'f', at: [3, 0], label: 'Fraud', icon: 'shield' },
          { id: 's', at: [3, 1], label: 'Shipping', icon: 'truck' },
        ],
        edges: [['b>t', 'publish'], ['t>f'], ['t>s']],
        steps: [
          { text: 'The services subscribe with their web addresses. SNS pushes to both.', on: ['b', 'b>t', 't', 't>f', 'f', 't>s', 's'] },
          { text: 'Fraud is down. SNS tries a few times and gives up. Those orders are never checked.', on: ['t', 't>s', 's'], off: ['t>f', 'f'], tone: 'bad' },
        ],
      },
      {
        label: 'A queue for each',
        nodes: [
          { id: 'b', at: [0, 0.6], label: 'Buying', icon: 'server' },
          { id: 't', at: [1, 0.6], label: 'SNS topic', icon: 'topic' },
          { id: 'q1', at: [2, 0], label: 'Queue 1', icon: 'queue' },
          { id: 'q2', at: [2, 1.2], label: 'Queue 2', icon: 'queue' },
          { id: 'f', at: [3, 0], label: 'Fraud', icon: 'shield' },
          { id: 's', at: [3, 1.2], label: 'Shipping', icon: 'truck' },
        ],
        edges: [['b>t'], ['t>q1'], ['t>q2'], ['f>q1', 'poll'], ['s>q2', 'poll']],
        steps: [
          { text: 'Buying publishes once. SNS puts a copy into each queue.', on: ['b', 'b>t', 't', 't>q1', 'q1', 't>q2', 'q2'] },
          { text: 'Shipping works as usual. Fraud is down, but its copies wait in queue 1.', on: ['s', 's>q2', 'q2', 'q1'], off: ['f', 'f>q1'] },
          { text: 'Fraud returns the next day and works through its queue. No order was missed.', on: ['f', 'f>q1', 'q1'], tone: 'ok' },
        ],
      },
      {
        label: 'S3 as the sender',
        nodes: [
          { id: 'b', at: [0, 0.6], label: 'S3 bucket', icon: 'bucket' },
          { id: 't', at: [1, 0.6], label: 'SNS topic', icon: 'topic' },
          { id: 'q1', at: [2.2, 0], label: 'Thumbnails', icon: 'queue' },
          { id: 'q2', at: [2.2, 1.2], label: 'Virus scan', icon: 'queue' },
        ],
        edges: [['b>t', 'event'], ['t>q1'], ['t>q2']],
        steps: [
          { text: 'A photo lands in images/. S3 allows only one rule for this event and prefix, so it sends the event to a topic.', on: ['b', 'b>t', 't'] },
          { text: 'The topic copies the event into as many queues as you like.', on: ['t', 't>q1', 'q1', 't>q2', 'q2'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const WhichOne = () => (
  <Chooser
    try="Shelf, loudspeaker, belt, pipe or old machine? Read a question like this."
    start="a"
    tree={{
      a: { ask: 'Does the question name MQTT, AMQP, RabbitMQ or ActiveMQ?', options: [{ label: 'Yes, and the code must stay', go: 'mq' }, { label: 'No', go: 'b' }] },
      b: { ask: 'What is it about?', options: [{ label: 'Jobs, each for one worker', go: 'c' }, { label: 'News that many receivers need', go: 'd' }, { label: 'A constant flow of clicks, logs or sensor data', go: 'e' }] },
      c: { ask: 'Is order or "exactly once" required?', options: [{ label: 'Yes', go: 'fifo' }, { label: 'No', go: 'sqs' }] },
      d: { ask: 'May a receiver miss a message?', options: [{ label: 'No, none may be lost', go: 'fan' }, { label: 'It is a notification for people', go: 'sns' }] },
      e: { ask: 'What happens to the data?', options: [{ label: 'It only has to land in S3, Redshift or OpenSearch', go: 'fire' }, { label: 'Our own applications read it, or replay it', go: 'kds' }] },
      mq: { answer: 'Amazon MQ', why: 'It keeps the open protocol, so the application does not change.', clue: 'migrate, open protocol, no re-engineering' },
      fifo: { answer: 'SQS FIFO', why: 'Order inside each message group, and repeats are removed.', clue: 'in the order received, exactly once' },
      sqs: { answer: 'SQS standard', why: 'Nearly unlimited, and each job goes to one worker.', clue: 'decouple, buffer, spikes, process later' },
      fan: { answer: 'SNS with an SQS queue for each receiver', why: 'Fan-out. Each queue keeps a copy until its owner has read it.', clue: 'multiple services, each needs every message' },
      sns: { answer: 'SNS', why: 'It pushes to email, SMS and phones.', clue: 'notify, alert, email the team' },
      fire: { answer: 'Data Firehose', why: 'No consumer code and no capacity to manage. Delivery is near real time.', clue: 'load into, near real time, least effort' },
      kds: { answer: 'Kinesis Data Streams', why: 'Real time, several readers, replay for up to 365 days.', clue: 'real time, replay, order per device' },
    }}
  />
)

export const StreamOrHose = () => (
  <Sorter
    try="Belt or pipe? Decide for each sentence."
    items={[
      { name: 'Replay last week', bin: 'belt', why: 'Only the belt stores data, for up to 365 days.' },
      { name: 'No code to write', bin: 'pipe', why: 'You pick a destination and Firehose delivers.' },
      { name: 'React in under a second', bin: 'belt', why: 'Your consumer reads in real time. The pipe usually buffers first.' },
      { name: 'Convert to Parquet', bin: 'pipe', why: 'Format conversion and compression are built in.' },
      { name: 'Choose shards', bin: 'belt', why: 'In provisioned mode you plan the lanes. The pipe scales by itself.' },
      { name: 'Load into Redshift', bin: 'pipe', why: 'A built-in destination, by way of S3.' },
      { name: 'Three apps read the same data', bin: 'belt', why: 'Each reads at its own position on the belt.' },
      { name: 'Send logs to Splunk', bin: 'pipe', why: 'Partner destinations are built in.' },
    ]}
    bins={[{ id: 'belt', label: 'Data Streams', hint: 'The belt you can rewind' }, { id: 'pipe', label: 'Data Firehose', hint: 'The pipe that pours by itself' }]}
  />
)

export const BrokerFailover = () => (
  <Flow
    try="The first data center loses power. Which messages survive?"
    choose="Brokers"
    modes={[
      {
        label: 'One broker',
        groups: [{ label: 'AZ a', box: [1.1, 0, 1.8, 1.35] }],
        nodes: [
          { id: 'c', at: [0, 0.25], label: 'Old app', icon: 'screen' },
          { id: 'a', at: [1.5, 0.25], label: 'Broker', icon: 'gear' },
        ],
        edges: [['c>a', 'AMQP']],
        steps: [
          { text: 'The application talks to its broker with the protocol it has always used.', on: ['c', 'c>a', 'a'] },
          { text: 'Zone a fails. There is no second broker, so the application stops.', on: ['c'], off: ['a', 'c>a'], tone: 'bad' },
        ],
      },
      {
        label: 'Active and standby',
        groups: [{ label: 'AZ a', box: [1.05, 0, 1.15, 1.35] }, { label: 'AZ b', box: [1.05, 1.4, 1.15, 1.35] }],
        nodes: [
          { id: 'c', at: [0, 0.9], label: 'Old app', icon: 'screen' },
          { id: 'a', at: [1.1, 0.25], label: 'Active', icon: 'gear' },
          { id: 'b', at: [1.1, 1.65], label: 'Standby', icon: 'gear' },
          { id: 'e', at: [3, 0.9], label: 'EFS\nmessages', icon: 'folder' },
        ],
        edges: [['c>a'], ['c>b'], ['a>e'], ['b>e']],
        steps: [
          { text: 'The active broker in zone a does the work. Messages are stored on EFS, which spans the zones.', on: ['c', 'c>a', 'a', 'a>e', 'e'] },
          { text: 'Zone a fails. The active broker is gone, but EFS is not.', on: ['c', 'e'], off: ['a', 'c>a', 'a>e'] },
          { text: 'The standby in zone b takes over with the same messages. The application connects to the second address.', on: ['c', 'c>b', 'b', 'b>e', 'e'], tone: 'ok' },
        ],
      },
    ]}
  />
)
export const MqOrNative = () => (
  <RuleOut
    try="Turn needs on and off. Watch when the old machine is the only one left."
    needs={[
      { id: 'proto', label: 'Speaks AMQP or MQTT, no code change', on: true },
      { id: 'managed', label: 'Managed service' },
      { id: 'scale', label: 'Scales almost without limit' },
      { id: 'noserver', label: 'No broker instances to size' },
    ]}
    options={[
      { name: 'SQS and SNS', note: 'Built for AWS, scale by themselves', fails: { proto: 'they have their own AWS interface' } },
      { name: 'Amazon MQ', note: 'ActiveMQ or RabbitMQ, run by AWS', fails: { scale: 'limited by the size of the broker', noserver: 'you choose an instance size' } },
      { name: 'RabbitMQ on EC2', note: 'Everything by hand', fails: { managed: 'you patch and repair it', scale: 'limited by your servers', noserver: 'you run the servers' } },
    ]}
  />
)

export const ClockSort = () => (
  <Sorter
    try="SQS has four clocks. Which one do you change?"
    items={[
      { name: 'Jobs are done twice', bin: 'vis', why: 'The message came back before the worker was finished. Raise the visibility timeout.' },
      { name: 'Too many empty requests', bin: 'poll', why: 'Let the request wait, up to 20 seconds.' },
      { name: 'Workers are away for ten days', bin: 'ret', why: 'The default is 4 days. Raise the retention, up to 14 days.' },
      { name: 'Nobody may see a new order for 5 minutes', bin: 'delay', why: 'A delay holds back new messages, up to 15 minutes.' },
      { name: 'A crashed job returns only after 6 hours', bin: 'vis', why: 'The visibility timeout is too long. Lower it and extend it only for long jobs.' },
      { name: 'Unread messages are gone after 4 days', bin: 'ret', why: 'That is the default retention.' },
    ]}
    bins={[
      { id: 'ret', label: 'Retention', hint: 'How long it may exist' },
      { id: 'vis', label: 'Visibility timeout', hint: 'Hidden after a receive' },
      { id: 'delay', label: 'Delay', hint: 'Hidden when it is new' },
      { id: 'poll', label: 'Long poll wait', hint: 'How long the worker waits' },
    ]}
  />
)

export const DlqPath = () => (
  <Flow
    try="Two ways to hold a message back. They look alike but solve different problems."
    choose="Feature"
    modes={[
      {
        label: 'Dead-letter queue',
        nodes: [
          { id: 'q', at: [0, 0], label: 'Work queue', icon: 'queue' },
          { id: 'w', at: [1.5, 0], label: 'Worker', icon: 'gear' },
          { id: 'd', at: [0, 1.35], label: 'Dead-letter\nqueue', icon: 'box' },
          { id: 'a', at: [1.5, 1.35], label: 'CloudWatch\nalarm', icon: 'bell' },
          { id: 'p', at: [3, 1.35], label: 'Developer', icon: 'user' },
        ],
        edges: [['w>q', 'poll'], ['q>d', '3 failures'], ['d>a'], ['a>p', 'notify']],
        steps: [
          { text: 'A damaged message is received, fails and returns. This happens three times.', on: ['q'], off: ['w', 'w>q'] },
          { text: 'The limit is reached. SQS moves the message to the dead-letter queue. The workers go on with good messages.', on: ['q', 'q>d', 'd', 'w'] },
          { text: 'An alarm tells the developer. They fix the bug and redrive the message to the work queue.', on: ['d', 'd>a', 'a', 'a>p', 'p'], tone: 'ok' },
        ],
      },
      {
        label: 'Delay queue',
        nodes: [
          { id: 's', at: [0, 0.4], label: 'Shop', icon: 'shop' },
          { id: 'q', at: [1.5, 0.4], label: 'Queue\ndelay 5 min', icon: 'clock' },
          { id: 'w', at: [3, 0.4], label: 'Worker', icon: 'gear' },
        ],
        edges: [['s>q', 'new order'], ['w>q', 'poll']],
        steps: [
          { text: 'A new order arrives. The queue hides it from everybody for five minutes.', on: ['s', 's>q', 'q'] },
          { text: 'A worker asks for messages during that time and gets nothing. The customer can still cancel.', on: ['w', 'w>q', 'q'] },
          { text: 'The time is over. The order becomes visible for the first time.', on: ['q', 'w>q', 'w'], tone: 'ok' },
        ],
      },
    ]}
  />
)
