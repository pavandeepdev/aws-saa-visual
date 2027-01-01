# AWS Cloud City

An unofficial visual study guide for the AWS Certified Solutions Architect Associate exam (SAA-C03).
Each module is one picture. Every idea has a place in it, so you can walk through the picture in the exam.

It covers the whole exam in 21 modules, plus a full-length mock exam.

**Use it online: https://pavandeepdev.github.io/aws-saa-visual/**

## Run it on your computer

Needs Node 24 or later.

    npm install
    npm run dev

Open http://localhost:5180

## The home page

A map of all modules with your progress, your best score and the memory cards that are due today. Start at module 1 if AWS is new to you.

## The four views of a module

- **Learn**: 9 to 14 places. Each has a plain explanation, pictures you can operate, a memory line, exam clues, a common trap, one exam question and expert notes. Each place says how well you need to know it. Tables compare the services that get mixed up.
  Mark each topic as done when you know it. Progress bars show how far you are in the module and in the whole course.
- **Recall**: the picture without its words, then cards. Cards you know come back after 1, 3, 7 and 14 days.
- **Exam**: scenario questions with a reason for every option, right or wrong, and the words that decide the answer.
- **Cheat sheet**: the whole module, ready to print on one sheet of A4 paper, front and back.

## The mock exam

65 questions in 130 minutes, mixed by the official weight of the four exam domains: secure 30%, resilient 26%, high-performing 24%, cost-optimized 20%. A short version has 20 questions.
You can flag questions and reload the page without losing your answers. The result shows a score per domain and links each mistake to its lesson.
The real exam gives a scaled score from 100 to 1000 and needs 720. The percentage here is only an estimate.

Progress is stored in the browser. Nothing is sent anywhere.

## Checks

    npm test             # rules, review schedule, content of every module
    npm run build        # type check and production build
    npm run check:ui     # opens every page in Chrome, looks for overlaps, cut-off or tiny words, on desktop and phone
    npm run check:flows  # answers every question, walks through every card, takes the mock exam

The last two need Google Chrome. To check only some modules, add their names: `node scripts/check-ui.mjs m02 m03`

## Publishing

Every push to `main` is tested, built and published on GitHub Pages by `.github/workflows/pages.yml`. If a test fails, the old version stays online.

## Add or change a module

Read `docs/AUTHORING.md`. The list of modules is in `src/modules/catalog.ts`, the content in `src/modules/mNN`.
`src/engine` holds everything the modules share.

## Content

Text and drawings are original. Do not add course slides or other copyrighted material to this repository.
The questions are practice questions written for this guide, not questions from the real exam.
AWS changes its services, so check limits and prices against the AWS documentation. Where today's AWS differs from the usual exam answer, the expert notes say so.
Not affiliated with Amazon Web Services.
