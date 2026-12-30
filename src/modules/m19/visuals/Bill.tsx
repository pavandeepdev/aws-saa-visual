import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'

/** Sample prices for US Regions: price per GB, plus a fixed price per month. */
const TRIPS = {
  servers: {
    label: 'Server to server',
    ways: [
      { name: 'Same AZ, private address', gb: 0, fixed: 0, tip: 'Free, but one AZ is not highly available.' },
      { name: 'Other AZ, private address', gb: 0.01, fixed: 0, tip: 'The normal price of high availability.' },
      { name: 'Public or Elastic IP address', gb: 0.02, fixed: 0, tip: 'Same two servers, twice the price. Use private addresses.' },
      { name: 'Other Region', gb: 0.02, fixed: 0, tip: 'Only for disaster recovery or distant users.' },
    ],
  },
  storage: {
    label: 'Private server to S3',
    ways: [
      { name: 'Through a NAT gateway', gb: 0.045, fixed: 0.045 * 730, tip: 'An hourly price and a price for each GB.' },
      { name: 'Interface endpoint', gb: 0.01, fixed: 0.01 * 730, tip: 'Private, and works from the office too. One AZ in this sample.' },
      { name: 'Gateway endpoint', gb: 0, fixed: 0, tip: 'Free. The exam answer for S3 and DynamoDB inside a VPC.' },
    ],
  },
  users: {
    label: 'S3 to users',
    ways: [
      { name: 'S3 straight to the internet', gb: 0.09, fixed: 0, tip: 'Every download is paid in full.' },
      { name: 'S3 with Transfer Acceleration', gb: 0.13, fixed: 0, tip: 'Faster over long distances, for an extra fee.' },
      { name: 'S3 through CloudFront', gb: 0.085, fixed: 0, tip: 'S3 to CloudFront is free. Cached copies also save requests.' },
    ],
  },
} as const
const money = (v: number) => `$${v.toLocaleString('en', { maximumFractionDigits: v < 10 ? 2 : 0 })}`

export function TransferBill() {
  const [trip, setTrip] = useState<keyof typeof TRIPS>('servers')
  const [tb, setTb] = useState(5)
  const ways = TRIPS[trip].ways.map((w) => ({ ...w, cost: w.fixed + w.gb * tb * 1000 }))
  const top = Math.max(...ways.map((w) => w.cost))
  const low = Math.min(...ways.map((w) => w.cost))
  return (
    <>
      <p className="try">Choose a trip and move the slider. Which way keeps the toll low?</p>
      <Choice label="Trip" value={trip} onChange={setTrip} options={(Object.keys(TRIPS) as (keyof typeof TRIPS)[]).map((value) => ({ value, label: TRIPS[value].label }))} />
      <label className="slider">
        <span>{tb} TB in a month</span>
        <input id="bill-tb" type="range" min="1" max="50" value={tb} onChange={(e) => setTb(Number(e.target.value))} />
      </label>
      <ul className="hbars" aria-live="polite">
        {ways.map((w) => (
          <li key={w.name}>
            <span><b>{w.name}</b> {money(w.cost)}{w.cost === low ? ', cheapest' : ''}</span>
            <div className="track"><div style={{ width: `${(w.cost / top) * 100}%` }} /></div>
            <small>{w.tip}</small>
          </li>
        ))}
      </ul>
      <p className="note">Sample prices per GB for US Regions, simplified for the exam. Learn the order, not the numbers.</p>
    </>
  )
}
