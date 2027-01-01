import type { ComponentType } from 'react'

/** How much care a topic deserves. Our judgement from the exam guide, not an AWS figure. */
export type Focus = 'core' | 'useful' | 'name'

/** The four scored domains of SAA-C03. */
export type Domain = 'secure' | 'resilient' | 'performance' | 'cost'

/** One stop on the module's picture. Everything a learner needs for one idea. */
export interface Concept {
  id: string
  /** Number shown on the picture. Also the walking order. */
  stop: number
  /** The object in the picture that stands for this idea. */
  picture: string
  /** Short name used in lists. */
  name: string
  focus: Focus
  /** The idea as one plain sentence. */
  title: string
  plain: string[]
  terms?: { term: string; means: string }[]
  hook: string
  hookWhy: string
  /** Words in a question, and the answer they point to. */
  clues: { clue: string; answer: string }[]
  trap: string
  expert: string[]
}

export interface Question {
  id: string
  concept: string
  domain: Domain
  text: string
  /** Phrases copied exactly from text. They decide the answer and are marked after checking. */
  keywords: string[]
  options: { text: string; why: string }[]
  /** Indexes into options. Two entries mean "choose two". */
  correct: number[]
}

export interface Card {
  id: string
  concept: string
  front: string
  back: string
}

/** A side-by-side table of things the exam likes to confuse. */
export interface Versus {
  title: string
  columns: string[]
  rows: { label: string; cells: string[] }[]
  /** One line that settles it. */
  decide: string
}

export interface ModuleContent {
  concepts: Concept[]
  questions: Question[]
  cards: Card[]
  versus: Versus[]
}

export interface SceneProps {
  /** Stops the learner has finished. They turn blue and get a tick. */
  done?: number[]
  /** Highlight one stop and show only its half of the picture. */
  focus?: number
  /** Hide the words in the picture so the learner has to recall them. */
  hideWords?: boolean
  onStop?: (stop: number) => void
}

/** What each module folder exports as default from index.ts. */
export interface ModuleParts extends ModuleContent {
  Scene: ComponentType<SceneProps>
  /** One or more interactive visuals per concept id. */
  visuals: Record<string, ComponentType | ComponentType[]>
}

export interface ModuleMeta {
  /** How many places the module has. A test keeps it equal to the content. */
  topics: number
  id: string
  number: number
  title: string
  /** Where in the city this module takes place. */
  place: string
  intro: string
  icon: string
}

export type CourseModule = ModuleMeta & ModuleParts
