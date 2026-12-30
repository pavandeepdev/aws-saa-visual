import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { PassRoleLab, StackLab } from './visuals/Build.tsx'
import { ClockCheck, TimePlanner } from './visuals/Clock.tsx'
import { CrossOut, DomainMix, ScoreLab, WordHunt } from './visuals/Exam.tsx'
import { DoorToServer, NightJobs, PipeFlow } from './visuals/Flows.tsx'
import { AdvisorBoard, PillarHall, PillarQuiz } from './visuals/Hall.tsx'
import { NightSwitch, SpendChart } from './visuals/Money.tsx'
import { LetterCheck, NameShelf } from './visuals/Names.tsx'
import { BagSort, MailSort, MoneyTool, NameSort, RackDuty, Signals, TieBreak, ToolSort, WhereToRun, WhoTells } from './visuals/Pick.tsx'
import { JobLab, PatchNight } from './visuals/Servers.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    stack: [StackLab, PassRoleLab],
    ssm: [DoorToServer, ToolSort, PatchNight],
    batch: [JobLab, NightJobs],
    costs: [SpendChart, MoneyTool, NightSwitch],
    outposts: [WhereToRun, RackDuty],
    mail: [MailSort, LetterCheck],
    kit: [PipeFlow, NameSort, NameShelf],
    pillars: [PillarHall, PillarQuiz],
    advisor: [AdvisorBoard, WhoTells],
    rules: [ScoreLab, DomainMix, BagSort],
    words: [WordHunt, Signals],
    time: [TimePlanner, ClockCheck],
    out: [CrossOut, TieBreak],
  },
} satisfies ModuleParts
