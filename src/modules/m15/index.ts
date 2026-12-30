import type { ModuleParts } from '../../engine/types.ts'
import { cards, concepts, questions, versus } from './content.ts'
import { Scene } from './Scene.tsx'
import { InAndOut, QuickCall } from './visuals/Board.tsx'
import { CallWriter, FormReader, Moderation, ParrotVoice, VoiceChain, WhoReadsIt } from './visuals/SeeAndHear.tsx'
import { AskTheLibrarian, BuildARobot, FindTheIntent, MoodDial, PhoneBooking, ReadyOrOwn, ShopShelf } from './visuals/TalkAndThink.tsx'

export default {
  concepts,
  questions,
  cards,
  versus,
  Scene,
  visuals: {
    board: [InAndOut, QuickCall],
    rekognition: Moderation,
    textract: [FormReader, WhoReadsIt],
    transcribe: CallWriter,
    polly: ParrotVoice,
    translate: VoiceChain,
    lex: [PhoneBooking, FindTheIntent],
    comprehend: MoodDial,
    kendra: AskTheLibrarian,
    personalize: ShopShelf,
    sagemaker: [BuildARobot, ReadyOrOwn],
  },
} satisfies ModuleParts
