## 2026-12-25 — Sprint native keyboard button activation

- The global game-key handler previously prevented native Enter/Space activation on focused buttons. This could leave Pause/Resume and other button controls unusable with standard keyboard activation.
- Focused buttons now retain native Enter activation. Space also retains native activation except while the run is active and focus is on Pause, where Space remains the hard-drop shortcut; while paused, Space activates Resume.
- The Sprint controls E2E now covers active Space hard drop, Enter pause, Space resume, Escape pause and visible Start-button resume. This is authored coverage only: no test/build/E2E execution or physical-device validation is claimed.


## 2026-12-24 — Sprint keyboard-start focus coverage

- The Sprint start/pause/resume E2E now starts the run by focusing the visible Start button and pressing Enter. It then asserts that the run starts and focus moves to the visible pause control, covering the keyboard-start path as well as subsequent pause/resume behaviour.
- This test change is authored but not executed. It does not establish browser or device validation.

## 2026-12-24 — Sprint start focus hand-off

- Starting a run from the overlay now transfers focus to the visible pause control after the overlay is hidden. The old Start button is inside a visibility-hidden overlay and cannot reliably retain focus.
- The change is limited to starts where the overlay was visible; restarting an already-active run does not steal focus from the restart control.
- Updated the visible-controls/keyboard Sprint E2E expectation accordingly. This is an authored regression check, not an executed result. Build, tests, browser E2E and physical device validation remain unverified.

## 2026-12-24 — synthetic corpus outcome reporting expanded

- The nine-case test diagnostic now includes discovered route depths and per-run target, lock count, original garbage rows cleared and terminal status, alongside route/direct-clear/fallback selection counts.
- These fields make future test output more informative without treating synthetic runs as player evidence. No runtime result is claimed; the test remains unexecuted.

## 2026-12-24 — synthetic replay evaluation made measurable

- The nine-case 10L/18L/100L solver-guided fixture now reports the number of placements sourced from multi-piece routes, direct-clear witnesses and hard-drop fallback. It checks that these categories cover all observed locks and that at least one witness-guided placement occurs.
- Per-replay duration validation now uses that replay's actual tick duration rather than the unrelated 20-tick default. This is a test-fixture correction, not a production simulation change.
- No execution results are claimed; the fixture is authored but unexecuted.

## 2026-12-24 — solver-guided Cheese replay evaluation authored

- Added a nine-case synthetic replay corpus (three fixed seeds × 10L/18L/100L). For up to three locks per case, the policy prefers a bounded multi-piece route's first input path, then a direct garbage-clear witness, then a hard-drop fallback.
- Paths run through the canonical simulation tick engine; the generated event stream is replayed and the replay-derived coach observations are checked for deterministic repeatability.
- These are solver-guided synthetic traces, not human play or evidence of strategic quality. The test is authored, not executed; no test/build/E2E result is claimed.

## 2026-12-24 — alternative route outcomes added to replay review

- Alternative first-placement panels now pair the post-lock board with the full retained witness outcome: original-garbage rows cleared, placements to first clear, total lines, peak maximum-height increase and remaining holes.
- This is descriptive evidence, not a ranking or recommendation. All alternatives share the same sampled start/preview and remain subject to node/candidate/route caps.
- UI source updated in commit `df1dad1e4cb46f33cf6b6b2f2499e8be9bf92fc0`. No browser test, build or E2E was run; no merge/deployment.

## 2026-12-24 — primary route excluded from alternative board strip

- Corrected the alternative first-placement strip to exclude the primary displayed route before collecting alternatives. It now shows up to three genuinely different first landings, including a single alternative when only one is retained.
- This prevents the primary route from being misleadingly labelled as its own alternative. Tests/build/E2E remain unexecuted.

## 2026-12-24 — alternative first-placement boards added to replay review

- The longer-route replay review now displays up to three distinct retained first-placement alternatives from the same sampled search, alongside the existing board-by-board snapshots for the first demonstrated route.
- Each alternative shows the piece, landing column/orientation and resulting post-lock board, with counts of original holes still open and holes covered by that first placement. The heading explicitly identifies these as alternatives from the same starting board and preview.
- The display is limited to three retained witnesses and inherits the search's candidate/node/route limits. It does not show every legal first move, routes that failed to reach a garbage clear, or a best/optimal choice. These are static board snapshots; no route is claimed to be timed or executable at the shown speed.
- Added responsive layout grouping for the alternatives heading and a guard against missing comparison records.
- Tests/build/E2E remain **not run**. Desktop, narrow viewport and physical iPhone visual checks remain unverified. Next: inspect the actual rendered replay-review panel when an execution environment is available, then expand varied garbage-directed replay evaluation and human review.

## 2026-12-24 — same-position first-placement access comparisons added

- Each retained multi-piece route comparison now records the status of every original garbage hole after that route's first placement: initially covered, still open, covered by the first placement, cleared with its garbage row on that placement, or not observed.
- The replay review groups retained route witnesses by distinct first landing and, when more than one exists, reports the observed range of initially open holes left accessible/covered and the placement range to the first garbage clear. Every route uses the same replay starting board and exact known preview; 100L still uses the exact recorded refill sequence.
- This is a bounded, same-position comparison of retained geometric witnesses, not an exhaustive counterfactual. It does not infer that fewer covered holes are always better, that a route is optimal, or that one move caused a measurable extra-piece cost. Candidate sampling, node and route limits still apply.
- Regression coverage extends the two-O setup fixture: the first O temporarily covers some opening columns while others remain open, and the second O clears the original garbage row. The direct-clear comparison fixture also verifies holes cleared on the first placement are reported distinctly.
- Tests are authored but **not executed**. Build, browser E2E, responsive/mobile review and physical iPhone testing remain unverified. Next: evaluate these comparisons on varied garbage-directed traces and real player replays; review route trade-offs and false/misleading coaching examples before completion.

## 2026-12-24 — per-hole residue evidence connected to route comparison and replay review

- Every bounded multi-piece route comparison now includes `residueTraces`, generated from that exact route's post-lock boards and original-garbage provenance. Each trace follows its original hole through line-clear compaction and 100L refill and records initial cover, residue observations, first observed residue removal, whether a line clear caused it, and whether the garbage row itself was cleared.
- The replay review's four-/five-piece route explanation now reads the first displayed route's residue traces and reports only supported facts: a line clear removed observed residue; residue remains above the hole; residue disappeared but its cause is not established; or the original garbage row itself was cleared. It explicitly avoids calling an earlier cover efficient or inefficient based on residue alone.
- The route-comparison regression now checks that all six original hole columns in its one-row fixture have trace records and that the route clears each tracked garbage row on its first placement.
- This is **per-hole evidence**, not a counterfactual estimate of how many extra placements a cover caused. It does not rank routes or prove a temporary cover was beneficial. A route can only trace holes present in its exact starting position.
- Tests are authored but **not executed**. UI rendering, build, E2E, and mobile layout remain unverified. The next step is a counterfactual same-position/same-queue comparison for covered versus uncovered holes, with no opaque weighted score, followed by varied garbage-directed replay evaluation and human review.

## 2026-12-24 — deterministic multi-lock Cheese replay fixtures added

- Added nine versioned replay fixtures in `packages/sim-core/test/replay-downstack.test.ts`: three fixed seeds each for 10L Cheese, 18L Cheese and 100L Cheese Race. Each replay executes three canonical lock ticks with alternating one-cell horizontal inputs and hard drops, then runs the existing replay downstack analysis over all three confirmed locks.
- The test checks 27 lock observations, exact lock ticks, opening counts, placement-impact evidence, deterministic repeated analysis and the 100L replay's preserved hole sequence/refill progress.
- These are **controlled deterministic input traces**, not human-played runs, a skill benchmark, or a representative player corpus. The simple left/right + hard-drop policy is only a repeatable way to exercise the multi-lock replay path. It does not validate that the coach's recommendations improve player decisions.
- The test is authored but **not executed**. Still required: varied multi-lock traces with deliberate garbage-directed placements, realistic player replay corpus, outcome/route coverage reporting, route-cost human review and exact-head test/build/E2E validation.
- No Blockfish integration was added. It remains a possible external benchmark after matching UTetris and Blockfish rules/queue assumptions.

## 2026-12-24 — deterministic seeded Cheese position corpus added

- Added a 12-case deterministic position corpus in `packages/sim-core/test/replay-downstack.test.ts`: four fixed seeds each initialise 10L Cheese, 18L Cheese and 100L Cheese Race states through the canonical simulation factories.
- Each position is analysed twice through the same replay-position route-search entry point. The fixture compares route status, known-piece horizon, route witnesses, route comparisons and search counters for deterministic repeatability; it also checks node/candidate bounds and that 100L positions carry the exact 100-hole sequence and generated-row cursor.
- This is a reproducible **seeded starting-position corpus**, not a corpus of played replays. It does not yet measure player decisions, route quality after locks, successful clears, upstack choices or outcome diversity. It is not evidence that downstack coaching is complete.
- The test is authored but **not executed**. The next evaluation layer must add deterministic multi-lock player replays across 10L/18L/100L and report outcome/coverage distributions before any Blockfish comparison.
- Blockfish remains **not implemented**: no binary, copied code, runtime package or adapter has been added. Its role remains a future optional 100L benchmark after UTetris can export reproducible, rules-aligned positions.

## 2026-12-24 — exact replay-position route adapter extracted

- Extracted `inspectReplayPositionMultiPieceDownstackRoute` as the shared seam used by sampled replay analysis. It reads the active piece and up to four exact queued pieces from one post-lock `SimulationState`, passes the active pose to canonical placement enumeration, and passes the exact 100L hole sequence plus generated/cleared cursor when present. Incomplete 100L state returns no route rather than receiving synthetic refill data.
- The sampled replay adapter now calls this helper after the existing one-/two-/three-piece checks; its production search limits remain 96 discovered nodes, 12 candidates per node and eight route witnesses.
- Added a deterministic adapter-level test that starts from a replay-reconstructed Cheese Race state, supplies a controlled but realistic Cheese row (nine original-garbage cells and one hole), and checks the active I piece clears it and feeds the exact next generated hole (`garbageHoles[10]`) into the bottom row. This validates the replay-state-to-search-to-refill seam on a realistic one-row shape; it is still a controlled fixture, not a varied-run evaluation.
- The test is authored but **not executed**. Type-checking, test execution, realistic 10L/18L/100L corpus evaluation, residue-cost comparisons and human review remain outstanding. Blockfish remains an external benchmark candidate only; no Blockfish binary, package or runtime integration was added.

## 2026-12-24 — genuine five-placement route fixture added

- Added a second synthetic route-depth fixture with one original-garbage cell and nine open cells in the target row. The known queue is four O pieces followed by an I: the four O placements fill eight open cells, then a vertical I fills the final cell and clears the original-garbage row.
- The test asserts the exact five-piece sequence, that the first four placements do not clear the row, that the fifth does, and that search counters stay within the configured budget.
- This proves only the intended synthetic route shape if the test passes; it is not yet executed and does not establish natural Cheese performance. The search may still truncate on more complex real boards.
- Post-lock 100L replay refill-state coverage is also authored but unexecuted. End-to-end proof that a sampled replay route uses the next generated hole, varied-run evaluation and runtime validation remain outstanding.

## 2026-12-24 — 100L replay refill-state seam covered

- Extracted `getDownstackRouteRefill` as the single adapter helper that copies the exact 100L hole sequence and carries the generated-row cursor, already-cleared-row count and 100L target into bounded route search. It returns `null` when any required field is absent; it does not invent a refill queue.
- The replay test now reconstructs a Cheese Race replay through `createReplayPlayback`, processes a real hard-drop lock, and asserts the post-lock state retains the exact 100-hole sequence and that the adapter helper copies the actual generated-row cursor, cleared-row count and target=100. It also checks non-100L state returns `null`.
- This covers the post-lock replay refill-state adapter seam, but it does **not yet** prove that a multi-piece witness consumes the next generated hole or that a sampled replay opportunity invokes a found route with this cursor. That end-to-end route-witness assertion remains outstanding.
- The four-placement synthetic witness and this new 100L state test are authored but **not executed**. No runtime result is claimed.

## 2026-12-24 — genuine four-placement route fixture added

- Added a deterministic simulation regression fixture with an original-garbage row containing eight consecutive empty cells and a known queue of four O pieces. Each O placement can fill two cells in that row, so a first-clear witness requires four placements; the test asserts the route length and per-placement garbage-clear sequence.
- This closes the earlier gap where a five-piece preview fixture only demonstrated a two-placement route. It does not yet prove a genuine five-placement route.
- The new test is authored but **not executed**. The fixture uses a deliberately constructed multi-opening row to isolate route depth; it is not a representative natural Cheese garbage row or evidence of general solver performance.
- Exact 100L replay-adapter integration and varied real-run evaluation remain outstanding. No test/build/E2E, merge or deployment is claimed.

## 2026-12-24 — coverage audit after longer-route integration

- Re-read `AGENTS.md`, the current PR #10 state, project state, tasks, downstack plan, replay-review specification, simulation search and its tests.
- Static review confirmed that the existing test named “five-piece known preview” uses five known pieces but finds a two-placement route (`O → O`). It therefore does not prove that the search can return a genuine four- or five-placement witness. Added this explicitly to the acceptance gap rather than treating preview length as route depth.
- The replay adapter passes the active replay pose, exact pending pieces and the complete 100L refill state only when all refill fields exist. However, no dedicated end-to-end replay-position fixture currently proves that integration path; the lower-level helper's refill test is not a substitute.
- Corrected stale status text in the downstack plan and replay-review documentation. Replay integration is now recorded as partial; exact 100L integration, true four-/five-placement fixtures, residue-cost coaching and varied-run evaluation remain outstanding.
- At audit start, PR #10's source head was `e82ef8b8b32bdc809884b19a9aad48cb5ce621c7`; five documentation-only commits then updated the plan, review spec, project state, task list and session log. The latest documentation head is `1f6af65ab38249cd9cd661954d7c84eaf3f6fa40`. The PR remains open/unmerged; the latest PR API read returned `mergeable: null` / `mergeable_state: unknown` while GitHub recalculates. The branch is 282 commits ahead and zero behind `main`, with 19 changed files; the repository has 12 branches.
- Exact-head tests/build/E2E remain **not run**. GitHub Actions reports no pull-request runs; the only commit status is Vercel's deployment daily-limit failure, not a test result. The previous GitLab validation pipeline was quota-blocked before runner startup. Connected TestMu has no jobs and no job-submission action. No deployment or merge.
- Next: add a true four-/five-placement deterministic witness fixture and a dedicated exact 100L replay integration fixture; then evaluate real seeded Cheese replays across 10L/18L/100L. Do not declare downstack complete or move to finesse.
## 2026-12-24 — longer-route replay coaching integration

- Sampled Cheese replay analysis now searches for four-/five-piece recovery witnesses when shorter route searches find none and at least four known pieces remain.
- Uses the actual active piece pose and exact 100L refill state when present. No future HOLD is searched.
- Replay review can surface a longer-route key moment and show post-lock board snapshots for each route placement. Tests are authored but not executed; exact 100L integration and varied-run review remain open.

## 2026-12-24 — residue trace correctness refinement

- Residue tracing now includes original hole columns even when already covered by player-built cells, and records whether each hole was initially open.
- Trace status reflects the final observed board; historical residue-clear placement remains separately recorded if a later placement rebuilds residue.
- Tests added for both cases; not executed.

## 2026-12-24 — original-hole residue tracing

- Added `inspectDownstackRouteResidue` to track player-built cells above each initial garbage-row opening through route line clears and 100L refill compaction.
- It records hole openness and residue counts per placement, and identifies residue removed by a line clear above the tracked garbage row. It does not yet prove an extra-piece penalty or appear in replay UI.
- Regression fixtures are authored for natural residue removal and refill row tracking; tests have not run.

## 2026-12-24 — bounded route alternatives and factual comparisons

- Extended the multi-piece downstack search to collect distinct route witnesses (default eight, maximum 32) and compare them from the same initial board and known queue. Each route ends at its first original-garbage clear.
- Added per-route placement count, line/garbage clear totals, remaining openings, occupied cells above remaining openings, and initial/final/peak aggregate/max-height and hole measurements.
- Equivalent states are deduplicated only when their observable line-clear and peak-height histories also match, preserving routes with different temporary-upstack costs; distinct input paths with identical signatures may still be merged. Search-route truncation is explicit. Metrics are observations, not grades; they do not yet prove that residue above a hole costs another placement.
- Added regression tests for distinct routes and route-cap handling. Tests have not been executed. No replay UI or real-run corpus integration yet.

## 2026-12-24 — first bounded multi-piece downstack search prototype

- Implemented `inspectMultiPieceDownstackRoute` in `packages/sim-core/src/replay-downstack.ts`: one-to-five known-piece search, deterministic candidate sampling, a hard cap on total discovered states including queued frontier entries, board/provenance state deduplication, reproducible landing/input-path witnesses and explicit incomplete-search wording.
- Optional 100L refill uses the exact supplied hole sequence, generated-row cursor and already-cleared-row count, preserving the canonical clear-objective-before-top-out/refill ordering. It does not invent pieces or garbage holes.
- This stops at the first original-garbage clear. It does not yet model HOLD, compare full route costs, continue through subsequent clears or appear in replay UI.
- Regression tests were added but have not run. This is implemented source, not validated behaviour. Continue downstack work; do not advance to finesse.

## 2026-12-24 — external downstack solver assessment

- Added `docs/DOWNSTACK_SOLVER_RESEARCH.md` comparing Blockfish, Cold Clear 2, Tetr Online, Zetris and ZetrisV2. Blockfish remains the closest Cheese-specific reference, but is not a runtime dependency or unquestionable oracle. Its old formal release history is a support concern; later repository activity means release age alone does not prove the source has been untouched for five years.
- Decision: implement bounded, inspectable route analysis against UTetris's canonical simulation; use Blockfish only as an optional benchmark when rules, garbage, queue and objective align. No alternative is proven to replace it for Cheese coaching.
- Source review only. No solver was executed or benchmarked; no code/dependency integration and no exact-head validation occurred.

