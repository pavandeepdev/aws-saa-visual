import { Chooser, RuleOut, Sorter } from '../../../engine/kit/index.ts'

export const ToolSort = () => (
  <Sorter
    try="Which tool do you take out of the box?"
    items={[
      { name: 'Look at a file on one server', bin: 'session', why: 'You want to type and look around. That is a session.' },
      { name: 'Install a program on 300 servers now', bin: 'run', why: 'One command, many servers.' },
      { name: 'Which servers lack a security update?', bin: 'patch', why: 'Patch Manager scans and reports compliance.' },
      { name: 'Make an AMI, then restart the server', bin: 'auto', why: 'Several steps on AWS resources: a runbook.' },
      { name: 'A command line without port 22', bin: 'session', why: 'The agent calls out, so no port is open.' },
      { name: 'Repair what AWS Config has found', bin: 'auto', why: 'Config starts an Automation runbook as remediation.' },
      { name: 'The same script on all servers with the tag "web"', bin: 'run', why: 'A tag selects the targets.' },
      { name: 'Approve updates seven days after release', bin: 'patch', why: 'That is a rule in the patch baseline.' },
    ]}
    bins={[
      { id: 'session', label: 'Session Manager', hint: 'One server, a command line' },
      { id: 'run', label: 'Run Command', hint: 'One command, many servers' },
      { id: 'patch', label: 'Patch Manager', hint: 'Updates' },
      { id: 'auto', label: 'Automation', hint: 'A list of steps' },
    ]}
  />
)

export const MoneyTool = () => (
  <Sorter
    try="What in the office helps here?"
    items={[
      { name: 'Which service cost most in March?', bin: 'explorer', why: 'Look at the chart.' },
      { name: 'Tell me at 80% of 1,000 dollars', bin: 'budgets', why: 'You name an amount, so it is a line.' },
      { name: 'Spending jumped, but nobody set a limit', bin: 'anomaly', why: 'It learns what is normal by itself.' },
      { name: 'Test servers run only in office hours', bin: 'scheduler', why: 'On and off on a schedule.' },
      { name: 'What will we spend next year?', bin: 'explorer', why: 'The forecast reaches 18 months.' },
      { name: 'Stop EC2 instances when the money is used up', bin: 'budgets', why: 'A budget can carry out an action, not only warn.' },
      { name: 'Which Savings Plan fits our use?', bin: 'explorer', why: 'It calculates the recommendation from past use.' },
      { name: 'Warn me and name the cause', bin: 'anomaly', why: 'The report includes the root cause.' },
    ]}
    bins={[
      { id: 'explorer', label: 'Cost Explorer', hint: 'Chart' },
      { id: 'budgets', label: 'AWS Budgets', hint: 'Red line' },
      { id: 'anomaly', label: 'Anomaly Detection', hint: 'Smoke alarm' },
      { id: 'scheduler', label: 'Instance Scheduler', hint: 'Light switch' },
    ]}
  />
)

export const WhereToRun = () => (
  <RuleOut
    try="Switch on what the question asks for. Where must the servers stand?"
    needs={[
      { id: 'home', label: 'Data stays in our building', on: true },
      { id: 'ec2', label: 'EC2 and RDS as in the cloud' },
      { id: 'house', label: 'No hardware in our rooms' },
      { id: 'city', label: 'Under 10 ms for one large city' },
      { id: 'phone', label: 'Inside the 5G network' },
    ]}
    options={[
      { name: 'Region', note: 'The normal place, a group of AWS data centers', fails: { home: 'the data is in a building of AWS', city: 'the city may be far away', phone: 'outside of the mobile network' } },
      { name: 'Local Zone', note: 'A small AWS site near a large city', fails: { home: 'the data is in a building of AWS', phone: 'near the city, but outside of the mobile network' } },
      { name: 'Wavelength Zone', note: 'AWS servers at a mobile company', fails: { home: 'the data is at the mobile company', city: 'only for users of this one network', ec2: 'EC2 yes, but not RDS' } },
      { name: 'Outposts', note: 'An AWS cabinet in your own data center', fails: { house: 'the cabinet stands in your building', city: 'fast for your own building, not for a city', phone: 'not part of the mobile network' } },
      { name: 'ECS or EKS Anywhere', note: 'Containers on servers you already own', fails: { ec2: 'only containers, no EC2 or RDS', house: 'you bring your own servers', city: 'it runs where your servers stand', phone: 'not part of the mobile network' } },
    ]}
  />
)

export const RackDuty = () => (
  <Sorter
    try="The cabinet stands in your building. Who does what?"
    items={[
      { name: 'Deliver and install the cabinet', bin: 'aws', why: 'AWS brings it ready to use.' },
      { name: 'Lock the room', bin: 'you', why: 'The physical safety is your job. This is the point to remember.' },
      { name: 'Replace a broken server', bin: 'aws', why: 'The hardware belongs to AWS.' },
      { name: 'Power and cooling', bin: 'you', why: 'It is your building.' },
      { name: 'Update the system software of the cabinet', bin: 'aws', why: 'It is a managed service.' },
      { name: 'The network line to the Region', bin: 'you', why: 'You provide the connection for the service link.' },
    ]}
    bins={[
      { id: 'aws', label: 'AWS', hint: 'Owns the cabinet' },
      { id: 'you', label: 'You', hint: 'Own the building' },
    ]}
  />
)

export const MailSort = () => (
  <Sorter
    try="Post, alarm bell or advertising agency?"
    items={[
      { name: 'Order confirmation with a logo', bin: 'ses', why: 'A designed mail to a customer.' },
      { name: 'Tell the team that a server is down', bin: 'sns', why: 'A short alert to people who subscribed.' },
      { name: 'SMS campaign for customers under 30', bin: 'pin', why: 'A segment and a campaign.' },
      { name: 'A program that only speaks SMTP', bin: 'ses', why: 'SES has an SMTP interface.' },
      { name: 'One event for a queue, a function and an email', bin: 'sns', why: 'One message, many receivers.' },
      { name: 'Customers answer YES by SMS', bin: 'pin', why: 'Two-way messages.' },
      { name: 'Receive email and store it in S3', bin: 'ses', why: 'SES works in both directions.' },
    ]}
    bins={[
      { id: 'ses', label: 'SES', hint: 'The post' },
      { id: 'sns', label: 'SNS', hint: 'The alarm bell' },
      { id: 'pin', label: 'Pinpoint', hint: 'The advertising' },
    ]}
  />
)

export const NameSort = () => (
  <Sorter
    try="Three names that are easy to mix up."
    items={[
      { name: 'Zendesk tickets into Redshift, every hour', bin: 'flow', why: 'A SaaS app as the source.' },
      { name: 'Login and hosting for a React app', bin: 'amp', why: 'A kit for a whole app.' },
      { name: 'Copy a Windows file share to S3', bin: 'sync', why: 'Files between storage systems.' },
      { name: 'Salesforce records to S3 without code', bin: 'flow', why: 'The classic AppFlow case.' },
      { name: 'Publish each Git branch as a website', bin: 'amp', why: 'Amplify Hosting does this.' },
      { name: 'Move 50 TB from an NFS server over a private line', bin: 'sync', why: 'DataSync copies, checks and encrypts files.' },
    ]}
    bins={[
      { id: 'flow', label: 'AppFlow', hint: 'Pipe from SaaS apps' },
      { id: 'amp', label: 'Amplify', hint: 'Kit for apps' },
      { id: 'sync', label: 'DataSync', hint: 'Copies files' },
    ]}
  />
)

export const WhoTells = () => (
  <Sorter
    try="Who gives this advice?"
    items={[
      { name: 'You have used 90% of a service limit', bin: 'ta', why: 'Service limits are one of its six groups.' },
      { name: 'A report on six pillars before the launch', bin: 'wa', why: 'You answer questions, it lists the risks.' },
      { name: 'This m5.2xlarge could be an m5.large', bin: 'co', why: 'It studies the real use and names a size.' },
      { name: 'How was this security group set last Tuesday?', bin: 'cfg', why: 'Config keeps the history.' },
      { name: 'A load balancer has no visitors', bin: 'ta', why: 'A cost check.' },
      { name: 'Every disk must be encrypted. Which are not?', bin: 'cfg', why: 'A rule of your own, checked all the time.' },
      { name: 'A Lambda function has too much memory', bin: 'co', why: 'It also covers functions and disks.' },
    ]}
    bins={[
      { id: 'ta', label: 'Trusted Advisor', hint: 'Scans the account' },
      { id: 'wa', label: 'Well-Architected Tool', hint: 'Asks about the design' },
      { id: 'co', label: 'Compute Optimizer', hint: 'Right size' },
      { id: 'cfg', label: 'AWS Config', hint: 'History and rules' },
    ]}
  />
)

export const BagSort = () => (
  <Sorter
    try="Pack for the exam day."
    items={[
      { name: 'Ask for 30 extra minutes', bin: 'before', why: 'It must be approved before you book the date.' },
      { name: 'Compare the name in your account with your ID', bin: 'before', why: 'They must match exactly. If not, you are sent home.' },
      { name: 'Test your computer and camera at home', bin: 'before', why: 'If the check fails on the day, the fee is lost.' },
      { name: 'ID with a photo', bin: 'day', why: 'A test center asks for a second document as well.' },
      { name: 'Phone and watch', bin: 'out', why: 'Not allowed, at home as well as in the test center.' },
      { name: 'Paper and your own notes', bin: 'out', why: 'At home a whiteboard on the screen replaces the paper.' },
      { name: 'Be there 30 minutes early', bin: 'day', why: 'Check-in with photos and ID takes time.' },
    ]}
    bins={[
      { id: 'before', label: 'Weeks before', hint: 'Prepare' },
      { id: 'day', label: 'On the day', hint: 'Bring or do' },
      { id: 'out', label: 'Not allowed', hint: 'Stays outside' },
    ]}
  />
)

export const Signals = () => (
  <Sorter
    try="You read these words in a question. What does the company really want?"
    items={[
      { name: '"without managing servers"', bin: 'work', why: 'Look for serverless or fully managed.' },
      { name: '"even if an Availability Zone fails"', bin: 'alive', why: 'Two zones or more: Multi-AZ, Auto Scaling across zones.' },
      { name: '"the job can be interrupted"', bin: 'cost', why: 'This allows Spot Instances, the cheapest servers.' },
      { name: '"single-digit milliseconds"', bin: 'fast', why: 'DynamoDB, a cache, or a place close to the user.' },
      { name: '"least operational overhead"', bin: 'work', why: 'The option where AWS does the daily work.' },
      { name: '"rarely accessed"', bin: 'cost', why: 'A colder storage class.' },
      { name: '"users on other continents complain"', bin: 'fast', why: 'CloudFront, Global Accelerator or a copy nearby.' },
      { name: '"no message may be lost"', bin: 'alive', why: 'Store it in between, for example in SQS.' },
    ]}
    bins={[
      { id: 'cost', label: 'Low cost', hint: 'Pay less' },
      { id: 'work', label: 'Little work', hint: 'AWS runs it' },
      { id: 'fast', label: 'Speed', hint: 'Closer or in memory' },
      { id: 'alive', label: 'Safety', hint: 'Survives a failure' },
    ]}
  />
)

export const TieBreak = () => (
  <Chooser
    try="Two answers are left. Use this path until one falls."
    start="word"
    tree={{
      word: { ask: 'Read the question again. Does one of the two break a word in it?', options: [{ label: 'Yes, now I see it', go: 'take' }, { label: 'No, both would work', go: 'last' }] },
      last: { ask: 'What does the last sentence ask for?', options: [{ label: 'Least operational overhead', go: 'managed' }, { label: 'Most cost-effective', go: 'cheap' }, { label: 'Highly available or resilient', go: 'zones' }, { label: 'Best performance', go: 'near' }, { label: 'None of these', go: 'simple' }] },
      take: { answer: 'Take the other one', why: 'One broken need is enough. It does not matter how good the rest sounds.', clue: 'must, only, without, within' },
      managed: { answer: 'Take the more managed one', why: 'Built-in feature first, then serverless, then managed service, last your own scripts on EC2.', clue: 'RDS instead of a database on EC2, Fargate instead of servers' },
      cheap: { answer: 'Take the one that costs nothing when idle', why: 'Pay per use, a colder class, Spot, or a gateway endpoint instead of a NAT gateway. But only if it meets every need.', clue: 'Lambda, Spot, S3 lifecycle, gateway endpoint' },
      zones: { answer: 'Take the one in more zones', why: 'Several zones beat one zone. A second Region is only needed when the text speaks of a Region that fails.', clue: 'Multi-AZ, Auto Scaling across zones' },
      near: { answer: 'Take the one that is closer or in memory', why: 'CloudFront, a cache, a read replica near the users.', clue: 'ElastiCache, DAX, CloudFront' },
      simple: { answer: 'Take the simpler one, flag it, go on', why: 'When nothing else decides, fewer parts are the better guess. Perhaps a later question will help you.', clue: 'one service instead of a chain of four' },
    }}
  />
)
