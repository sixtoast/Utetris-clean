# Focused Practice Implementation

## Implemented exercises

### HOLD swap

Status: merged and deployed in PR #177.

The Sprint Foundations section now offers a focused HOLD exercise. It starts a fresh canonical simulation without starting or incrementing a Sprint run. The player must perform a real HOLD action.

### Evidence and verification

- The live tick loop compares the simulation state immediately before and after each tick.
- A candidate success requires `holdUsedThisPiece` to transition from false to true and the held piece to equal the piece that was active before the action.
- On success, the attempt is paused and captured as a bounded partial replay with `expected_result: null`.
- The partial replay is re-executed through the existing replay playback path and checked by `inspectReplayHoldSwaps`.
- Only a replay-confirmed swap is reported as passed.
- A partial practice replay is explicitly not represented as a completed or verified Sprint result.

### Product and data boundaries

- Practice attempts do not call `startLocalRun` or `recordLocalRun`.
- Practice does not update Sprint personal bests or Sprint Foundations baselines.
- A failed/top-out practice attempt is not counted as a Sprint run.
- The player can retry or return to Sprint.
- The practice action uses the existing keyboard and touch HOLD controls; no separate input semantics are introduced.

### Rotation and placement

Status: merged and deployed in PR #179 (merge SHA `1fa94a318082455eb1683f352fadc23d499bb29e`).

The second exercise asks the player to rotate the active piece and then lock that same piece. The tick loop detects a lock transition and captures a bounded partial replay. `inspectReplayRotationPlacements` must confirm that an actual orientation change occurred and that the same piece was subsequently locked. A rotation input alone does not pass.

### Shared product and data boundaries

- Both exercises use fixed-seed, versioned foundation scenarios (`hold-swap-foundation@1` and `rotation-placement-foundation@1`) with the canonical simulation and existing keyboard/touch controls.
- Scenario version 1 fixes the initial empty board, deterministic piece queue seed and objective. Attempts record scenario ID/version so future comparisons can restrict themselves to compatible evidence.
- Existing random-seed history is retained as `legacy-random@0`; it is not silently grouped into the new comparable scenario cohort.
- Practice attempts do not call `startLocalRun` or `recordLocalRun`.
- Practice does not update Sprint personal bests or Sprint Foundations baselines.
- A failed/top-out attempt is not counted as a Sprint run.
- Partial practice replays use `expected_result: null`; they prove only the exercise objective, not a completed Sprint result.
- Neither exercise grades strategic quality or creates a persistent skill rating.
- Replay-verification errors are recorded as `unverified`, shown separately from abandoned/completed attempts, and excluded from comparable pass rates and repeat-practice recommendations.

### Current limitations

- HOLD verifies a successful swap, not strategic HOLD timing or optimality.
- Rotation verifies an orientation change followed by locking the same piece; it does not grade whether the chosen rotation or placement was strategically best.
- Cross-session skill assessment, calibrated ratings and adaptive learning remain unimplemented.
- Future comparisons must also check ruleset and simulation-build compatibility; scenario identity alone is not sufficient.
- Finesse, advanced stacking, T-spin, perfect-clear, opener and queue-planning practice remain future work, each requiring a suitable objective and evidence model.
- Browser E2E covers both exercise success paths, absence of Sprint-stat side effects, and local practice-history persistence/reset. PR #180 local history and its practice-history browser E2E are merged; CircleCI `test` and `browser-e2e` both passed on merge SHA `fbf99dc59579462e47935376dc9dcb021903c5dc`.

The next priority is to validate these repeatable scenarios in a real player journey, then define a skill-specific assessment only where the metric and opportunity are defensible.


## Hole-avoidance evidence denominator

The replay-backed hole-avoidance drill reports both the numerator and denominator: successful placements that did not increase the hole count, divided by all confirmed non-line-clearing locks with comparable before/after geometry. Confirmed line-clearing locks are counted separately as excluded opportunities because row compaction changes the board. When there are no eligible placements, the UI says **Not assessed** rather than implying a failed attempt. This remains a narrow observation about buried empty cells, not a complete stacking assessment or skill grade.


### Replay placement alternatives and board previews

Ported from the prepared-training PR stack. Replay review now identifies the actual locked pose and retains the resulting 10×40 board for the observed placement plus concrete minimum/maximum next-piece continuation examples. The inspector renders compact previews of the visible lower 20 rows and reports holes and maximum column height alongside the untimed next-piece landing counts.

These examples are descriptive geometric evidence only. They are not ranked moves, strategic recommendations, simulated alternative input animations, or proof of timed reachability or survivability. The UI displays one eligible comparison to keep the replay inspector compact.

### Prepared-board lessons

Ported from the prepared-training PR stack. Two deterministic, versioned board-state lessons are available in Sprint Foundations:

- **Complete the line:** fill a four-cell gap with the prepared horizontal I piece to clear one row.
- **Clear the four-line well:** move a vertical I one column into a one-cell well and clear four rows.

Both use the canonical simulation and ordinary keyboard/touch inputs. Progressive hints, explicit failed-placement feedback, retry and return-to-Sprint controls are included. Passing creates a solution replay from the exact prepared board, active piece and queue, which can be played, stepped, reset and scrubbed using the existing replay controls. Lesson runs do not create Sprint results or update Sprint records.

The objective is checked against actual simulation line-clear and piece-lock counts. Each lesson permits one placement; a lock without the required clear fails immediately. These are introductory scenarios, not a complete learning path or adaptive skill assessment.

### Replay-based downstack run focus

The Cheese replay review now derives one next-practice focus from the actual sampled placements in that replay. It can point the player to a local comparison where sampled alternatives left more immediate next-piece clear options, a changed surviving garbage opening, a two-piece setup witness, a bounded three-piece recovery witness, or a position where the next piece had no immediate clear. The focus links directly to its replay tick.

The summary also reports how many sampled positions showed each narrow observation. It is explicitly limited to the current replay: it does not label a placement a mistake, infer a persistent weakness across attempts, or create a skill grade. The search remains bounded and untimed. This implements the first run-level coaching step; cross-attempt pattern tracking and a validated downstack completion standard remain outstanding.

### Replay-derived downstack practice

The Cheese replay review offers a practice action only at sampled positions where the actual board, original-garbage mask and upcoming queue have a bounded one-, two- or three-piece geometric clear witness. Selecting it creates a fresh practice attempt from that exact replay position. The active piece, queue, garbage provenance and challenge counters are preserved; the attempt clock and placement count restart.

The objective is to clear at least one original-garbage row within the witness window. The player uses the ordinary game controls and canonical simulation. The original replay remains available for review and export while the practice attempt runs. Practice does not create or overwrite a Sprint result, personal best or Sprint baseline.

This is replay-derived practice, not a fixed permutation curriculum. It adapts the board and piece sequence from the player's own run, but the current version does not yet learn across attempts or infer a persistent weakness. A route witness is geometric and untimed; it does not prove a fastest, safest or timing-executable route.

### Exact-position practice history

Replay-derived downstack attempts are recorded locally with their outcome, elapsed ticks, placements used and original-garbage rows cleared. A challenge key is built from the exact board, garbage mask, active piece state, queue/randomiser state, held piece, Cheese generator metadata and one-to-three-piece witness window. The replay tick itself is excluded, so the same challenge state reached at a different point in a replay can still be compared.

The replay review shows the history for that exact position. The profile summary shows the total number of downstack attempts and distinct exact positions. Repeat guidance is deliberately narrow: after three comparable completed attempts at the same exact position, it suggests repeating only if at least two failed to clear original garbage. Abandoned and unverified attempts remain visible but do not count as completed evidence. The local history is bounded to the latest 20 practice attempts. The exact-position key also includes the ruleset ID/version and randomiser version, so attempts from different mechanics versions are not mixed; it deliberately excludes the deployment commit SHA so ordinary code deployments do not erase compatible practice history. The active challenge repeats the position-specific evidence and repeat guidance while the player practises.

This is repeatability evidence for one exact challenge, not cross-run skill grading. Different boards, queues or witness windows are never pooled into one pass rate. It does not yet establish whether the player has improved across varied Cheese runs or provide a defensible downstack completion standard.

### Cross-run downstack evidence

The profile practice history adds descriptive samples across distinct replay positions. Samples are separated by one-piece direct clear, two-piece setup and three-piece recovery, and by Cheese format: standard 10L, standard 18L and queued 100L Race are kept separate even when they share a garbage generator. Only attempts with the current ruleset ID/version and randomiser version are included. Abandoned and unverified attempts remain visible but do not enter completed pass rates. Each sample reports its completed pass/fail count, attempt-weighted pass rate, distinct source seeds and distinct exact positions. It also reports the earliest retained completed outcome for each exact position, so repeated retries do not alter that position-balanced comparison.

This is a view of collected practice attempts, not a calibrated skill rating. Repeating one position can affect the attempt-weighted rate, so distinct position and seed counts are shown alongside it. The separate earliest-retained-completed-per-position result uses stored attempt order, not device-clock timestamps, to select the earliest retained completed outcome for each position. Because local history is capped at 20 attempts, it is not guaranteed to represent a player's lifetime first attempt. Different witness windows, garbage targets, garbage generators or mechanics versions are never pooled. The sample does not yet prove improvement over time or establish a downstack completion standard.

**Implementation status:** merged via PR #8 at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`. Source-matched GitLab Beta pipeline `3244187652` passed 519 simulation tests, 64 web tests, the production build and 54/54 Chromium E2E tests. No physical iPhone validation or skill grade is claimed.

### Concrete replay route guidance

For sampled replay positions with a direct clear witness, review now displays the landing cells and an input path from that exact spawned piece position. Two-piece and three-piece examples also show the input paths for later pieces from their spawn states. The paths are descriptive witnesses, not rankings or strategic recommendations.

**Clean-repository status:** prepared lessons and replay-placement comparisons were merged in PR #1 at `9177af15045eb129db71729165e2845b7f88e852`. Replay-based run focus, replay-derived practice and concrete route guidance were squash-merged in PR #2 at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae`. PR #4 merged exact-position downstack attempt history and a narrow repeat prompt at `c4414f0c3fb3bc705b646d58c49defd159e57d55`. PR #6 added ruleset-, ruleset-version- and randomiser-version-aware challenge identity and shows exact-position evidence while practising; it was squash-merged at `f7d72fab96776c4b72f03ff31a2de8c7aa585b29`. Source-matched GitLab Beta pipeline [3244073724](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244073724) passed: 519 simulation tests, 65 web tests, production build and 54/54 Chromium E2E tests; all five changed files matched the mirror by Git blob SHA. No local test run or physical iPhone/mobile Safari test is claimed. Downstack coaching remains incomplete until evidence is validated across varied Cheese runs and a defensible completion standard is established.


## Interactive replay game review

The first move-by-move review slice is documented in [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md). It is inspired by the interaction pattern of Chess.com Game Review and Analysis: a replay board, a chronological move list, contextual coaching and direct navigation to a selected decision. It is available for imported replays and verified live Sprint and Cheese runs.

For each confirmed piece lock, UTetris can show the move number, piece, simulation tick and a factual label derived from replay-measured line clears, buried-hole count and maximum column height. Selecting a list entry seeks the existing deterministic replay to the post-lock state and updates the board and coach explanation. The list displays all locks up to 200; longer runs are evenly sampled and explicitly labelled as sampled. Selecting a move also opens a comparison of the observed resulting board against the lowest- and highest-next-piece-option geometric alternatives in the bounded 12-position sample, including hole and maximum-height metrics. The feature is available for imported replays and verified live Sprint and Cheese replays.

The labels are deliberately not accuracy grades or strategic verdicts. Line-clearing placements do not receive hole/height deltas because row compaction changes the geometry. Hole count and stack height alone do not establish placement quality. Existing Cheese downstack evidence remains a separate, replay-specific analysis. The selected replay lock can now be retried from its exact pre-lock state; the retry is compared with the original landing and resulting board but is not a best-move engine or unrestricted alternate-placement solver. Alternative counts are untimed geometric flexibility evidence, not a strategic ranking.

**Implementation status:** present on PR #10. The first review snapshot passed GitLab Beta pipeline `3244414388` (519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests). The live-Cheese integration and selected-position alternative-board comparison were added after that pipeline started, so the latest branch still requires exact-head GitLab Beta validation. Vercel generated an automatic PR preview; no production deployment or physical iPhone/mobile Safari validation is claimed.


## Interactive replay analysis

The first move-by-move review and sampled alternative-board comparison are documented in [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md). Players can select a lock, inspect the resulting replay board and compare the observed landing with bounded geometric alternatives. These are untimed next-piece flexibility comparisons, not optimal-move grades. Final exact-source GitLab Beta pipeline `3244443066` passed 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests, including the live-Cheese comparison. No production deployment or physical iPhone/mobile Safari validation is claimed.


## Replay placement retry

The interactive replay review now offers a one-placement retry from the selected move's exact pre-lock state. It preserves the board, active piece, queue, held piece, HOLD-used state and Cheese garbage/refill metadata, while resetting run clocks and repeat timing for a fresh attempt.

The retry uses the canonical simulation and ordinary keyboard/touch controls. After one lock, the recorded retry inputs are re-executed through the canonical tick engine. The result is compared with the original replay's locked piece pose, line-clear count and complete resulting board. A matching result is described as reproducing the original landing; a different result is shown as an alternative landing with board metrics, not a mistake grade.

The player can return to the original replay review at the selected tick. Retry attempts do not update Sprint run history, personal bests, Foundations baselines or persisted practice history. This is an analysis exercise, not a strategic best-move solver.
