# Formwise / fitness-planner

A mobile-first personal fitness planner built with React, TypeScript, Vite, React Router HashRouter, and localStorage. No backend or account required.

## Programming model

- Profile changes regenerate a versioned program; started workouts remain stable.
- Exercise slots are selected by movement pattern, target area, experience, goal, time, exclusions, preferences, and complete equipment requirements.
- Warm-up/mobility and cooldowns change with the session focus.
- Six-day PPL uses distinct A/B sessions.
- The generator reports an unavailable slot instead of inserting an unrelated fallback.
- Generated exercises use canonical ExerciseGymGifsDB IDs for exact GIF URLs.
- Program validation rejects equipment violations and unexplained duplicate main exercises.

Exercise demonstrations primarily use the pinned ExerciseGymGifsDB static CDN for visual reference. Media attribution: [ExerciseGymGifsDB](https://github.com/JahelCuadrado/ExerciseGymGifsDB) / jsDelivr. The upstream project notes that the GIFs belong to their respective authors, so it is treated as prototype-only. A small, growing set of exercises (barbell curl, hip thrust, hack squat, walking lunge, Arnold press, bench dips, rear delt row, hammer curl, ab crunch machine) instead use verified entries from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), which is Unlicense / public domain. Every exercise demonstration handles a failed or missing image explicitly (`src/components/ExerciseMedia.tsx`): it never falls back to a generic or unrelated image, showing "Demonstration unavailable" plus the full written instructions instead.

## Run locally
`npm install` then `npm run dev`. Validate with `npm run test` and `npm run build`. The regression suite covers equipment requirements, Bodyweight-only plans, focus-specific preparation, A/B variation, experience prescriptions, preferences, limitations, pain-aware progression, goal-based rep ranges, session-duration volume, cooldown-focus matching, and export/import round-tripping.

## Notes on this update
- `package.json` and `package-lock.json` are synchronized to Node 20-compatible React 18, Vite 5, and Vitest 2 releases. React Router is pinned to the audited 7.18.3 release.
- Two stale build artifacts (`vite.config.js`, `vite.config.d.ts`) were deleted — they were compiled output from an earlier `tsc -b` run that were silently shadowing `vite.config.ts` (Vite resolves `.js` before `.ts`). `tsconfig.node.json`/`tsconfig.json` now redirect build output to a git-ignored `.ts-build/` folder so this cannot recur. A `.gitignore` was added (there wasn't one).
- The reconciled dependency set passes all local tests, the production build, and `npm audit --omit=dev` with zero production vulnerabilities. The Pages workflow uses `npm ci`, runs tests, builds, and deploys only after those checks pass.

## GitHub Pages
Push the `fitness-planner` folder to a repository named `fitness-planner`, enable GitHub Actions as the Pages source, and the workflow deploys the static `dist` folder. Vite is configured with `/fitness-planner/` as its base path.

For private-account-safe, step-by-step publishing instructions, see [DEPLOY.md](./DEPLOY.md). GitHub sign-in and repository creation are performed by the repository owner; no credentials need to be shared with Codex.
