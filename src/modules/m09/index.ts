import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { Cors } from './visuals/Cors.tsx'
import { Branches, Counters, EncryptChooser, KeyRules, KmsPath, NeedsCode, Origins, ShareChooser, WhichLock } from './visuals/Kit.tsx'
import { KmsLoad } from './visuals/KmsLoad.tsx'
import { Loop } from './visuals/Loop.tsx'
import { Pass } from './visuals/Pass.tsx'
import { Redact } from './visuals/Redact.tsx'
import { TimeLock } from './visuals/TimeLock.tsx'
import { VanCheck } from './visuals/VanCheck.tsx'
import { WhoHolds } from './visuals/WhoHolds.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    sse: [WhoHolds, EncryptChooser],
    kms: [KmsPath, KmsLoad],
    own: KeyRules,
    force: VanCheck,
    cors: [Cors, Origins],
    mfa: NeedsCode,
    logs: Loop,
    presigned: [Pass, ShareChooser],
    lock: [TimeLock, WhichLock],
    points: Counters,
    mrap: Branches,
    olambda: Redact,
  },
} satisfies ModuleParts
