import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { CacheLab, ColdLab, FitLab, KitchenLab, PriceLab, ProxyLab } from './visuals/CookSims.tsx'
import { CapacityLab, HotPlateLab, KeyLab, PrinterLab, RackLab, RecipeLab, RescueLab, WindowLab } from './visuals/CounterSims.tsx'
import { AfterStream, Designs, EdgePoints, RefusedCalls, Triggers, Twins, Walls, Wristband } from './visuals/Paths.tsx'
import { CartSort, CellarHelp, PoolSort, StartSort, WhereToCook, WhichWindow, WhoConnects } from './visuals/Picks.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    lambda: [Triggers, PriceLab],
    limits: [FitLab, WhereToCook],
    concurrency: [KitchenLab, RefusedCalls],
    coldstart: [ColdLab, StartSort],
    edge: [EdgePoints, CartSort, CacheLab],
    vpc: [Walls, ProxyLab, CellarHelp],
    step: [RecipeLab, WhoConnects],
    dynamodb: [RackLab, CapacityLab, HotPlateLab],
    streams: [PrinterLab, AfterStream],
    copies: [RescueLab, Twins],
    api: [WindowLab, Designs, WhichWindow],
    cognito: [Wristband, KeyLab, PoolSort],
  },
} satisfies ModuleParts
