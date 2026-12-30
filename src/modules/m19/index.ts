import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { TransferBill } from './visuals/Bill.tsx'
import { CidrLab, SubnetSize } from './visuals/Cidr.tsx'
import { DxBreak, MeshOrHub, PathSort, PeeringLab, VpnSpeed } from './visuals/Connect.tsx'
import { ExitDoors } from './visuals/Exits.tsx'
import { GatePath, RoutePick } from './visuals/Gate.tsx'
import { GuardSort, NaclOrder, PacketWalk } from './visuals/Guards.tsx'
import { PlaceTiers, StreetSort } from './visuals/Streets.tsx'
import { BackDoors, NatPlaces, OfficeLine, QueryTrip, Tracks, VanTrip, WayIn, WayOut, WhichDoor, WhichLink } from './visuals/Trips.tsx'
import { FlowLogReader, WatchSort } from './visuals/Watch.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    cidr: [CidrLab, SubnetSize],
    vpc: [PlaceTiers, StreetSort],
    gateway: [GatePath, RoutePick],
    bastion: WayIn,
    nat: [NatPlaces, WayOut],
    guards: [PacketWalk, NaclOrder, GuardSort],
    endpoints: [BackDoors, WhichDoor],
    watch: [FlowLogReader, WatchSort],
    peering: [PeeringLab, PathSort],
    vpn: [VanTrip, OfficeLine],
    direct: [DxBreak, Tracks],
    hub: [MeshOrHub, VpnSpeed, WhichLink],
    ipv6: ExitDoors,
    costs: [TransferBill, QueryTrip],
  },
} satisfies ModuleParts
