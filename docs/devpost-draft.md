# Devpost submission draft — ReVisit

**Project name:** ReVisit — Mistake Revisit Cabin
**Tagline:** Every mistake gets a scheduled revisit: a spaced-repetition mistake notebook for students.
**Built with:** react, typescript, vite, indexeddb, pwa, github-pages
**Team:** ZUO TIANRUI (solo), Yunnan Technology and Business University, College+ division
**Try it out:** GitHub repo + GitHub Pages demo + demo video (fill in at submission)

## Inspiration
I kept losing track of my mistakes. After every English mock test and math
quiz, the wrong answers ended up scattered across papers, screenshots, and
notebooks — and I only looked at them again the night before the exam, when it
was already too late. I needed a tool that tells me *what to review today*, not
just a place to store mistakes. I am preparing for China's postgraduate
entrance exam, so I built the tool I needed and use it myself.

## What it does
Log a mistake once — question, correct answer, your answer, explanation,
subject/tag, and why you missed it — and ReVisit schedules revisits after
1, 3, 7, 14 and 30 days. The Today queue shows what is due; "remembered"
advances the interval, "fuzzy" retries tomorrow, "forgot" restarts the cycle.
A 30-day review calendar, an exam countdown, mastery-by-subject and
wrong-reason analytics, a forgetting-curve explainer, and class share codes
(classmates paste one code to import a shared mistake pool) complete the loop.
Everything runs locally in the browser — no account, no server, no cost — and
it works offline as a PWA.

## How we built it
Built with React, TypeScript and Vite. Mistakes are stored in IndexedDB; the
scheduling engine is a pure, unit-tested function implementing the
1/3/7/14/30-day algorithm. Charts are hand-drawn SVG; a service worker provides
offline support; deployment is GitHub Pages. Sample data (12 postgraduate-English
and advanced-math mistakes) is built in so judges can try the full loop in
30 seconds.

## Challenges
Getting the scheduler semantics right — overdue questions, fuzzy retries, and
mastered questions returning for monthly spot checks without polluting the
daily queue — and making class sharing work with zero backend (a compact
paste-able code instead of accounts).

## Accomplishments
A complete, offline-capable review loop with analytics and class sharing,
seeded with realistic exam mistakes and already usable for daily exam prep.

## What we learned
Spaced-repetition scheduling, IndexedDB as a real app database, and designing
for a judge's first 30 seconds: sample data and a due queue on the home screen.

## What's next
After the hackathon: photo capture of paper mistakes, and an optional shared
class pool backend. (Not promised inside the build window.)

## Prior work & AI disclosure
This project builds on the spaced-repetition method I previously used in a
personal CET-4 notebook app (StudyHack). No code was copied from that project:
this repository was created on December 20, 2026, during Cosmo Hacks 2026, and
all code in it was written during the build window. What is new: multi-subject
support, review calendar, exam countdown, mastery analytics, wrong-reason
analysis, class share codes, and PWA offline support.

AI tools used: Muse (code assistance, debugging, and documentation drafting).
I designed the project, reviewed the code, and can explain every part of it.
