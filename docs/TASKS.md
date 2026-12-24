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

## Current product priority — downstack coaching

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Define a defensible completion standard and validate it before moving on to finesse. Current analysis is bounded and untimed; it is not an optimal-route solver or calibrated skill grade.

### Replay-derived downstack practice — implemented and CI validated

- [x] Capture exact post-lock Cheese replay states only when a bounded one-, two- or three-piece geometric clear witness exists.
- [x] Launch a challenge from the player's actual board, original-garbage mask, active piece and upcoming queue.
- [x] Preserve Cheese generator metadata and garbage provenance while resetting only practice-local clocks and lock counters.
- [x] Verify the objective against original-garbage rows cleared, with a one-, two- or three-placement window.
- [x] Keep the source replay available for review and export during practice.
- [x] Validate the new replay-to-practice journey in Chromium E2E.

Validation: [GitLab pipeline 3243722078](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243722078) passed: 519 simulation tests, 58 web tests, production build and 54/54 browser E2E tests. The six changed files match the GitHub feature branch by blob SHA. The feature remains on `feat/replay-derived-downstack-practice` pending PR review and merge.

**Limitations:** the challenge is derived from a bounded untimed geometric witness; that witness is not a guarantee of optimality, strategic quality or timed finesse. This feature does not complete downstack coaching.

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
