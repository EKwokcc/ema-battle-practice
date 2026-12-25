# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm install` — install dependencies
- `npm run dev` — Vite dev server (serves at `/ema-battle-practice/` because of the hardcoded base)
- `npm run build` — `vite build` only (produces `dist/`; does NOT type-check)
- `npm run typecheck` — `tsc --noEmit`
- `npm test` — run all Vitest tests
- `npm test -- src/ecg/rhythms.test.ts` — run a single test file
- `npm run preview` — serve the built `dist/` locally

There is no linter configured.

## What this is

A personal spaced-repetition practice app for the Hong Kong **EMA (Emergency Medical Assistant)** written assessment, built by re-contenting the `acls-practice` app. The user is preparing for a promotion "battle" against same-ranking colleagues, so syllabus coverage matters more than gamification.

## Architecture

Single-page React 18 + TypeScript, no router, no backend. All user data lives in the browser via IndexedDB (Dexie).

- `src/types.ts` — shared types: `Question` (with a `kind` discriminant), `Category`, `Level`, `StudyMode`, `RhythmId`, `SrsState`, etc.
- `src/data/bank.ts` — aggregates the question bank from `src/data/questions/*.ts` (one file per category).
- `src/db/db.ts` — Dexie schema (tables: `userQuestions`, `overrides`, `deletedIds`, `srs`, `stats`, `settings`); DB name is `ema-battle-practice`.
- `src/engine/` — pure, testable logic: `grading.ts` (keyword + numeric/calc), `srs.ts` (Leitner), `loadQuestions.ts`.
- `src/ecg/` — ECG rhythm strips drawn as inline SVG (`rhythms.ts`, `EcgStrip.tsx`).
- `src/components/` — `QuestionCard`, `StudySession`, `Editor`, `Stats`, `Browse`, `AnswerReveal`.

## Question model (non-obvious rules)

- **Four question kinds** on `Question.kind`: `fact`, `scenario`, `calc`, `image`.
  - `fact` / `scenario` — MCQ (`choices`, correct = `choices[0]`) or fill-in (`keywords`). `scenario` is only a vignette badge; mechanics are identical to `fact`.
  - `calc` — numeric answer via `calc.answer` (with optional `unit`/`tolerance`); graded by parsing the first number typed.
  - `image` — visual identification, always MCQ; currently uses `ecg` (rhythm strip). Anatomy-diagram labelling is a future extension (the source diagrams are image-only and not labelled in this repo).
- **MC correct answer is `choices[0]` in the data.** It is shuffled at render time; correctness is tracked by original index 0.
- **Difficulty is derived from Leitner box**: box 0 → MCQ, boxes 1–2 → fill-in (hint shown), box 3+ → open recall. `calc` and `image` questions ignore this and always use their natural form (numeric input / MCQ).
- **Manual form override:** `StudySession` renders an Auto / MC / Fill-in / Long switch (`StudyMode = "auto" | Level`). `"auto"` uses the Leitner-derived level; the other three force that form for the whole session. `calc`/`image` still ignore it.
- **Hybrid grading:** typed answers are auto-checked against `keywords` (or `calc`), but the user's "I knew it"/"I missed it" self-judgment is what updates the SRS. Keywords are a hint, not authoritative.
- **`Question.blank` is defined but unused in the bundled bank.** It blanks a substring of `prompt` in fill mode (`fillPrompt`, case-insensitive). Bundled prompts are "What is X?" questions, so blanking a prompt word would not match the graded `keywords`; fill-in therefore means "hint + typed answer". Only set `blank` on statement-style prompts whose blanked term *is* the answer.
- `StudySession` runs due cards normally; in `testMode` it shuffles and runs every card in scope (used by the Browse "Test this category" button).

## Adding content

- Questions are appended to `src/data/questions/<category>.ts` (correct MC answer is `choices[0]`).
- An ECG question sets `ecg: <RhythmId>`. That id must exist in `RHYTHM_IDS` and `RHYTHM_LABELS` and have a branch in `buildStripPath` (all in `src/ecg/rhythms.ts`), and be listed in the `RhythmId` union in `src/types.ts`.
- Content source: the workshop notes in `docs/references/` (the answer-key version is `workshop note有答案.pdf`). The two notes occasionally disagree — e.g. the adult BVM rate is 10/min (6 s) in the answer key vs 12/min (5 s) in the other sheet; this app follows the answer key. Re-verify numbers against these files before editing.

## Gotchas

- **Card state reset:** `QuestionCard` holds `revealed`/`selected`/`text` state. It MUST be remounted per card via a `key` in `StudySession.tsx` that combines `index` and `mode` (switching the Auto/MC/Fill-in/Long switch also remounts), or the revealed answer leaks into the next card.
- **Hardcoded base path:** `base: "/ema-battle-practice/"` in `vite.config.ts` for GitHub Pages. The PWA manifest `start_url`/`scope` and the `index.html` favicon are also base-prefixed. Renaming the repo requires updating all three, or assets 404.
- **ECG strips are synthetic/illustrative**, generated programmatically, not real tracings. `rhythms.test.ts` asserts invariants (baseline return, viewBox, VF forward-only). Preserve those when editing `rhythms.ts`.
- **`vite build` does not type-check** — run `npm run typecheck` explicitly, or CI may not catch type errors (the deploy workflow only runs `npm run build`).

## Deployment

GitHub Pages, deployed automatically by `.github/workflows/deploy.yml` on every push to `main` (builds `dist/` with `npm ci && npm run build`). Update the repo name/base path in `vite.config.ts`, `index.html`, and the PWA manifest together.
