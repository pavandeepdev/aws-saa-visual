import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { FailureLab } from './visuals/Failure.tsx'
import { AuroraOrRds, Desks, RegionDown, ReplicaOrStandby, ReportPath, SessionPath, WhereToRun, WhichEngine, WhoDoesIt } from './visuals/Kits.tsx'
import { CacheLab, ClonePages, EncryptOrder, FoldingChairs, GrowingShelf, Leaderboard, ReadLoad, SixCopies, TicketQueue, TimeMachine } from './visuals/Labs.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    rds: [WhoDoesIt, GrowingShelf, WhereToRun],
    replicas: [ReadLoad, ReportPath],
    multiaz: [FailureLab, ReplicaOrStandby],
    backups: [TimeMachine, ClonePages],
    security: EncryptOrder,
    proxy: TicketQueue,
    aurora: [SixCopies, AuroraOrRds],
    endpoints: Desks,
    serverless: FoldingChairs,
    global: RegionDown,
    cache: [CacheLab, SessionPath],
    engines: [Leaderboard, WhichEngine],
  },
} satisfies ModuleParts
