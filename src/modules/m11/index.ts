import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { BrokerFailover, CanSubscribe, ClockSort, DlqPath, FanOut, MessageLife, MqOrNative, PhoneOrSpeaker, QueueTrouble, QueueType, ScaleDesign, StreamOrHose, WaitOrNot, WhichOne } from './visuals/Paths.tsx'
import { BacklogLab, DeadLetterLab, FifoLab, PollLab, SpikeLab, SurviveLab, VisibilityLab } from './visuals/QueueSims.tsx'
import { BufferLab, FilterLab, ReplayLab, ShardLab } from './visuals/StreamSims.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    decouple: [SpikeLab, WaitOrNot],
    queue: [MessageLife, SurviveLab],
    visibility: [VisibilityLab, QueueTrouble],
    dlq: [DeadLetterLab, DlqPath],
    polling: [PollLab, ClockSort],
    scaling: [BacklogLab, ScaleDesign],
    fifo: [FifoLab, QueueType],
    sns: [PhoneOrSpeaker, CanSubscribe],
    fanout: [FanOut, FilterLab],
    kinesis: [ReplayLab, WhichOne, ShardLab],
    firehose: [BufferLab, StreamOrHose],
    mq: [BrokerFailover, MqOrNative],
  },
} satisfies ModuleParts
