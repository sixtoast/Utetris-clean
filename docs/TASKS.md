# UTetris Active Tasks

**Last updated:** 2026-12-24  
**Canonical repository:** `sixtoast/Utetris-clean`

## Highest priority — finish and merge clean port PR #1

- [x] Sync the latest PR source to the GitLab Beta mirror.
- [x] Run deterministic simulation tests: 519 passed, 0 failed.
- [x] Run web input tests: passed.
- [x] Build the production web application: passed.
- [x] Run Chromium Playwright E2E: 54 passed, 0 failed, including worker fallback, pause/resume focus, replay playback, mobile layouts, Cheese races and both prepared lessons.
- [ ] Recheck that the GitHub PR head is still `95d16c5dcf18d279ab8cfe088ed661c2e82220d7`, that the validation mirror source matches, and that GitHub reports the PR mergeable; then merge and verify the resulting `main` commit.
- [ ] Validate the complete player journey on a physical iPhone/mobile Safari. This remains a separate acceptance step.

Successful CI evidence: [GitLab pipeline 3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060), mirror commit `2c5a1979be0d3f108f1d0678cd7c219d91e8d198`. The GitLab mirror SHA differs from the GitHub PR head SHA; it contains the synced source tree. No local tests were run. CircleCI usage is exhausted; do not trigger CircleCI or use paid CI.

The source transfer itself is complete and verified: 152 files, including all seven original incoming images, match the legacy main tree by Git blob SHA.

## Current product priority — downstack coaching

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Define a defensible completion standard and validate it before moving on to finesse. Current analysis is bounded and untimed; it is not an optimal-route solver or calibrated skill grade.

## Next training priorities

After downstack coaching is complete:
1. Finesse, grounded in the active input model and actual input logs.
2. Lookahead and queue planning.
3. T-spins, openers, combos and perfect clears.

## Legacy PR review

Old-repository PRs #213–#217 and #268 have been selectively consolidated into clean PR #1. The prepared lessons and replay-placement visual comparisons are implemented on the existing feature branch. The full GitLab CI pipeline has passed; complete final PR/head checks and merge next. Do not recreate old branches or import unrelated stacked-branch changes.

## Ongoing constraints

- One active feature branch wherever possible; reuse it for related work.
- No live human multiplayer, matchmaking or online lobbies.
- Bots are approved as a future offline/solo feature.
- R0 budget; no paid services or deployments without explicit approval.
- Do not claim CI, build, browser, mobile or production validation that has not occurred.
