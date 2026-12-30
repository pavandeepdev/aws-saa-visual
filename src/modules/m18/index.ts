import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { CertRegion, RenewTimeline } from './visuals/Certificates.tsx'
import { BorderCrossing, EmailFinding, FixedIp, RotationPath, TwinKeys } from './visuals/Flows.tsx'
import { FloodLab, GateDesk, NewGates } from './visuals/Gate.tsx'
import { KeyBill, ReplicationLab, ShareLab, WhoCanRead } from './visuals/Keys.tsx'
import { DefenceChooser, HsmSort, KeyRules, SecretRules, WafPlaces, WhichProtector, WhichWay } from './visuals/Pick.tsx'
import { CrackScan, Drawers, LogBook, Sniff } from './visuals/Search.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    ways: [WhoCanRead, WhichWay],
    kms: [KeyRules, KeyBill],
    crossing: [BorderCrossing, ShareLab],
    twin: [TwinKeys, ReplicationLab],
    secrets: [RotationPath, SecretRules, Drawers],
    acm: [CertRegion, RenewTimeline],
    hsm: HsmSort,
    waf: [GateDesk, WafPlaces, FixedIp],
    shield: [FloodLab, DefenceChooser],
    commander: NewGates,
    watchman: [LogBook, EmailFinding],
    mason: CrackScan,
    hound: [Sniff, WhichProtector],
  },
} satisfies ModuleParts
