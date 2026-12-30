import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { Conveyor } from './visuals/Conveyor.tsx'
import { Cost } from './visuals/Cost.tsx'
import { Gate } from './visuals/Gate.tsx'
import { Keys } from './visuals/Keys.tsx'
import { BucketNames, ClassBars, ClassChooser, CrrSrr, Downhill, Events, Replicate, SpeedChooser, Tools, Website, WhichPolicy } from './visuals/Kit.tsx'
import { Requester } from './visuals/Requester.tsx'
import { Robot } from './visuals/Robot.tsx'
import { Parts, Prefixes } from './visuals/Speed.tsx'
import { Versions } from './visuals/Versions.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    buckets: [Keys, BucketNames],
    access: [Gate, WhichPolicy],
    website: Website,
    versioning: Versions,
    replication: [Replicate, CrrSrr],
    events: Events,
    classes: [ClassBars, ClassChooser, Cost],
    tiering: Robot,
    lifecycle: [Conveyor, Downhill],
    requester: Requester,
    speed: [Parts, Prefixes, SpeedChooser],
    ops: Tools,
  },
} satisfies ModuleParts
