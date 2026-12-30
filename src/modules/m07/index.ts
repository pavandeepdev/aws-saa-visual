import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { Doorman, EntranceRules, Handbook, LeafletFlow, TwoTiers, WhatToPack, WhereBasket, WhichHelper, WhichMode, WhichSubnet, WhoseJob } from './visuals/Kits.tsx'
import { BasketLab, BeltLab, DoorsLab, LaunchLab, PhotoLab, RolloutLab, StaffPlan, ZoneCount } from './visuals/Labs.tsx'
import { BlogStory, PageStory, ShopStory } from './visuals/Stories.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    start: PageStory,
    address: LeafletFlow,
    balancer: [Doorman, EntranceRules],
    zones: [ZoneCount, StaffPlan],
    session: [BasketLab, WhereBasket],
    data: [ShopStory, WhichHelper],
    tiers: [DoorsLab, WhichSubnet],
    files: [PhotoLab, BlogStory],
    kit: [LaunchLab, WhatToPack],
    beanstalk: [Handbook, WhoseJob],
    modes: [RolloutLab, WhichMode],
    worker: [TwoTiers, BeltLab],
  },
} satisfies ModuleParts
