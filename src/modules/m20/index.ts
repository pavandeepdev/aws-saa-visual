import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { ShieldLab, VaultLab } from './visuals/Backup.tsx'
import { BlockLab, WhichDoor } from './visuals/Block.tsx'
import { CacheLayers, OldPrice } from './visuals/Cache.tsx'
import { CopyTool, TransferRace } from './visuals/Data.tsx'
import { EngineMatch, LagLab } from './visuals/Engines.tsx'
import { HpcBuild, HpcSort } from './visuals/Hpc.tsx'
import { RetryLab } from './visuals/Retry.tsx'
import { NumberSort, SpareHomes, TimelineLab } from './visuals/Recovery.tsx'
import { WhatStays } from './visuals/Standby.tsx'
import { DrsTrip, EventTrips, FailoverTrip, HelmetTrip, IntoAurora, LiftTrip, MoveSort, PumpTrip, ToolSort } from './visuals/Trips.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    rpo: [TimelineLab, NumberSort],
    strategies: [SpareHomes, FailoverTrip],
    dms: [EngineMatch, PumpTrip],
    aurora: [LagLab, IntoAurora],
    transfer: [TransferRace, CopyTool],
    move: [LiftTrip, MoveSort],
    drs: [DrsTrip, ToolSort],
    backup: [VaultLab, ShieldLab],
    events: [EventTrips, RetryLab],
    cache: [CacheLayers, OldPrice],
    block: [BlockLab, WhichDoor],
    standby: [HelmetTrip, WhatStays],
    hpc: [HpcBuild, HpcSort],
  },
} satisfies ModuleParts
