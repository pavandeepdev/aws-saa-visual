import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { AliasTargets, FastOrNear, Lookup, PhoneLine, ShopOrDesk, SpareTrain, WhichCheck, WhichPolicy, WhichRecord } from './visuals/Kits.tsx'
import { BorderLab, FailoverClock, Inspectors, NameParts, RecordBuilder, TimetableLab, TrackSwitch, TwoBoards } from './visuals/Labs.tsx'
import { AllPolicies, ManyAnswers, Stopwatch } from './visuals/Simulators.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    dns: [Lookup, NameParts],
    registrar: ShopOrDesk,
    records: WhichRecord,
    zones: TwoBoards,
    ttl: TimetableLab,
    alias: [RecordBuilder, AliasTargets],
    weighted: [TrackSwitch, ManyAnswers],
    health: [Inspectors, WhichCheck],
    failover: [SpareTrain, FailoverClock],
    latency: [Stopwatch, FastOrNear],
    geo: [AllPolicies, BorderLab, WhichPolicy],
    hybrid: PhoneLine,
  },
} satisfies ModuleParts
