# UTetris Active Tasks

**Last updated:** 2026-12-24  
**Canonical repository:** `sixtoast/Utetris-clean`

## Highest priority — clean port validation

- [ ] Runtime validation is currently blocked: no local checkout/runner is available, and the owner has exhausted the CircleCI usage budget. Do not trigger CircleCI or substitute a paid CI service.
- [ ] When a no-cost validation path is available, run the deterministic simulation and web-input tests, then the browser build and E2E suite; fix meaningful failures before merging.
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

Review old-repository PRs #213–#217 and #268 selectively. Port only changes that provide clear player value, fit the current clean mainline and can be validated. Do not recreate old branches, merge stacked PRs wholesale or leave completed work in draft PRs.

## Ongoing constraints

- One active feature branch wherever possible; reuse it for related work.
- No live human multiplayer, matchmaking or online lobbies.
- Bots are approved as a future offline/solo feature.
- R0 budget; no paid services or deployments without explicit approval.
- Do not claim CI, build, browser, mobile or production validation that has not occurred.
