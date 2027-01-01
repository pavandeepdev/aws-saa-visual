import type { ModuleMeta } from '../engine/types.ts'

const list: Omit<ModuleMeta, 'id' | 'number'>[] = [
  { title: 'AWS basics and IAM', place: 'City centre', icon: 'building', topics: 9, intro: 'Regions, Availability Zones, users, policies and roles.' },
  { title: 'EC2 basics', place: 'Rental garage', icon: 'server', topics: 12, intro: 'Rented servers: which type, which firewall rules and which way to pay.' },
  { title: 'EC2 networking and storage', place: 'Parking and lockers', icon: 'disk', topics: 12, intro: 'IP addresses, placement groups, EBS, instance store, AMI and EFS.' },
  { title: 'Load balancing and Auto Scaling', place: 'Busy restaurant', icon: 'balancer', topics: 12, intro: 'Spread visitors over servers, and add servers when it gets busy.' },
  { title: 'RDS, Aurora and ElastiCache', place: 'City library', icon: 'database', topics: 12, intro: 'Managed databases, copies for reading, standbys for failure, and caches.' },
  { title: 'Route 53', place: 'Railway station', icon: 'signpost', topics: 12, intro: 'How names become addresses, and how to route people to the best one.' },
  { title: 'Classic architectures', place: 'A shop that grows', icon: 'shop', topics: 12, intro: 'Take one small website and make it big, step by step.' },
  { title: 'Amazon S3', place: 'Warehouse', icon: 'bucket', topics: 12, intro: 'Object storage, storage classes, lifecycle rules, replication and speed.' },
  { title: 'S3 security', place: 'Bank vault', icon: 'lock', topics: 12, intro: 'Encryption, access, locks, signed links and access points.' },
  { title: 'CloudFront and storage extras', place: 'Delivery depot', icon: 'truck', topics: 12, intro: 'Fast global delivery, moving big data, FSx and Storage Gateway.' },
  { title: 'Messaging and decoupling', place: 'Parcel sorting centre', icon: 'queue', topics: 12, intro: 'SQS, SNS, Kinesis and MQ: let parts of a system work without waiting.' },
  { title: 'Containers', place: 'Container port', icon: 'container', topics: 12, intro: 'Docker, ECS, Fargate, ECR and EKS.' },
  { title: 'Serverless', place: 'Pop-up food market', icon: 'function', topics: 12, intro: 'Lambda, DynamoDB, API Gateway, Step Functions and Cognito.' },
  { title: 'Databases and analytics', place: 'Museum of data', icon: 'chart', topics: 12, intro: 'Pick the right database, then ask questions of large data.' },
  { title: 'Machine learning services', place: 'Robot workshop', icon: 'robot', topics: 11, intro: 'Know each robot by the one job it does.' },
  { title: 'Monitoring and audit', place: 'Control room', icon: 'eye', topics: 12, intro: 'CloudWatch, EventBridge, CloudTrail and Config.' },
  { title: 'Identity at scale', place: 'City hall', icon: 'org', topics: 12, intro: 'Organizations, SCPs, policy conditions, Identity Center and Control Tower.' },
  { title: 'Encryption and protection', place: 'Castle', icon: 'shield', topics: 13, intro: 'KMS, secrets, certificates, WAF, Shield and the threat finders.' },
  { title: 'VPC networking', place: 'Walled neighbourhood', icon: 'gate', topics: 14, intro: 'Subnets, gateways, firewalls, endpoints, peering, VPN and Direct Connect.' },
  { title: 'Disaster recovery and migration', place: 'Fire station', icon: 'bell', topics: 13, intro: 'RPO and RTO, four recovery plans, database moves and larger designs.' },
  { title: 'Other services and exam plan', place: 'Builders\' yard and exam hall', icon: 'gear', topics: 13, intro: 'CloudFormation, Systems Manager, cost tools, Well-Architected and exam day.' },
]

export const catalog: ModuleMeta[] = list.map((m, i) => ({ ...m, id: `m${String(i + 1).padStart(2, '0')}`, number: i + 1 }))
