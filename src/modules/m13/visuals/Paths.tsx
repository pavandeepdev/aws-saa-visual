import { Flow } from '../../../engine/kit/index.ts'

export const Triggers = () => (
  <Flow
    try="Three events wake three functions. Nothing runs before the event."
    choose="What happens"
    modes={[
      {
        label: 'A photo lands in S3',
        nodes: [
          { id: 'u', at: [0, 0.5], label: 'User', icon: 'user' },
          { id: 's3', at: [1, 0.5], label: 'S3', icon: 'bucket' },
          { id: 'fn', at: [2, 0.5], label: 'Lambda', icon: 'function' },
          { id: 'th', at: [3, 0], label: 'Small photo', icon: 'bucket' },
          { id: 'db', at: [3, 1], label: 'DynamoDB', icon: 'database' },
        ],
        edges: [['u>s3', 'upload'], ['s3>fn', 'event'], ['fn>th'], ['fn>db']],
        steps: [
          { text: 'The user uploads a large photo to a bucket. No function is running yet.', on: ['u', 'u>s3', 's3'] },
          { text: 'S3 sends an event with the name of the new file. Lambda starts one copy of the function.', on: ['s3', 's3>fn', 'fn'] },
          { text: 'The function makes a small version and saves it in another bucket.', on: ['fn', 'fn>th', 'th'] },
          { text: 'It writes name, size and date into DynamoDB. Then it ends, and so does the bill.', on: ['fn', 'fn>db', 'db'], tone: 'ok' },
        ],
      },
      {
        label: 'The clock strikes',
        nodes: [
          { id: 'ev', at: [0, 0.4], label: 'EventBridge', icon: 'clock' },
          { id: 'fn', at: [1.5, 0.4], label: 'Lambda', icon: 'function' },
          { id: 'job', at: [3, 0.4], label: 'Clean-up', icon: 'gear' },
        ],
        edges: [['ev>fn', 'every hour'], ['fn>job']],
        steps: [
          { text: 'EventBridge holds a schedule, like cron on a server. Here nobody has to run a server for it.', on: ['ev'] },
          { text: 'Each hour it starts the function.', on: ['ev', 'ev>fn', 'fn'] },
          { text: 'The job runs for a few seconds, 24 times a day. You pay for a few minutes, not for a day.', on: ['fn', 'fn>job', 'job'], tone: 'ok' },
        ],
      },
      {
        label: 'A request from the web',
        nodes: [
          { id: 'u', at: [0, 0.4], label: 'Browser', icon: 'screen' },
          { id: 'api', at: [1, 0.4], label: 'API Gateway', icon: 'door' },
          { id: 'fn', at: [2, 0.4], label: 'Lambda', icon: 'function' },
          { id: 'db', at: [3, 0.4], label: 'DynamoDB', icon: 'database' },
        ],
        edges: [['u>api'], ['api>fn'], ['fn>db']],
        steps: [
          { text: 'The browser calls a web address. API Gateway answers there.', on: ['u', 'u>api', 'api'] },
          { text: 'API Gateway starts the function and waits. This is a synchronous call.', on: ['api', 'api>fn', 'fn'] },
          { text: 'The function reads the table and returns the answer the same way.', on: ['fn', 'fn>db', 'db'] },
          { text: 'A thousand browsers at once start a thousand copies. You have not planned any of them.', on: ['u', 'api', 'fn', 'db', 'u>api', 'api>fn', 'fn>db'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const RefusedCalls = () => (
  <Flow
    try="The kitchen is full. Does the order come back? It depends on who sent it."
    choose="The caller"
    modes={[
      {
        label: 'Waits for the answer',
        nodes: [
          { id: 'u', at: [0, 0.4], label: 'User', icon: 'user' },
          { id: 'api', at: [1.5, 0.4], label: 'API Gateway', icon: 'door' },
          { id: 'fn', at: [3, 0.4], label: 'Lambda, full', icon: 'function' },
        ],
        edges: [['u>api'], ['api>fn', 'synchronous']],
        steps: [
          { text: 'API Gateway calls the function and holds the line. This is synchronous.', on: ['u', 'u>api', 'api', 'api>fn', 'fn'] },
          { text: 'No place is free. Lambda refuses with error 429, "too many requests".', on: ['api'], off: ['api>fn', 'fn'], tone: 'bad' },
          { text: 'The user gets an error as well, by default a 500 from API Gateway. Nobody tries again, unless the client does it.', on: ['api', 'u'], off: ['u>api'], tone: 'bad' },
        ],
      },
      {
        label: 'Drops it and leaves',
        nodes: [
          { id: 's3', at: [0, 0], label: 'S3 event', icon: 'bucket' },
          { id: 'q', at: [1.5, 0], label: 'Lambda\'s own\nqueue', icon: 'queue' },
          { id: 'fn', at: [3, 0], label: 'Lambda', icon: 'function' },
          { id: 'dlq', at: [1.5, 1.2], label: 'Dead-letter\nqueue', icon: 'box' },
        ],
        edges: [['s3>q', 'asynchronous'], ['q>fn', 'tries'], ['q>dlq', 'given up']],
        steps: [
          { text: 'S3 hands over the event and does not wait. Lambda puts it into an internal queue.', on: ['s3', 's3>q', 'q'] },
          { text: 'No place is free. The event stays in the queue. Nothing is lost.', on: ['q'], off: ['q>fn', 'fn'] },
          { text: 'Lambda tries again after 1 second, then after longer pauses of up to 5 minutes, for up to 6 hours.', on: ['q', 'q>fn', 'fn'], tone: 'ok' },
          { text: 'If it never works, the event goes to a dead-letter queue, if you have set one up. Without it, the event is thrown away.', on: ['q', 'q>dlq', 'dlq'], off: ['q>fn', 'fn'], tone: 'bad' },
        ],
      },
    ]}
  />
)

/** Two lanes: the request on its way in, the answer on its way back. */
const lane = (row: number, tag: string, first: string, second: string) => [
  { id: `v${tag}`, at: [0, row] as [number, number], label: 'Viewer', icon: 'user' },
  { id: `a${tag}`, at: [0.75, row] as [number, number], label: first, icon: 'function' },
  { id: `c${tag}`, at: [1.5, row] as [number, number], label: 'CloudFront', icon: 'globe' },
  { id: `b${tag}`, at: [2.25, row] as [number, number], label: second, icon: 'function' },
  { id: `o${tag}`, at: [3, row] as [number, number], label: 'Origin', icon: 'bucket' },
]
const EDGE_NODES = [...lane(0, '1', 'Viewer\nrequest', 'Origin\nrequest'), ...lane(1.25, '2', 'Viewer\nresponse', 'Origin\nresponse')]
const EDGE_LINES: [string, string?][] = [['v1>a1'], ['a1>c1'], ['c1>b1'], ['b1>o1'], ['o2>b2'], ['b2>c2'], ['c2>a2'], ['a2>v2']]
const IN_1 = ['v1', 'v1>a1', 'a1', 'a1>c1', 'c1']
const IN_2 = ['c1', 'c1>b1', 'b1', 'b1>o1', 'o1']
const BACK_1 = ['o2', 'o2>b2', 'b2', 'b2>c2', 'c2']
const BACK_2 = ['c2', 'c2>a2', 'a2', 'a2>v2', 'v2']
export const EdgePoints = () => (
  <Flow
    try="One lane goes in, the other one comes back. Where may your code stand?"
    choose="Your code is"
    modes={[
      {
        label: 'CloudFront Functions',
        nodes: EDGE_NODES,
        edges: EDGE_LINES,
        steps: [
          { text: 'A request comes in. Your small script changes it before CloudFront looks into the cache: a redirect, a header, a cleaner address.', on: IN_1 },
          { text: 'On the way back it can change the answer, for example add a security header.', on: BACK_2, tone: 'ok' },
          { text: 'On the origin side it cannot run at all. It also cannot read the body of a request.', on: ['a1', 'a2'], off: ['b1', 'b2'], tone: 'bad' },
        ],
      },
      {
        label: 'Lambda@Edge',
        nodes: EDGE_NODES,
        edges: EDGE_LINES,
        steps: [
          { text: 'It can stand at the same two points on the viewer side.', on: ['a1', 'a2'] },
          { text: 'It can also stand before the origin. Here it may call a service, use libraries and choose another origin.', on: IN_2 },
          { text: 'After the origin it can change the answer before it goes into the cache. The work is done once, not for each viewer.', on: BACK_1, tone: 'ok' },
        ],
      },
      {
        label: 'Answer is in the cache',
        nodes: EDGE_NODES,
        edges: EDGE_LINES,
        steps: [
          { text: 'A second viewer asks for the same file. The viewer request point runs again, for every single request.', on: IN_1 },
          { text: 'CloudFront has the file. The origin side is not used, so code there does not run and does not cost anything.', on: BACK_2, off: ['b1', 'b2'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const Walls = () => (
  <Flow
    try="From a function that cannot reach the database to one that can."
    choose="The function"
    modes={[
      {
        label: 'Outside the VPC',
        nodes: [
          { id: 'fn', at: [0.2, 0.5], label: 'Lambda', icon: 'function' },
          { id: 'web', at: [1, 0], label: 'Internet', icon: 'globe' },
          { id: 'dy', at: [1, 1.05], label: 'DynamoDB', icon: 'database' },
          { id: 'db', at: [2.8, 0.5], label: 'RDS, private', icon: 'database' },
        ],
        edges: [['fn>web'], ['fn>dy'], ['fn>db']],
        groups: [{ label: 'Your VPC', box: [2.2, 0, 1.75, 1.6] }],
        steps: [
          { text: 'By default a function runs in a network that belongs to AWS. The internet and DynamoDB are easy to reach.', on: ['fn', 'fn>web', 'web', 'fn>dy', 'dy'], tone: 'ok' },
          { text: 'Your private database is behind your wall. The call waits until it times out.', on: ['fn'], off: ['fn>db', 'db'], tone: 'bad' },
        ],
      },
      {
        label: 'Joined to the VPC',
        nodes: [
          { id: 'fn', at: [0.1, 0.5], label: 'Lambda', icon: 'function' },
          { id: 'eni', at: [1.5, 0.5], label: 'Network card\n(ENI)', icon: 'gate' },
          { id: 'db', at: [2.85, 0.5], label: 'RDS, private', icon: 'database' },
        ],
        edges: [['fn>eni'], ['eni>db', 'port 3306']],
        groups: [{ label: 'Your VPC', box: [1, 0, 2.95, 1.75] }],
        steps: [
          { text: 'You give the function a VPC, subnets and a security group. Lambda places a network card in your subnets.', on: ['fn', 'fn>eni', 'eni'] },
          { text: 'The security group of the database must let the function\'s group in. If you forget this, it still times out.', on: ['eni'], off: ['eni>db'], tone: 'bad' },
          { text: 'With the rule in place, the function reaches the private address. For the internet it now needs a NAT gateway.', on: ['fn', 'fn>eni', 'eni', 'eni>db', 'db'], tone: 'ok' },
        ],
      },
      {
        label: 'With RDS Proxy',
        nodes: [
          { id: 'a', at: [0.1, 0], label: 'Lambda', icon: 'function' },
          { id: 'b', at: [0.1, 1], label: '...and 800\nmore', icon: 'function' },
          { id: 'px', at: [1.5, 0.5], label: 'RDS Proxy', icon: 'shield' },
          { id: 'db', at: [2.85, 0], label: 'RDS main', icon: 'database' },
          { id: 'st', at: [2.85, 1], label: 'Standby', icon: 'database' },
        ],
        edges: [['a>px'], ['b>px'], ['px>db', 'few'], ['px>st']],
        groups: [{ label: 'Your VPC', box: [1, -0.2, 2.95, 2.2] }],
        steps: [
          { text: 'Hundreds of copies connect to the proxy. It asks each for its IAM identity and takes the password from Secrets Manager.', on: ['a', 'b', 'a>px', 'b>px', 'px'] },
          { text: 'The proxy uses only a few connections to the database and shares them.', on: ['px', 'px>db', 'db'], tone: 'ok' },
          { text: 'The main database fails. The proxy moves to the standby and keeps the callers connected. Failover is up to 66 percent shorter.', on: ['a', 'b', 'px', 'px>st', 'st'], off: ['px>db', 'db'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const AfterStream = () => (
  <Flow
    try="The strip is printed. Who reads it, and what do they do with it?"
    choose="The task"
    modes={[
      {
        label: 'Welcome email',
        nodes: [
          { id: 'app', at: [0, 0.4], label: 'App', icon: 'phone' },
          { id: 'db', at: [1, 0.4], label: 'DynamoDB', icon: 'database' },
          { id: 'fn', at: [2, 0.4], label: 'Lambda', icon: 'function' },
          { id: 'ses', at: [3, 0.4], label: 'SES', icon: 'mail' },
        ],
        edges: [['app>db', 'saves'], ['db>fn', 'stream'], ['fn>ses']],
        steps: [
          { text: 'The app saves a new user. It knows nothing about emails.', on: ['app', 'app>db', 'db'] },
          { text: 'The change appears in the stream. Lambda reads it within a second or so.', on: ['db', 'db>fn', 'fn'] },
          { text: 'The function sends the email through SES, the email service of AWS. The app did not wait and did not change.', on: ['fn', 'fn>ses', 'ses'], tone: 'ok' },
        ],
      },
      {
        label: 'Many readers, long history',
        nodes: [
          { id: 'db', at: [0, 0.5], label: 'DynamoDB', icon: 'database' },
          { id: 'k', at: [1, 0.5], label: 'Kinesis Data\nStreams', icon: 'stream' },
          { id: 'fh', at: [2, 0], label: 'Data Firehose', icon: 'truck' },
          { id: 'fl', at: [2, 1], label: 'Flink', icon: 'chart' },
          { id: 's3', at: [3, 0], label: 'S3', icon: 'bucket' },
          { id: 'al', at: [3, 1], label: 'Alarm', icon: 'bell' },
        ],
        edges: [['db>k'], ['k>fh'], ['k>fl'], ['fh>s3'], ['fl>al']],
        steps: [
          { text: 'DynamoDB can send its changes to a Kinesis data stream. It keeps them for up to a year.', on: ['db', 'db>k', 'k'] },
          { text: 'Data Firehose delivers all changes to S3 for the archive.', on: ['k', 'k>fh', 'fh', 'fh>s3', 's3'] },
          { text: 'A Flink application reads the same changes and looks for strange patterns. Readers do not disturb each other.', on: ['k', 'k>fl', 'fl', 'fl>al', 'al'], tone: 'ok' },
        ],
      },
    ]}
  />
)

const TWINS = [
  { id: 'eu', at: [0, 0] as [number, number], label: 'Users in\nEurope', icon: 'users' },
  { id: 'us', at: [0, 1.2] as [number, number], label: 'Users in\nthe USA', icon: 'users' },
  { id: 'a', at: [2, 0] as [number, number], label: 'Table, EU', icon: 'database' },
  { id: 'b', at: [2, 1.2] as [number, number], label: 'Table, US', icon: 'database' },
]
export const Twins = () => (
  <Flow
    try="Twin tables in two Regions. One picture shows their strength, the next their limit."
    choose="The day"
    modes={[
      {
        label: 'A Region fails',
        nodes: TWINS,
        edges: [['eu>a'], ['us>b'], ['a>b', 'copies'], ['eu>b']],
        steps: [
          { text: 'Everyone reads and writes nearby. Changes travel in both directions, usually in less than a second.', on: ['eu', 'eu>a', 'a', 'us', 'us>b', 'b', 'a>b'], tone: 'ok' },
          { text: 'The Region in Europe fails.', on: ['us', 'us>b', 'b'], off: ['a', 'eu>a', 'a>b'], tone: 'bad' },
          { text: 'Route 53 or the app sends the Europeans to the other Region. The table there already accepts writes. Nothing has to be restored.', on: ['eu', 'eu>b', 'us', 'us>b', 'b'], off: ['a'], tone: 'ok' },
        ],
      },
      {
        label: 'Somebody deletes too much',
        nodes: [...TWINS, { id: 'new', at: [3.1, 0] as [number, number], label: 'New table', icon: 'database' }],
        edges: [['eu>a'], ['us>b'], ['a>b', 'delete'], ['a>new', 'PITR']],
        steps: [
          { text: 'A script in Europe deletes 5,000 items by mistake.', on: ['eu', 'eu>a'], off: ['a'], tone: 'bad' },
          { text: 'The global table does its job and copies the deletion. Now both twins are wrong.', on: ['a>b'], off: ['a', 'b'], tone: 'bad' },
          { text: 'Point-in-time recovery restores the state of one minute earlier into a new table. From there you copy the items back.', on: ['a', 'a>new', 'new'], tone: 'ok' },
        ],
      },
      {
        label: 'The weekly report',
        nodes: [
          { id: 't', at: [0, 0.4], label: 'Table', icon: 'database' },
          { id: 's3', at: [1.5, 0.4], label: 'Files in S3', icon: 'bucket' },
          { id: 'at', at: [3, 0.4], label: 'Athena', icon: 'chart' },
        ],
        edges: [['t>s3', 'export'], ['s3>at', 'SQL']],
        steps: [
          { text: 'Point-in-time recovery is on. So the table can be exported as it was at any moment of the last 35 days.', on: ['t'] },
          { text: 'The export writes files to S3. It reads from the backup data, so shoppers notice nothing.', on: ['t', 't>s3', 's3'] },
          { text: 'Athena runs SQL over the files. To go the other way, an import from S3 always creates a new table.', on: ['s3', 's3>at', 'at'], tone: 'ok' },
        ],
      },
    ]}
  />
)

export const Designs = () => (
  <Flow
    try="Window, cook, rack. Watch which stalls are added when the question asks for more."
    choose="The project"
    modes={[
      {
        label: 'Notes app on the phone',
        nodes: [
          { id: 'p', at: [0, 0.6], label: 'Phone', icon: 'phone' },
          { id: 'co', at: [1, 0], label: 'Cognito', icon: 'badge' },
          { id: 'api', at: [1, 1.2], label: 'API Gateway', icon: 'door' },
          { id: 'fn', at: [2, 1.2], label: 'Lambda', icon: 'function' },
          { id: 'dax', at: [3, 0.6], label: 'DAX', icon: 'cache' },
          { id: 'db', at: [3, 1.75], label: 'DynamoDB', icon: 'database' },
          { id: 's3', at: [0, 1.75], label: 'S3', icon: 'bucket' },
        ],
        edges: [['p>co'], ['p>api'], ['api>fn'], ['fn>db'], ['fn>dax'], ['p>s3', 'upload']],
        steps: [
          { text: '"Users sign in." Cognito handles the login. No server, no password table.', on: ['p', 'p>co', 'co'] },
          { text: '"A serverless REST API." The app calls the window with its token, a function works, the table stores the notes.', on: ['p', 'p>api', 'api', 'api>fn', 'fn', 'fn>db', 'db'] },
          { text: '"Users save files in their own folder." The identity pool gives temporary rights, and the app uploads directly to S3. The files do not pass through Lambda.', on: ['p', 'p>co', 'co', 'p>s3', 's3'] },
          { text: '"Notes are read far more often than written." DAX keeps popular items hot. The API Gateway cache can answer even earlier.', on: ['api', 'fn', 'fn>dax', 'dax'], tone: 'ok' },
        ],
      },
      {
        label: 'World-wide travel magazine',
        nodes: [
          { id: 'r', at: [0, 0.5], label: 'Readers', icon: 'users' },
          { id: 'cf', at: [1, 0], label: 'CloudFront', icon: 'globe' },
          { id: 's3', at: [2, 0], label: 'S3, closed', icon: 'bucket' },
          { id: 'api', at: [1, 1], label: 'API Gateway', icon: 'door' },
          { id: 'fn', at: [2, 1], label: 'Lambda', icon: 'function' },
          { id: 'db', at: [3, 1], label: 'Global table', icon: 'database' },
          { id: 'ses', at: [3, 0], label: 'Lambda, SES', icon: 'mail' },
        ],
        edges: [['r>cf'], ['cf>s3', 'OAC'], ['r>api'], ['api>fn'], ['fn>db'], ['db>ses']],
        steps: [
          { text: '"Static pages, readers on all continents." The pages lie in S3, and CloudFront delivers them from nearby.', on: ['r', 'r>cf', 'cf', 'cf>s3', 's3'] },
          { text: '"Nobody may open the bucket directly." Origin access control and a bucket policy let only this distribution in.', on: ['cf', 'cf>s3', 's3'] },
          { text: '"Readers subscribe." A public API with Lambda writes to DynamoDB. A global table keeps this fast in every Region.', on: ['r', 'r>api', 'api', 'api>fn', 'fn', 'fn>db', 'db'] },
          { text: '"New subscribers get an email." The stream wakes a function, and SES sends the mail.', on: ['db', 'db>ses', 'ses'], tone: 'ok' },
        ],
      },
      {
        label: 'Click data, no code',
        nodes: [
          { id: 'w', at: [0, 0.4], label: 'Websites', icon: 'screen' },
          { id: 'api', at: [1, 0.4], label: 'API Gateway', icon: 'door' },
          { id: 'k', at: [2, 0.4], label: 'Kinesis', icon: 'stream' },
          { id: 's3', at: [3, 0.4], label: 'Firehose, S3', icon: 'bucket' },
        ],
        edges: [['w>api'], ['api>k'], ['k>s3']],
        steps: [
          { text: 'Partner websites send small events. API Gateway checks who they are and limits the rate.', on: ['w', 'w>api', 'api'] },
          { text: 'API Gateway writes into the Kinesis stream itself. This is an AWS service integration. There is no Lambda function here.', on: ['api', 'api>k', 'k'] },
          { text: 'Data Firehose reads the stream and saves files in S3. You have written no code at all.', on: ['k', 'k>s3', 's3'], tone: 'ok' },
        ],
      },
    ]}
  />
)

const APP = { id: 'app', at: [0, 0] as [number, number], label: 'App', icon: 'phone' }
export const Wristband = () => (
  <Flow
    try="The app wants two things: your notes from the API, and your photo in S3."
    choose="The company uses"
    modes={[
      {
        label: 'Only a user pool',
        nodes: [
          APP,
          { id: 'up', at: [0.8, 1.5], label: 'User pool', icon: 'badge' },
          { id: 'api', at: [3, 1.5], label: 'API Gateway', icon: 'door' },
          { id: 's3', at: [3, 0], label: 'S3', icon: 'bucket' },
        ],
        edges: [['app>up', 'login'], ['up>api', 'wristband'], ['app>s3', 'wristband']],
        steps: [
          { text: 'The user signs in with password and MFA. The user pool returns a token, the wristband.', on: ['app', 'app>up', 'up'] },
          { text: 'API Gateway checks the wristband with a Cognito authorizer and lets the call in.', on: ['up', 'up>api', 'api'], tone: 'ok' },
          { text: 'The app shows the wristband to S3. S3 accepts only AWS credentials. Access denied.', on: ['app'], off: ['app>s3', 's3'], tone: 'bad' },
        ],
      },
      {
        label: 'User pool and identity pool',
        nodes: [
          APP,
          { id: 'up', at: [0.8, 1.5], label: 'User pool', icon: 'badge' },
          { id: 'ip', at: [2.3, 1.5], label: 'Identity pool', icon: 'key' },
          { id: 's3', at: [3, 0], label: 'S3', icon: 'bucket' },
        ],
        edges: [['app>up', 'login'], ['up>ip', 'wristband'], ['ip>app', 'key'], ['app>s3', 'with the key']],
        steps: [
          { text: 'As before: sign in, get a wristband.', on: ['app', 'app>up', 'up'] },
          { text: 'The identity pool accepts the wristband. It asks STS for temporary credentials of an IAM role and hands them to the app. That is the key.', on: ['up', 'up>ip', 'ip', 'ip>app', 'app'] },
          { text: 'With the key, the app uploads directly to S3. The IAM policy allows only the folder with the user\'s own ID.', on: ['app', 'app>s3', 's3'], tone: 'ok' },
        ],
      },
      {
        label: 'Login with Google',
        nodes: [
          APP,
          { id: 'g', at: [0.8, 1.5], label: 'Google', icon: 'user' },
          { id: 'ip', at: [2.3, 1.5], label: 'Identity pool', icon: 'key' },
          { id: 'db', at: [3, 0], label: 'DynamoDB', icon: 'database' },
        ],
        edges: [['app>g', 'login'], ['g>ip', 'token'], ['ip>app', 'key'], ['app>db', 'with the key']],
        steps: [
          { text: 'The identity pool also trusts other logins: Google, Facebook, Apple or a company login (SAML).', on: ['app', 'app>g', 'g'] },
          { text: 'It exchanges the Google token for temporary AWS credentials.', on: ['g', 'g>ip', 'ip', 'ip>app', 'app'] },
          { text: 'The policy lets the user read only items whose partition key is their own ID. This is row-level security.', on: ['app', 'app>db', 'db'], tone: 'ok' },
        ],
      },
    ]}
  />
)
