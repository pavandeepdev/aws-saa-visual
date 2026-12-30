import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { DiskNumbers, EfsSettings, LockTheLocker, ManyCables, OldBoxes, OrderAVolume, PhotoTrip, PlugTheCable, SnapshotExtras, WhoseStorage } from './visuals/Lockers.tsx'
import { BakeTheImage, CopyTheMould, WhatIsLeft, WhichStorage } from './visuals/Making.tsx'
import { BreakARack, MoveThePlate, NightAtTheGarage, TwoAddresses, WhichAddress, WhichPattern } from './visuals/Parking.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    ip: [TwoAddresses, WhichAddress],
    placement: [BreakARack, WhichPattern],
    eni: MoveThePlate,
    hibernate: NightAtTheGarage,
    ami: [BakeTheImage, CopyTheMould],
    store: [WhatIsLeft, WhichStorage],
    ebs: [PlugTheCable, WhoseStorage],
    snapshot: [PhotoTrip, SnapshotExtras],
    volumes: [OrderAVolume, DiskNumbers],
    multi: ManyCables,
    encrypt: LockTheLocker,
    efs: [OldBoxes, EfsSettings],
  },
} satisfies ModuleParts
