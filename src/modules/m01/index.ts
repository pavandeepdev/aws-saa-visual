import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { Capacity } from './visuals/Capacity.tsx'
import { Places } from './visuals/Places.tsx'
import { ChooseRegion } from './visuals/ChooseRegion.tsx'
import { GlobalSort } from './visuals/GlobalSort.tsx'
import { Staff } from './visuals/Staff.tsx'
import { PolicyLab } from './visuals/PolicyLab.tsx'
import { RolePath } from './visuals/RolePath.tsx'
import { Doors } from './visuals/Doors.tsx'
import { BucketOrFiles } from './visuals/Arn.tsx'
import { EdgeTrip, MasterKey, VisitorBadge, WhoNeedsAccess } from './visuals/More.tsx'
import { Audit } from './visuals/Audit.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    cloud: Capacity,
    places: [Places, EdgeTrip],
    choose: ChooseRegion,
    global: GlobalSort,
    people: [Staff, MasterKey, WhoNeedsAccess],
    policy: [PolicyLab, BucketOrFiles],
    roles: [RolePath, VisitorBadge],
    doors: Doors,
    audit: Audit,
  },
} satisfies ModuleParts
