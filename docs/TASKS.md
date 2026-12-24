# UTetris Active Tasks

**Last updated:** 2026-12-24  
**Canonical repository:** `sixtoast/Utetris-clean`

## Highest priority — clean port validation

- [ ] Runtime validation is currently blocked: no local checkout/runner is available, CircleCI usage is exhausted, and GitLab Beta push pipelines fail before runner allocation because account identity verification is required; the latest pipeline has zero jobs. The complete 157-file mirror is populated and five key source file blob IDs match the GitHub PR head. Do not trigger CircleCI or substitute paid CI.
- [ ] Use the connected GitLab Beta project as a no-cost validation mirror if it can be populated safely; run deterministic tests, build and browser E2E against a file-identical copy of the clean PR head. Record that the GitLab commit SHA differs from GitHub.
- [ ] Validate the complete desktop player journey. Physical iPhone/mobile Safari testing remains a separate, uncompleted acceptance step.

The source transfer itself is complete and verified: 152 files, including all seven original incoming images, match the legacy main tree by Git blob SHA. This is not a substitute for runtime validation.

## Current product priority — downstack coaching

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Define a defensible completion standard and validate it before moving on to finesse. Current analysis is bounded and untimed; it is not an optimal-route solver or calibrated skill grade.

## Next training priorities

After downstack coaching is complete:
1. Finesse, grounded in the active input model and actual input logs.
2. Lookahead and queue planning.
3. T-spins, openers, combos and perfect clears.

## Legacy PR review

Old-repository PRs #213–#217 and #268 have been selectively consolidated into clean PR #1. The prepared lessons and replay-placement visual comparisons are implemented on the existing feature branch; validate them before merging. Do not recreate old branches or import unrelated stacked-branch changes.

## Ongoing constraints

- One active feature branch wherever possible; reuse it for related work.
- No live human multiplayer, matchmaking or online lobbies.
- Bots are approved as a future offline/solo feature.
- R0 budget; no paid services or deployments without explicit approval.
- Do not claim CI, build, browser, mobile or production validation that has not occurred.
