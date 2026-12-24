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

Successful CI evidence: [pipeline 3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060) and [pipeline 3243688950](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243688950) validated the clean port and prepared-training PR. [Pipeline 3243782678](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243782678) validated the replay-derived downstack branch, including the final focus correction. No local tests were run. CircleCI usage is exhausted; do not trigger CircleCI or use paid CI.

The source transfer itself is complete and verified: 152 files, including all seven original incoming images, match the legacy main tree by Git blob SHA.

## Current product priority — downstack coaching

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. The current downstack increment adds a replay-level next-practice focus, one-to-three-piece practice from the player's exact replay board and queue, and concrete input-path examples for geometric witnesses. It passed GitLab pipeline [3243782678](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243782678) and is ready for PR review; it is not yet merged. Define a defensible completion standard and validate it before moving on to finesse. Current analysis is bounded and untimed; it is not an optimal-route solver or calibrated skill grade.

## Next training priorities

After downstack coaching is complete:
1. Finesse, grounded in the active input model and actual input logs.
2. Lookahead and queue planning.
3. T-spins, openers, combos and perfect clears.

## Legacy PR review

Old-repository PRs #213–#217 and #268 were selectively consolidated into clean PR #1 and squash-merged at `9177af15045eb129db71729165e2845b7f88e852`. The prepared lessons and replay-placement visual comparisons are now part of `main`. Do not recreate old branches or import unrelated stacked-branch changes.

## Ongoing constraints

- One active feature branch wherever possible; reuse it for related work.
- No live human multiplayer, matchmaking or online lobbies.
- Bots are approved as a future offline/solo feature.
- R0 budget; no paid services or deployments without explicit approval.
- Do not claim CI, build, browser, mobile or production validation that has not occurred.
