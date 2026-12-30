import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { DatabaseRuleOut, DatabaseTree, DataShapes } from './visuals/Choose.tsx'
import { FeedTheDesk, FriendSteps, HalfAWord, SensorTime, WhoseCopy } from './visuals/Special.tsx'
import { QueryTool, RedshiftPaths, RowOrColumn, ScanBill } from './visuals/Warehouse.tsx'
import { Bookmarks, CrewOnSpot, GluePaths, KinesisOrKafka, LakeGate, Pipeline, ShareCharts } from './visuals/Workshop.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    choose: [DataShapes, DatabaseTree, DatabaseRuleOut],
    compatible: WhoseCopy,
    neptune: FriendSteps,
    timestream: SensorTime,
    opensearch: [HalfAWord, FeedTheDesk],
    redshift: [RowOrColumn, RedshiftPaths],
    athena: [ScanBill, QueryTool],
    glue: [GluePaths, Bookmarks],
    emr: CrewOnSpot,
    lake: LakeGate,
    stream: [Pipeline, KinesisOrKafka],
    quicksight: ShareCharts,
  },
} satisfies ModuleParts
