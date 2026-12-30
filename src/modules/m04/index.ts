import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { AskTheServer, CountTheServers, HowFast, OnlyThroughTheDesk, ReadTheOrder, SendTheGuests, UpOrOut, WhoIsCalling } from './visuals/Front.tsx'
import { FinishYourMeal, SayTheName, TwoHalls, WhereTheSealOpens, WhoKnowsMyOrder } from './visuals/Guests.tsx'
import { FixedAndClever, ThroughTheScanner, WhichBalancer, WhichLane } from './visuals/Lanes.tsx'
import { BusyDay, EggTimerLab, PlanTheDay, RecipeOrRota, ReplaceTheSick, WhichPolicy } from './visuals/Staff.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    scaling: [UpOrOut, CountTheServers],
    elb: [SendTheGuests, OnlyThroughTheDesk],
    health: [AskTheServer, HowFast],
    alb: [ReadTheOrder, WhoIsCalling],
    nlb: [WhichBalancer, FixedAndClever],
    gwlb: [ThroughTheScanner, WhichLane],
    sticky: WhoKnowsMyOrder,
    cross: TwoHalls,
    ssl: [SayTheName, WhereTheSealOpens],
    drain: FinishYourMeal,
    asg: [BusyDay, ReplaceTheSick, RecipeOrRota],
    policy: [PlanTheDay, WhichPolicy, EggTimerLab],
  },
} satisfies ModuleParts
