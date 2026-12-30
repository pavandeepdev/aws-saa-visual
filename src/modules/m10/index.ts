import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { Anycast } from './visuals/Anycast.tsx'
import { EdgeCache } from './visuals/EdgeCache.tsx'
import { GeoGate } from './visuals/GeoGate.tsx'
import { AtTheMine, BackDoor, CdnOrCopy, FourGarages, HowToMove, Lanes, Motorway, OldCounter, Protocols, ShopOrRoad, ThreeFamilies, ToGlacier, WhichGateway, WhichOrigin, WhichStorage, WithAgent } from './visuals/Kit.tsx'
import { Race } from './visuals/Race.tsx'
import { Scratch } from './visuals/Scratch.tsx'
import { Shelf } from './visuals/Shelf.tsx'
import { SyncClock } from './visuals/SyncClock.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    cdn: [EdgeCache, CdnOrCopy],
    origins: [BackDoor, WhichOrigin],
    geo: GeoGate,
    invalidation: Shelf,
    ga: [Motorway, Anycast, ShopOrRoad],
    snowball: [Race, ToGlacier],
    edge: AtTheMine,
    fsx: [FourGarages, Scratch],
    gateway: [Lanes, WhichGateway],
    transfer: [OldCounter, Protocols],
    datasync: [SyncClock, WithAgent, HowToMove],
    compare: [ThreeFamilies, WhichStorage],
  },
} satisfies ModuleParts
