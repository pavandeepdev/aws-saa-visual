import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { OneBill, OrgTree, TagCheck } from './visuals/Accounts.tsx'
import { ConditionLab } from './visuals/ConditionLab.tsx'
import { AccessLogin, DirectoryPaths, GuardrailFlow, ManyAccounts, UniformOrList } from './visuals/Flows.tsx'
import { Corridor, Fence, ReadPolicy } from './visuals/Gates.tsx'
import { ArnMatch, PermissionSets } from './visuals/People.tsx'
import { DirectoryChooser, EventTargets, GuardrailSort, WhichCondition } from './visuals/Pick.tsx'
import { ListStrategy, ScpTree } from './visuals/ScpTree.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    org: [OrgTree, ManyAccounts],
    billing: OneBill,
    scp: [ScpTree, ListStrategy],
    tags: TagCheck,
    tower: [GuardrailFlow, GuardrailSort],
    conditions: [ConditionLab, WhichCondition],
    s3arn: ArnMatch,
    cross: [UniformOrList, EventTargets],
    boundary: Fence,
    evaluation: [Corridor, ReadPolicy],
    sso: [PermissionSets, AccessLogin],
    directory: [DirectoryPaths, DirectoryChooser],
  },
} satisfies ModuleParts
