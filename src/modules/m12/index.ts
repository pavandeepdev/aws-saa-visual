import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { BellFlow, Dispatch, EcsOrEks, FargateOk, HarbourWords, PushPull, RadioCut, RoleFlow, RoleSort, ScaleWhat, StartWhat, WhereAnywhere, WhereToRun, WhichBalancer, WhichStorage } from './visuals/Paths.tsx'
import { EcsDuties, EksDuties, ImageLab, KeepCount, PackLab, PriceLab, TankLab, VmVsBox } from './visuals/Sims.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    docker: [ImageLab, VmVsBox],
    ecr: PushPull,
    ecs: [KeepCount, HarbourWords],
    ec2: [EcsDuties, WhereToRun],
    fargate: [PriceLab, FargateOk],
    roles: [RoleSort, RoleFlow],
    scaling: [PackLab, ScaleWhat],
    balancer: [Dispatch, WhichBalancer],
    volumes: [TankLab, WhichStorage],
    events: [BellFlow, StartWhat],
    eks: [EksDuties, EcsOrEks],
    anywhere: [RadioCut, WhereAnywhere],
  },
} satisfies ModuleParts
