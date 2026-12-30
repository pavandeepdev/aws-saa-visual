import { Sorter } from '../../../engine/kit/index.ts'

const ITEMS = [
  { name: 'IAM', does: 'decides who can do what', bin: 'airship', why: 'One list of users for the whole account.' },
  { name: 'EC2', does: 'rents you servers', bin: 'city', why: 'A server stands in a real building, so it has a Region.' },
  { name: 'CloudFront', does: 'delivers content from edge locations', bin: 'airship', why: 'Edge locations are spread over the world.' },
  { name: 'Lambda', does: 'runs code without servers to manage', bin: 'city', why: 'The code runs in the Region where you created it.' },
  { name: 'Route 53', does: 'turns website names into addresses', bin: 'airship', why: 'A website name must work from anywhere.' },
  { name: 'S3', does: 'stores files', bin: 'city', why: 'The trap. The console lists all buckets together, but each bucket lives in one Region.' },
  { name: 'WAF', does: 'blocks bad web traffic', bin: 'airship', why: 'Global when it guards CloudFront. Expert detail: for a load balancer it is regional.' },
  { name: 'Rekognition', does: 'recognises things in images', bin: 'city', why: 'You call it in a Region, and not every Region has it.' },
]

export const GlobalSort = () => (
  <Sorter
    try="Where does each service belong? Put it on the airship or in the city."
    items={ITEMS}
    bins={[
      { id: 'airship', label: 'Airship', hint: 'Global: set up once, works everywhere' },
      { id: 'city', label: 'City', hint: 'Regional: exists where you created it' },
    ]}
  />
)
