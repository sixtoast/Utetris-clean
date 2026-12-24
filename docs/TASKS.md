# UTetris Active Tasks

**Last updated:** 2026-12-24  
**Canonical repository:** `sixtoast/Utetris-clean`

## Completed — clean port PR #1 merged

- [x] Sync the latest PR source to the GitLab Beta mirror.
- [x] Run deterministic simulation tests: 519 passed, 0 failed.
- [x] Run web input tests: passed.
- [x] Build the production web application: passed.
- [x] Run Chromium Playwright E2E: 54 passed, 0 failed, including worker fallback, pause/resume focus, replay playback, mobile layouts, Cheese races and both prepared lessons.
- [x] Verify the source-matched GitLab validation mirror, merge PR #1 at its exact head SHA, and confirm the resulting `main` commit `9177af15045eb129db71729165e2845b7f88e852`.
- [ ] Validate the complete player journey on a physical iPhone/mobile Safari. This remains a separate acceptance step.

Successful CI evidence: [pipeline 3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060) validated the code changes and [pipeline 3243688950](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243688950) revalidated the final documentation update. No local tests were run. CircleCI usage is exhausted; do not trigger CircleCI or use paid CI.

The source transfer itself is complete and verified: 152 files, including all seven original incoming images, match the legacy main tree by Git blob SHA.

## Completed — replay-derived downstack coaching PR #2 merged

- [x] Add a replay-level next-practice focus based on actual Cheese placements and link it to the relevant replay tick.
- [x] Show bounded direct, two-piece and three-piece geometric route witnesses with concrete input-path examples.
- [x] Offer one-to-three-piece practice only where a witness exists, starting from the exact replay board, active piece, queue and original-garbage provenance.
- [x] Preserve the source replay for review/export and keep practice attempts separate from Sprint results and personal bests.
- [x] Merge PR #2 at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae` after full CI validation.
- [x] Pass source-matched GitLab Beta pipeline [3243790304](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243790304): 519 simulation tests, 58 web tests, production build and 54/54 Chromium E2E tests.

## Current product priority — finish downstack coaching

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Replay-derived attempts are now tracked locally against the exact board, garbage mask, active piece, queue and witness window. A repeat prompt requires two failures among the three most recent completed attempts at that same exact position; abandoned and unverified attempts are excluded. This is repeatability evidence for one exact challenge. A new cross-run summary now groups different boards and queues only within the same Cheese target, witness window, simulation build, ruleset, randomiser and garbage-generator versions; it shows distinct seeds and positions and excludes abandoned/unverified attempts from pass rates. It is descriptive sample evidence, not a skill grade or completion standard. The cross-run increment is being validated on `feat/downstack-cross-run-evidence`. PR #4 was squash-merged at `c4414f0c3fb3bc705b646d58c49defd159e57d55`. PR #6 added ruleset-versioned challenge identity and in-practice history feedback, then squash-merged at `f7d72fab96776c4b72f03ff31a2de8c7aa585b29`. Source-matched GitLab Beta pipeline [3244073724](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244073724) passed: 519 simulation tests, 65 web tests, production build and 54/54 Chromium E2E tests. All five changed files matched the mirror by Git blob SHA. Validate the player journey across varied Cheese runs and define a defensible completion standard before moving on to finesse.

## Next training priorities

After downstack coaching is complete:
1. Finesse, grounded in the active input model and actual input logs.
2. Lookahead and queue planning.
3. T-spins, openers, combos and perfect clears.

## Legacy PR review

Old-repository PRs #213–#217 and #268 were selectively consolidated into clean PR #1 and squash-merged at `9177af15045eb129db71729165e2845b7f88e852`. PR #2 then added replay-level downstack focus, concrete geometric route guidance and replay-derived practice, and was squash-merged at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae`. Both increments are now part of `main`. Do not recreate old branches or import unrelated stacked-branch changes.

## Ongoing constraints

- One active feature branch wherever possible; reuse it for related work.
- No live human multiplayer, matchmaking or online lobbies.
- Bots are approved as a future offline/solo feature.
- R0 budget; no paid services or deployments without explicit approval.
- Do not claim CI, build, browser, mobile or production validation that has not occurred.
