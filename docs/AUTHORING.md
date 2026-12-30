# How to write a module

Copy the shape of `src/modules/m01`. Read all of its files first: they set the quality bar.
A module is a folder `src/modules/mNN` with:

| File | Holds |
|---|---|
| `content.ts` | `concepts`, `questions`, `cards`, `versus`. Text only, no JSX. Types in `src/engine/types.ts` |
| `Scene.tsx` | The picture, made with `makeScene` |
| `visuals/*.tsx` | Interactive visuals. One file may hold several |
| `index.ts` | Default export that joins them (`satisfies ModuleParts`) |
| `logic.ts`, `mNN.test.ts` | Only if a visual contains real rules worth testing |

The number, title and place already exist in `src/modules/catalog.ts`. A finished folder appears in the app by itself.
Do not edit `src/engine`, `src/styles.css`, `package.json` or another module.

## Reader

Someone who has never used AWS and must pass SAA-C03. English may be their second language.
An expert should also gain something, but only from `expert` and the traps.

- Short, plain sentences. Explain each new word the first time it appears in the module.
- Say what a thing is for before how it works.
- Sentence case. No emoji, no slogans, no exclamation marks, no em dashes.
- Write everything in your own words. Never copy sentences from course slides. Facts are free, wording is not.

## Exam first

The exam asks: "a company needs X, with constraint Y, what should it do?" Every concept must prepare the reader for that.

- `clues`: 3 to 6 per concept. Left: words that appear in questions. Right: the answer they point to.
- `trap`: the wrong answer people really choose, and why it is wrong.
- `focus`: `core` for frequent topics, `useful` for things to tell apart, `name` for services you only need to recognise.
- `versus`: 2 to 4 tables of things that get mixed up. `decide` is one line that settles it.
- `questions`: at least 1 per concept, at least 15 per module, at least 20 in a large one. Scenario style, 2 to 4 sentences, exactly one best answer (or say TWO, with 5 options).
  - Put a constraint in every question: cheapest, least operational effort, highly available, lowest latency, no code change.
  - Wrong options must be real AWS features that are tempting. Each `why` says which requirement it breaks.
  - `keywords`: exact phrases from `text` that decide the answer.
  - The app shuffles questions and options, so never write "the first option", "both of the above" or "all of these". Do not make the right answer the longest.
  - The first question for a concept is also shown inside that concept, so make it the most typical one.
  - Check that no other option could be defended as equally right.
- `cards`: 1 to 3 per concept. The front names the object in the picture, so the learner recalls the place.

## Facts

Numbers and limits must be right. The course slides are the base, because the exam follows them. When you are not sure, or a slide looks outdated, check the AWS documentation.
If the exam answer and today's AWS differ, teach the exam answer and say what changed in `expert`.
AWS tests a new feature only after it has been generally available for three months (https://aws.amazon.com/certification/faqs/). If a beginner could trip over such a change, name it in the main text too. Example: Lambda allows 30 minutes since 19 November 2026, but the exam counts with 15.
Cover every topic in your slide range. Small topics can share a concept.

## Picture

`makeScene(concepts, [left, right])`. Each half is 600 x 560 units with its own `label`, `spots` and `draw(part)`.

- One real place, matching `place` in the catalog. The object at each stop must *mean* the idea, so that seeing it brings the idea back. A generic icon in a room does not do that. Draw the metaphor: the fridge that keeps yesterday's food, not a box labelled "cache".
- The object's `picture` name, the hook and the drawing must tell the same story.
- Spread 9 to 12 stops over both halves, 4 to 6 in each. Large, simple, recognisable shapes. Fill the space.
- Start with `<Ground />` in both halves (it must line up at the edges) and usually `<Skyline />`. The sky colour is already behind the picture.
- Wrap the art of each stop in `part(stop, <g>...</g>)`.
- Words: only through `<Word>`, 1 to 3 words each. Say what they sit on with `on="light" | "dark" | "orange"`; leave it out on sky, ground and `Room` walls. Text is 18 units (16 if `small`), about 9 units per character.
- Dots are 32 px wide. Keep them off words and off the important part of the object.
- Helpers from `src/engine/kit`: `Ground`, `Skyline`, `Room`, `Person`, `Word`, `Glyph` (small icons, any size), and the `s-*` colour classes in `src/styles.css`. Use those classes, not raw colours, so the night version works.

## Visuals

Every concept needs at least one, and `core` concepts deserve two: pass an array. Let the reader change something and see the consequence. Choose the form by the idea:

| Idea | Use |
|---|---|
| A path, a design, a failure, before and after | `Flow`, with 2 or 3 modes to compare. Use the last step to show what fails |
| "Which one do I pick?" | `Chooser` (decision tree) or `RuleOut` (cross out by requirement) |
| Belongs here or there | `Sorter` |
| Bigger, faster, cheaper | `Bars` |
| A number the reader can change | Your own component with a slider and a result line |
| A state that breaks | Your own component, like `m01/visuals/Places.tsx` or `Doors.tsx` |

Mix the forms. No more than a third of a module's visuals may use the same one. Write at least three custom ones per module, for the ideas that matter most.

`Flow`: columns 0 to 3, rows 0 to 3, halves allowed. Labels up to 12 characters a line (`\n` for a second). Edge labels up to 10 characters, and only when they add something. Give a node its own free space: neighbours at least 1 column or 1 row apart.
On a phone `Flow` stands upright by itself: columns run from top to bottom. Text must not say "left", "right", "above" or "below" about it.
Mark invented numbers in custom visuals with a `<p className="note">` that says they are samples.
Reuse the classes that exist: `try`, `result ok|bad`, `readout`, `slider`, `choice`, `check`, `note`, `row-buttons`, `regions`, `zones`, `hbars`, `track`. Words in your own SVG must stay readable on a phone, where the drawing is about 330 px wide: at a `viewBox` width of 640, use a font size of 18 or more. If you need layout of your own, use a small inline `style`, with grid tracks written as `minmax(0,1fr)` so it fits a 320 px screen.

## Check

    MODULE=m02 node --test "src/modules/content.test.ts"
    npx tsc --noEmit | grep m02
    node scripts/check-ui.mjs m02 --shots /tmp/shots-m02
    node scripts/check-flows.mjs m02

Then look at the screenshots, first `m02-scene.png` and `m02-scene-dark.png`. The script finds overlaps. It cannot tell you that a drawing is ugly or unclear. Fix that too.
