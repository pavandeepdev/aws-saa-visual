import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { FirstStart, Lifecycle, LoadTheVehicle, NumberPlate } from './visuals/Choosing.tsx'
import { GroupAsSource, KnockAtTheGate, VisitorList, WhichLogin } from './visuals/Guard.tsx'
import { FillTheTransporter, LookInside, ReservedBays, WhichHardware } from './visuals/Hardware.tsx'
import { CostSimulator, EndSpot, HourlyPromise, LeasePrices, SpotRide, TaxiMeter, WhichDeal, WhichLease, WhichPromise } from './visuals/Paying.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    ec2: Lifecycle,
    types: [NumberPlate, LoadTheVehicle],
    userdata: FirstStart,
    sg: [VisitorList, GroupAsSource],
    ports: [KnockAtTheGate, WhichLogin],
    ondemand: [TaxiMeter, CostSimulator],
    reserved: [LeasePrices, WhichLease],
    savings: [HourlyPromise, WhichPromise],
    spot: [SpotRide, EndSpot],
    fleet: FillTheTransporter,
    dedicated: [LookInside, WhichHardware],
    capacity: [ReservedBays, WhichDeal],
  },
} satisfies ModuleParts
