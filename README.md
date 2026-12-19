# ReVisit — Mistake Revisit Cabin

**Every mistake gets a scheduled revisit.** Log a wrong answer once, and ReVisit
brings it back after 1, 3, 7, 14 and 30 days until it is mastered — a spaced-repetition
mistake notebook for students preparing for real exams.

- **Live demo:** _(GitHub Pages link added at deployment)_
- **Demo video:** _(added before submission)_

## The problem

Wrong answers end up scattered across papers, screenshots and notebooks. Students
only look at them again the night before the exam, when it is too late. A storage
box is not enough — you need a tool that tells you *what to revisit today*.

## What it does

1. **Mistake bank** — log the question, the correct answer, what you answered, why
   the correct answer is right, subject/tag, and why you missed it
   (concept gap / careless / misread / calculation).
2. **Spaced-repetition engine** — every mistake is scheduled for day 1, 3, 7, 14
   and 30. "Remembered" advances to the next interval, "fuzzy" retries tomorrow,
   "forgot" restarts the cycle. Mastered questions return for a monthly spot check.
3. **Today queue** — open the app and see exactly what is due, overdue first.
4. **Review calendar** — the next 30 days of revisits at a glance.
5. **Exam countdown** — days left to your target exam, always on screen.
6. **Mastery analytics** — mastery by subject, "why I miss questions" breakdown,
   and a forgetting-curve chart explaining the 1/3/7/14/30 schedule.
7. **Class share code** — export your mistake pool as one paste-able code;
   classmates import it into their own cabin. No account, no server.
8. **Offline PWA + JSON backup** — data lives in IndexedDB in your browser;
   export/import JSON to move between devices. Sample data (12 real-style
   postgraduate-English and advanced-math mistakes) is built in, so the full
   loop can be tried in 30 seconds: open the demo → answer today's queue →
   check the calendar and stats.

## Built with

React + TypeScript + Vite, hand-drawn SVG charts, IndexedDB storage,
a service worker for offline use, deployed on GitHub Pages. Pure front-end by
design: zero server cost, works offline in a study room, and student data never
leaves the device.

## How the scheduler works

| Result | Effect |
| --- | --- |
| Remembered | Advance to the next interval (1 → 3 → 7 → 14 → 30 days); at 30, mastered with monthly spot checks |
| Fuzzy | Stay at the same interval, retry tomorrow |
| Forgot | Restart from day 1 |

The engine is a pure function (`src/lib/scheduler.ts`) covered by unit tests
(`npm test`, 6 tests).

## Run locally

```bash
npm install
npm run dev     # develop
npm test        # scheduler unit tests
npm run build   # production build
```

## Prior work disclosure

This project builds on the spaced-repetition method I previously used in a
personal CET-4 notebook app (StudyHack). No code was copied from that project:
this repository was created on December 20, 2026, during Cosmo Hacks 2026, and
all code in it was written during the build window. What is new in this project:
multi-subject support, a review calendar, exam countdown, mastery analytics,
wrong-reason analysis, class question-pool sharing via share codes, and PWA
offline support.

## AI disclosure

AI tools used: Muse (code assistance, debugging, and documentation drafting).
I designed the project, reviewed the code, and can explain the scheduling
algorithm, the IndexedDB data layer, and the PWA setup. No part of the
submission was generated as a whole by AI; AI was used as an assistant while
building the project.

## Author

ZUO TIANRUI — Data Science and Big Data Technology undergraduate at Yunnan
Technology and Business University. Solo entry, College+ division, Cosmo Hacks 2026.

## License

MIT
