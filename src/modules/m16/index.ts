import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { BridgeWays, EventKinds, InspectAndRepair, OddBurst, PhotoAlbum, PlugIt, RewindTuesday, TapeShelf, WatchTrailConfig, WhoDidIt } from './visuals/Record.tsx'
import { AgentOrNot, HiddenPeak, InsideTheBox, LogQuestion, LogRoads, OrderGauge, PickALens, SetTheLine, TwoIntoOne, WhichLayer } from './visuals/Watch.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    metrics: [HiddenPeak, OrderGauge],
    agent: [InsideTheBox, AgentOrNot],
    logs: [LogRoads, LogQuestion],
    alarms: [SetTheLine, TwoIntoOne],
    recovery: WhichLayer,
    lenses: PickALens,
    eventbridge: [PlugIt, BridgeWays],
    replay: RewindTuesday,
    trail: [WhoDidIt, EventKinds],
    retention: [TapeShelf, OddBurst],
    config: [PhotoAlbum, WatchTrailConfig],
    fix: InspectAndRepair,
  },
} satisfies ModuleParts
