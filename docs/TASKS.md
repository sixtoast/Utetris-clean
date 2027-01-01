## 2027-01-02 — Finesse eight-lesson browser validation correction

- [x] Inspect run #459 failure: 60/61 Chromium tests passed; simulation/web-input tests and production build passed.
- [x] Identify the failure as an E2E assumption: Next Lesson is correctly gated on completing the current lesson.
- [x] Update the keyboard E2E to complete each remaining canonical reference route before advancing, and verify the final lesson has no Next Lesson button.
- [ ] Re-run exact-head GitHub Actions on correction commit `2b7fd8588328b0f4b00ea05348b610a71c384210`; confirm all eight lessons and the mobile touch journey pass.
- [ ] Only after a green exact-head run, continue with additional mirrored target offsets and broader placement variations.

## 2026-12-29 — CI platform migration

- [x] Standardise the repository on GitHub Actions via `.github/workflows/ci.yml`.
- [x] Add a manual `workflow_dispatch` trigger while preserving pull-request and main-branch push validation.
- [x] Remove the obsolete `.circleci/config.yml` configuration from the Finesse branch.
- [x] Confirm exact PR #26 head run #450 passed 564 simulation, 91 web-input, 14 adapter tests, production build and 61/61 Chromium E2E.
- [ ] Validate the CI migration commit on this branch with a new exact-head GitHub Actions run.
- [ ] Continue Finesse only within the explicitly authorised isolated workstream; do not imply Downstack is complete.

## 2026-12-27 — mobile post-run fix merged; Cloudflare production deployed

- [x] Merge PR [#21](https://github.com/sixtoast/Utetris-clean/pull/21) after explicit owner approval; merge commit `55c5ded13a0366823ce54004fa3c416ec0ba71e0`.
- [x] Exact PR-head GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, production browser build and Chromium E2E, including 390px mobile viewport assertions for Sprint and Cheese terminal actions.
- [x] Reconnect Cloudflare Pages project `utetris` from the legacy `sixtoast/UTetris` repository to `sixtoast/Utetris-clean`, production branch `main`; preserve `npm run build` and `dist/web` settings.
- [x] Enable Cloudflare production Git deployments; Vercel's free build-rate limit remains the reason for using the Cloudflare fallback.
- [x] Cloudflare production deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully; canonical production URL is https://utetris.pages.dev (version URL https://3b0d8e29.utetris.pages.dev). The deployment was built from main commit `92bc6c7b3f60a4364e02a85208be51b7526221df`.
- [ ] User to re-test the loss screen on a physical iPhone/mobile Safari; automated 390px Chromium checks are not device validation.
- [ ] Continue collecting consented real-player Cheese replays and human-review downstack explanations. Downstack remains incomplete; do not start finesse yet.

---

## 2026-12-27 — mobile post-run actions fix (implementation awaiting CI)

- [x] Put a dedicated **Export Replay** action on the result overlay after replay verification succeeds, using the same existing replay download handler.
- [x] Keep the result overlay in a compact single-column mobile layout after Sprint or Cheese ends; bring it into view and preserve a scrollable result card on narrow screens.
- [x] Add Chromium E2E assertions at a 390px viewport for the retry and replay-export actions on failed Sprint and terminal 100L Cheese runs.
- [ ] Run exact-PR-head simulation/web-input tests, production build and Chromium E2E.
- [ ] Review the diff and await explicit owner approval before merge. No deployment without approval.
- **Previous merge:** PR #20 is merged at `2123f878c3338ef373865c0a97792c380ceb9fc4`; post-merge workflow [#178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301) passed all three CI stages.
- **Still outstanding:** real-player Cheese replay coverage and human review for downstack coaching; no physical iPhone/mobile Safari validation.

---

## 2026-12-26 — local human review for replay coaching (CI passed; awaiting merge approval)

- [x] Add a local-only assessment panel to the selected Replay Inspector explanation: accurate, unclear, misleading or unsupported, plus an optional bounded note.
- [x] Keep review records in memory only; no localStorage, server endpoint, upload or automatic telemetry.
- [x] Add an allow-listed, versioned JSON export with replay payload, board/queue state, seeds and generated player/profile identifiers excluded. User notes are included verbatim, so the UI warns against personal details.
- [x] Add unit coverage for field allow-listing, privacy exclusions, bounds, duplicate event ticks, assessment validation and export ordering.
- [x] Add a Chromium E2E for selecting a coaching explanation, saving a review, exporting JSON and restoring the assessment when returning to the same replay placement.
- [x] Exact-head GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) passed simulation/web-input tests, browser build and Chromium E2E on `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`.
- [x] Inspect the exact PR diff and confirm the PR is mergeable with no outstanding review threads.
- [ ] Request explicit owner approval before merging PR [#20](https://github.com/sixtoast/Utetris-clean/pull/20).
- [ ] Inspect new feedback controls on narrow screens and with keyboard navigation; CI is not a substitute for physical iPhone/mobile Safari testing.
- [ ] Collect consented human Cheese replays across 10L/18L/100L and conduct review against the separate original replay. Feedback exports alone do not prove replay fidelity.
- Vercel status is blocked by the free build-rate limit; no deployment was initiated.
- Downstack remains incomplete. Do not start finesse/lookahead/T-spins/openers before the documented completion standard is met.

---

## 2026-12-26 — PR #18 merged; downstack evidence is the next blocker

- [x] PR [#18](https://github.com/sixtoast/Utetris-clean/pull/18) merged into `main` at `6445eea003d6b1f964822ae08aa74cbf51549ae5`.
- [x] Exact PR-head UTetris CI [#171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089): simulation/web-input tests, browser build and Chromium E2E all passed on `185ae51e3baf58876e3426d7b4ef545bc330c943`.
- [x] Exact-head Blockfish adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed.
- [x] Multi-placement replay carries exact piece queue/HOLD state and 100L refill metadata; partial solver-only terminal HOLD extensions are explicitly reported.
- [ ] Obtain and evaluate consented real-player 10L/18L/100L Cheese replays; current benchmark positions are synthetic only.
- [ ] Human-review representative coaching explanations for route fidelity, placement counts, counterfactual claims and clarity.
- [ ] Define evidence coverage and publish limitations before declaring downstack coaching complete. Do not begin finesse/lookahead/T-spins/openers before this review.
- Vercel status check is blocked by its free build-rate limit; no manual deployment was initiated. Physical iPhone/mobile Safari testing remains outstanding.

---

## 2026-12-26 — Complete Blockfish multi-placement replay (PR #18)

- [x] Replay each Blockfish suggestion one hard-drop-delimited placement at a time through UTetris's canonical simulation.
- [x] Preserve active-piece, preview-queue and HOLD state across successive locks, including empty/occupied HOLD transitions.
- [x] Apply exact Cheese 100L refill holes and cursors between placements; report queue exhaustion, malformed segments, top-out and 100L completion explicitly.
- [x] Run the 30-position synthetic benchmark: 537/537 first-placement paths reproduced and fully applied; 13/537 complete lines finished within the known queue; 524/537 ended at Blockfish's terminal HOLD-only extension; 85/537 later landings diverged between no-refill and exact-refill replay.
- [x] Exact source-head CI [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E on `b601973065cfa1a57fd275057e2722daf0f99b61`. Benchmark [#51979129267](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [#51979129286](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- [ ] Validate the documentation follow-up on its new exact head before merge.
- [ ] Obtain explicit owner approval before merging PR #18, as required by `AGENTS.md`.
- [ ] Build a consented, privacy-safe sample of real-player 10L/18L/100L Cheese replays and conduct human review. Synthetic solver output is not human-player evidence. Downstack remains incomplete.

## 2026-12-26 — Blockfish bottom-row objective benchmark (PR #16)

Earlier dated checklists below preserve the state recorded at the time; this section is current.

- [x] PR [#15](https://github.com/sixtoast/Utetris-clean/pull/15) merged at `f30678ce7c18df01c50627f60a76efca27cbe23d`; exact-head and post-merge CI passed.
- [x] Generate deterministic 100L Cheese positions from three fixed seeds, reconstructed through the canonical engine, preserving and fingerprinting the exact refill-hole sequence and cursor.
- [x] Run pinned Blockfish offline and replay every first-placement suggestion through UTetris's canonical SRS/lock/provenance logic.
- [x] Add the optional `initial-bottom-garbage-row-clear` objective. It tracks the original bottom-most garbage row through line-clear compaction and exact refill, and can continue after clearing an upper row. The existing default objective remains unchanged.
- [x] Add a regression proving a target-row clear that immediately tops out is not accepted as a successful recovery.
- [x] Compare no-HOLD first placements with retained UTetris route witnesses, requiring the route's residue trace to clear the initial bottom-most garbage row. Blocked paths and HOLD-classification mismatches are excluded.
- [x] Three-seed smoke [run #79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579): 45/45 suggestions reproduced and were fully applied; zero bottom-row route witnesses. All three bottom-row searches exhausted their node budgets.
- [x] Objective-aligned 30-position run [#44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613): 537/537 suggestions reproduced and were fully applied; zero blocked paths. All 30 bottom-row searches exhausted the 512-node budget; none completed exhaustively and none retained a route. This is inconclusive, not proof of no route.
- [x] Exact code-head CI [run #144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) and post-merge main CI [run #145](https://github.com/sixtoast/Utetris-clean/actions/runs/51974839782): 555 simulation tests, 83 web-input tests, 12 adapter/corpus tests, production build and 56/56 Chromium E2E passed.
- [x] PR #16 merge triggered automatic Vercel production deployment `dpl_JAB2RSR54yuJu9iSN27d6Gba3VSV`, which reached READY. No manual deployment was initiated and no physical-device gameplay test is claimed.
- [ ] Replay complete Blockfish multi-placement lines through UTetris with exact queue/HOLD/refill handling. Current comparison validates only the first placement.
- [ ] Add varied real-player 10L/18L/100L Cheese replays, coverage reporting and human review. Downstack remains incomplete.

## 2026-12-26 — slower successful Sprint record integrity

- [x] PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) merged at `3a7f1737ade07bd1a6d174507bc1d9197f559697`.
- [x] Exact-head run [#43](https://github.com/sixtoast/Utetris-clean/actions/runs/51936413522): 537 simulation tests, 83 web-input tests, production build and 55/55 Chromium E2E passed.
- [x] Confirmed Vercel production deployment for the PR #12 merge commit reached READY.
- [x] Added a deterministic E2E for a slower successful 40-line run preserving the existing faster PB and verified Foundations baseline.
- [x] Initial run [#45](https://github.com/sixtoast/Utetris-clean/actions/runs/51937199149): 537 simulation tests, 83 web-input tests and production build passed; slower-success test passed; 55/56 Chromium E2E passed. The unrelated timer test failed because it waited for an exact `00:00.00` after restart even though the live timer advances immediately.
- [x] Made the timer assertion frame-safe by checking the restarted value remains below half a second.
- [x] Exact-head run [#48](https://github.com/sixtoast/Utetris-clean/actions/runs/51937981874) passed 537 simulation tests, 83 web-input tests, production build and 56/56 Chromium E2E; PR #13 merged at `549ceed4258234122b300fb1cb531b3f795f9b32`.
- [ ] Continue the wider Sprint audit; physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #11 merged; Sprint timer lifecycle audit continued

- [x] PR [#11](https://github.com/sixtoast/Utetris-clean/pull/11) squash-merged at `58780d69880a2e9d77f2b46a0f669de5ad788157`.
- [x] Exact PR-head run [#39](https://github.com/sixtoast/Utetris-clean/actions/runs/51935576492): 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E passed.
- [x] Failed-run E2E verifies starts/history increment, previous PB and Foundations baseline remain unchanged, and the failed replay remains verified/exportable.
- [x] Confirmed Vercel production deployment for the merge commit reached READY.
- [x] Opened PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) with a focused timer lifecycle E2E: timer advances, freezes on pause, resumes, and resets on restart.
- [ ] Validate the final PR #12 head and review the exact diff before merging.
- [ ] Continue the wider Sprint audit; physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #10 merged; Sprint result-record audit started

- [x] PR [#10](https://github.com/sixtoast/Utetris-clean/pull/10) squash-merged at `9c1f1a5aaa1b5553825100864e51ca3eb91f64a6` after exact final PR-head CI passed.
- [x] Exact final PR-head run [#38](https://github.com/sixtoast/Utetris-clean/actions/runs/51934494694): 537 simulation tests, 83 web-input tests, production build, and 54/54 Chromium E2E passed.
- [x] Confirmed Vercel production deployment for the merge commit reached READY; production alias is https://utetris-clean.vercel.app.
- [x] Started the focused Sprint audit with an E2E regression for failed-run record integrity: preserve PB and Foundations baseline, count the failed attempt, and retain its verified replay.
- [ ] Validate the new regression on the exact feature-branch head and inspect the broader Sprint journey before claiming the audit complete.
- [ ] Physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replays, representative coverage, human review, and fair optional Blockfish comparison.

## 2026-12-26 — exact-head validation after replay-inspector visibility fix

- [x] Confirmed replay-derived downstack practice retains the Replay Inspector only when a verified source replay exists; ordinary active gameplay still hides it.
- [x] Exact PR-head GitHub Actions run [#36](https://github.com/sixtoast/Utetris-clean/actions/runs/51933561534) passed on `c6eff8e1bdae7ba8edc58b555cf3fada567712d8`.
- [x] Simulation tests: 537 passed; web-input tests: 83 passed; production build passed; Chromium E2E: 54/54 passed.
- [x] Confirmed the Sprint keyboard start/pause/resume journey, including focus transfer, and replay-derived Cheese practice/export visibility both pass in Chromium.
- [ ] Update the final project-state, task, session and analysis/review documentation; validate the resulting documentation commit on exact head.
- [ ] Complete final PR diff/history/review-thread inspection and merge only after the final documentation commit is green.
- [ ] Physical iPhone/mobile Safari testing remains outstanding.
- [ ] Downstack completion remains blocked on varied real-player replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-25 — bounded downstack route-search correction

- [x] Replace the accidental breadth-first frontier traversal with actual bounded depth-first traversal.
- [x] Order sampled candidates by how many original-garbage openings they fill; this affects search order only and is not a move-quality score.
- [x] Correct the two O-piece route-comparison fixtures to contain two separate, individually clearable two-cell openings.
- [x] Update the node-budget regression to describe and assert depth-first discovery behaviour.
- [ ] Validate simulation/web-input tests, production build and Chromium E2E on exact head `f98bffe77d15b68e7037948ccc68fb5aa36b4779` (Actions run [#17](https://github.com/sixtoast/Utetris-clean/actions/runs/51771880384)).
- [ ] Recheck Sprint keyboard E2E and physical iPhone separately.

## 2026-12-25 — Sprint Space resume isolation

- [x] Assert that Space resumes a paused run without also hard-dropping or locking the active piece.
- [ ] Execute the focused Sprint keyboard journey on the exact PR head; then run the wider checks.


## 2026-12-25 — PR diff documentation integrity

- [x] Review the complete PR diff and identify the accidental replacement of the 1,009-line project-state history with only the recent update log.
- [x] Restore the original project-state history and retain the recent branch updates, with a new authoritative status section at the top.
- [ ] Recheck the final PR diff and exact-head validation before merge.


## 2026-12-25 — Sprint native keyboard control activation

- [x] Preserve native Enter activation for focused buttons rather than consuming it as a game key.
- [x] Preserve native Space activation for focused buttons, with the deliberate active-play exception that Space on the focused Pause button remains hard drop; when paused, Space activates Resume.
- [x] Extend the Sprint controls journey regression to cover Space hard drop while active, Enter pause, Space resume, Escape pause and visible-control resume.
- [ ] Execute the focused Sprint E2E and broader exact-head suite; inspect narrow viewport and physical iPhone separately.


## 2026-12-24 — Sprint keyboard-start focus coverage

- [x] Extend the Sprint start/pause/resume browser test to start from the visible overlay using Enter, then assert focus transfers to the visible pause control.
- [ ] Execute the focused browser test and broader suite on the exact PR head; physical iPhone validation remains separate.

## 2026-12-24 — balanced Sprint and downstack workstreams

- [ ] Audit the complete Sprint player journey against the v0.1 ruleset and existing tests: start/restart/pause/resume, timer/result semantics, input/focus, replay capture/review, local records and responsive controls.
- [x] Fix the evidenced focus loss when the start overlay is hidden; transfer focus to the visible pause control and update its E2E expectation.
- [ ] Run the focused Sprint E2E and broader exact-head suite when a free runner is available; verify on a physical iPhone separately.
- [ ] Close downstack's existing real-run/human-review and validation gaps without adding solver depth or synthetic-only work unless a concrete blocker requires it.
- [ ] After Sprint audit, select the next highest-value solo-play milestone from the roadmap; do not wait for downstack completion to make unrelated player-facing improvements.

## 2026-12-24 — Sprint start focus hand-off

- [x] When starting from the visible run overlay, move keyboard focus to the visible pause control after the overlay is hidden.
- [x] Update the Sprint start/pause/resume E2E expectation to verify focus remains on visible, actionable UI.
- [ ] Execute the focused Sprint E2E and the full suite on the exact branch head; inspect desktop and narrow-screen behaviour.
- [ ] Continue the wider Sprint completion review rather than treating this accessibility fix as Sprint completion.

## 2026-12-24 — synthetic route depth and outcome reporting

- [x] Report each found witness's placement depth.
- [x] Report each run's Cheese target, confirmed lock count, original garbage rows cleared and terminal status.
- [ ] Execute and inspect the diagnostic output; distinguish route discovery from actual garbage-clearing outcomes.
- [ ] Add varied real player replays and human review.

## 2026-12-24 — measurable solver-guided trace coverage

- [x] Count route-guided, direct-clear-guided and fallback placements in the synthetic corpus.
- [x] Emit the coverage distribution as a test diagnostic and ensure every replay lock is accounted for.
- [x] Set each replay's validation duration ceiling from its actual deterministic duration.
- [ ] Execute focused tests and inspect the reported distribution; still blocked by unavailable free runner/local checkout.
- [ ] Add real player replays and human review before completion.

## 2026-12-24 — solver-guided Cheese trace coverage

- [x] Add deterministic solver-guided synthetic replay traces across 10L, 18L and 100L Cheese.
- [x] Execute chosen route/direct-clear input paths through the canonical tick engine and reconstruct the same run from replay events.
- [x] Check deterministic replay-derived coaching observations and one lock per selected placement.
- [ ] Execute the focused simulation tests and inspect the trace distribution; the new test is authored but unexecuted.
- [ ] Add real player replay evaluation and human review before making downstack completion claims.

## 2026-12-24 — alternative route outcome context

- [x] Show each retained alternative's first-placement board together with its complete bounded witness outcome (garbage rows, placements, lines, peak maximum-height increase and remaining holes).
- [ ] Browser-verify the route panel at desktop and narrow widths; then expand garbage-directed trace coverage and human review.
- [ ] Run exact-head unit tests, production build and E2E when a free runner is available.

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
## 2026-12-24 — connect bounded longer routes to replay review

- Sampled Cheese replay positions now run the bounded four-/five-piece route search only when no direct, two-piece or three-piece witness was found and at least four exact upcoming pieces are available.
- The first search piece starts from the replay's actual active pose; future HOLD is not searched. For 100L, the search receives the exact hole sequence and generated/cleared row cursors from replay state.
- Replay review can identify a four-/five-piece recovery key moment and display the post-lock board after each placement in a horizontally scrollable five-stage sequence.
- Search budgets remain bounded (96 nodes, 12 candidates per node, eight route witnesses; at most eight replay positions). It runs during replay analysis, not the live input loop.
- Added tests for key-moment labelling and replay evidence exposure. Tests are authored but **not executed**; exact 100L replay integration still needs a dedicated fixture.

## 2026-12-24 — correct covered-hole tracing and final-state reporting

- Changed residue tracing to enumerate original hole columns from garbage provenance, including holes currently covered by player-built cells. Added `initialHoleOpen` to distinguish a covered hole from cells stacked above it.
- Changed trace status to describe the latest board while preserving the first historical residue-clear placement separately. Later placements that rebuild residue now report `residue-remains`.
- Added regression fixtures for a covered original hole and residue rebuilt after a natural clear. Tests are authored but **not executed**.

## 2026-12-24 — trace residue above original garbage holes

- Added `inspectDownstackRouteResidue` to follow each initial original-garbage row and open column through route snapshots, line-clear compaction and 100L refill.
- Records player-built cells above each hole, whether the hole remains open, and whether residue disappears after a line clear above the tracked garbage row. It distinguishes garbage-row clear, residue-cleared-before-garbage, residue remaining, no observed residue and row shifted out.
- Added fixtures for a reproducible T placement clearing a player-built row above a garbage hole and for an uncleared row tracked through a bottom-row clear plus refill. Tests are authored but **not executed**.
- This is exact row/column observation, not yet proof of extra placements avoided/required; no counterfactual route comparison or replay UI integration yet.

## 2026-12-24 — collect and compare bounded downstack route alternatives

- Extended `inspectMultiPieceDownstackRoute` to retain up to eight distinct terminal board/provenance witnesses by default (hard cap 32), rather than returning immediately on the first original-garbage clear. Each witness stops at its first garbage clear and routes are discovered by piece depth.
- Added factual per-route comparisons: placements to clear, total lines, original-garbage rows, rows without original-garbage provenance, remaining garbage openings, occupied cells above surviving openings, and initial/final/peak stack-height and hole metrics.
- Equivalent terminal states with identical piece depth, line-clear total and peak-height history are deduplicated; distinct measured upstack histories are retained. Route-limit truncation is explicit and makes the search incomplete. Different input histories with the same signature can still be merged.
- These are descriptive measurements, not route grades. Non-garbage rows cleared are not automatically labelled as residue, and occupied cells above a remaining opening are not asserted to require an extra placement.
- Added regression fixtures for multiple distinct routes from the same position and route-cap truncation. Tests are authored but **not executed**. Replay UI integration, exact residue lineage, and real-run evaluation remain outstanding.

## 2026-12-24 — implement first bounded multi-piece downstack search

- Added `inspectMultiPieceDownstackRoute` to the simulation package. It searches one to five exact known pieces, deduplicates board/provenance states, and enforces configurable caps on total discovered states (including queued frontier states) and per-state candidate sampling, preventing the frontier from growing beyond the node budget.
- Route witnesses preserve each landing/input path and post-resolution board + original-garbage mask. Optional 100L refill uses only the supplied deterministic hole sequence, generated-row cursor and already-cleared-row count; it preserves the canonical engine's clear-objective-before-top-out/refill ordering.
- Search stops at the first original-garbage clear; it does not yet compare complete routes, measure residue cost, search HOLD or integrate with replay review. No route within a bounded search is not described as impossible.
- Added unit tests for a multi-piece witness with a five-piece preview, exact refill, budget-limited no-route wording, queued-frontier state caps and the five-piece horizon. Tests are authored but **not executed**; no runtime or CI validation is claimed.
- Continue on PR #10's existing branch. Next: validate this core increment, then add multi-route comparison and integrate it into selected replay positions.

## 2026-12-24 — assess Blockfish maintenance and solver alternatives

- Reviewed Blockfish's formal release history separately from repository activity. The release age is a valid maintenance concern, but GitHub's organisation listing reports later source activity (13 July 2025), so the source should not be described as untouched for five years.
- Compared Cold Clear 2, Tetr Online, Zetris and ZetrisV2. None is established by the available evidence as a direct Cheese downstack replacement; their objectives and/or coaching outputs differ.
- Added [DOWNSTACK_SOLVER_RESEARCH.md](DOWNSTACK_SOLVER_RESEARCH.md) with evidence, licensing notes, fit assessment and a fair benchmark approach.
- Decision: implement bounded route analysis in UTetris's canonical simulation engine; retain Blockfish as an optional, ruleset-aligned external benchmark. No dependency, external code or service added.
- Source review only: no candidate was executed or benchmarked. PR #10 remains open/unmerged; no exact-head test run is claimed.

## 2026-12-24 — distinguish downstack clear objective from run survival

- Preserved the existing training rule: clearing the target original-garbage row completes the clear objective, even if the same lock also tops out.
- Improved objective and player-facing feedback so a same-lock top-out is explicitly disclosed as "objective complete, run topped out", rather than implying the player survived.
- Corrected the regression fixture to use the simulation's real terminal status, `failed`, and assert the explanatory message.
- This is a focused UX/test clarification; no simulation rules, replay format, or pass-history semantics changed.
- Exact-head tests and browser E2E have not run. PR #10 remains open and unmerged.

## 2026-12-24 — cover Cheese Race refill fidelity in downstack practice

- Added a regression test for replay-derived downstack challenges created from the 100-line Cheese Race ruleset.
- The test asserts preservation of the 100-row target, garbage generator version, complete future hole sequence and generated-row cursor. It also asserts that changing a future refill hole changes the canonical practice-position identity.
- This closes a coverage gap: replay-placement retries already had a 100L refill-sequence test, but downstack challenges did not.
- This is authored test coverage only; the current exact PR head has not been executed because available CI runners are quota-blocked and no confirmed free cloud runner is configured.

## 2026-12-24 — verify replay downstack HOLD behaviour

- Added a player-behaviour regression test: pressing HOLD in a replay-derived challenge whose source turn already used HOLD must leave the active piece, held piece and queue unchanged.
- This supplements the earlier state-copy and position-identity assertions; it proves the canonical simulation engine enforces the preserved restriction during the retry.
- Exact-head test execution remains blocked; this is authored coverage, not a passing test result.

## 2026-12-24 — preserve HOLD availability in replay-derived downstack practice

- Static review found that replay-derived downstack drills rebuilt the board, garbage field and queue but inherited the fresh-scenario default for `holdUsedThisPiece`. A position reached after using HOLD could therefore offer an extra HOLD during practice, and the position identity did not distinguish the two HOLD states.
- The drill now carries the selected position's HOLD-used flag into its initial state and includes that flag in its canonical scenario key. Regression coverage asserts both exact state preservation and distinct identity for different HOLD availability.
- Updated `docs/REPLAY_GAME_REVIEW.md` to record the preserved state.
- Commit: `1f7e5585e08dc1926e0528e597f29ee4e3075b14`. Exact-head unit tests, browser E2E and build have **not** run. PR #10 remains unmerged; do not treat this static fix as validated.
- Depot was checked as a possible validation route: no UTetris repository or CI runs are registered in the connected Depot organisation, and the usage endpoint did not expose an included allowance or plan status. No Depot job was started to avoid risking charges under the R0 constraint.

## 2026-12-24 — community-informed garbage-opening coaching

- Reviewed player downstack guidance from Tetris Concept, the TETRIS-FAQ Cheese guide and How to Tetris, plus community tools Blockfish, four-tris and Fumen.
- Changed replay review focus priority so a recorded lock that covers previously empty cells in a surviving original-garbage row, with no immediate clear for the next piece, takes precedence over a generic sampled-alternative comparison.
- The coach now names the affected columns and explains the potential extra upstack required before reaching the garbage. It remains a cue, not a mistake verdict.
- Blockfish is retained as a future benchmark/reference only: it is a separate Rust Cheese solver under LGPL-2.1, not a drop-in dependency. No external code or dependency was added.
- Added a regression assertion for exact affected-column coaching. Exact-head tests/build/E2E have not run; no runtime validation is claimed.

## 2026-12-24 — specify next-stage community-informed downstack analysis

- Added [docs/DOWNSTACK_ANALYSIS_PLAN.md](DOWNSTACK_ANALYSIS_PLAN.md) covering an explicitly bounded search over up to five known preview pieces, original-garbage row tracking, real residue cost, temporary-upstack and dirty/non-linear route comparisons, board-centred route review, and fair Blockfish benchmark criteria.
- Grounded the scope in Tetris Concept, TETRIS-FAQ Cheese guidance, How to Tetris' advanced downstacking material, Blockfish's own README/licence, and Four-tris practice references.
- Important correction to overly simple coaching: covering a hole is not automatically a mistake. Residue can clear naturally, and a temporary upstack or dirty placement can create a better continuation. Existing access warnings must remain cues, not grades.
- This is a documented design/roadmap increment only. No five-piece search, route-cost engine, new dependency or solver integration has been implemented yet. Existing analysis remains bounded to direct, two-piece and three-piece witnesses.
- Exact-head tests/build/E2E remain unrun; no runtime validation is claimed.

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

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Replay-derived attempts are tracked locally against the exact board, garbage mask, active piece, queue and witness window; repeat guidance is limited to the same exact position. PR #4 added exact-position history, and PR #6 made its identity ruleset/randomiser-version-aware and showed that history during practice. PR #8 added descriptive cross-run sample summaries across distinct seeds, separated by witness window, Cheese target (10L, 18L or 100L), garbage generator and mechanics version. It was squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`; source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, production build and 54/54 Chromium E2E tests. Pass rates are attempt-weighted and shown with distinct seed/position counts; they are not a skill rating. The next increment adds an earliest-retained-completed result per exact position so repeated retries do not dominate every summary. PR #10 also introduces an interactive replay game review: a chronological lock list selects the corresponding post-lock board state, updates evidence-based coaching, and shows the observed landing beside bounded geometric alternatives. See [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md) for the interaction design, evidence rules, limitations and next stages. The position-balanced evidence passed GitLab pipeline 3244391568. The first interactive-review snapshot passed pipeline [3244414388](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244414388) with 519 simulation tests, 70 web tests, a production build and 54/54 Chromium E2E tests. Final exact-source pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066) passed 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests, including the live-Cheese alternative comparison. All 13 changed files matched between GitHub and GitLab. Validate the player journey across varied Cheese runs and define a defensible completion standard before moving on to finesse.

## Replay review increment — PR #10

The review now also has evidence-based **Previous / Next key moment** navigation across its sampled move list. In Cheese replays it promotes exact replay-derived direct-clear, two-piece setup, three-piece recovery and blocked/narrowed original-garbage opening witnesses ahead of generic line-clear/hole/height events at the same tick. Destinations must match a sampled move-list entry; detail text explains the bounded untimed witness. Every destination remains selectable in the move list. No severity threshold or strategic move grade is inferred. Unit and seeded Sprint browser E2E coverage were added; all 15 changed PR file contents match exactly in the GitLab validation mirror, including the three follow-up status-document updates; pipeline [3244554783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244554783) was rejected before runner startup with `ci_quota_exceeded`, so no tests ran.

The review now supports move selection, post-lock board navigation, factual coaching, bounded alternative-board comparisons and a one-placement retry from the exact pre-lock replay state. The retry is verified by re-executing its inputs through the canonical tick engine, compares the original landing and full resulting board, preserves Cheese/100L state and HOLD availability, exposes a retry action after review, and returns to the original review. It is deliberately not a move grade and does not affect Sprint records or persistent practice history. Unit and seeded browser E2E coverage were added. Exact-source GitLab pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before runner startup due to exhausted CI quota; this is blocked validation, not a code-test failure. Subsequent HOLD-state and retry-action corrections are also unvalidated and require a fresh exact-head pipeline when quota is available. A fresh Vercel preview was blocked by the free daily deployment limit. The latest available preview is from an earlier commit and is not valid evidence for the retry feature.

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


## Long-run replay key-moment alignment — PR #10

The 200-placement move-list sampler now reserves the exact ticks used by the Cheese downstack key-moment analysis, then samples the remaining slots across the replay. This keeps every bounded downstack key moment selectable on long runs without increasing the list cap; original move numbers remain intact. A 401-placement unit test was added. Validation has not run locally or in CI; keep PR #10 open until exact-head checks pass.


The latest documentation checkpoint is `e97be61d7601a9835181bc1137db8d26bf8e275c`; the long-run move-list fix itself is in implementation commit `f6f37e84055d4287210e13a841ab6807218bf846`. Exact-head tests/build/E2E remain pending. The Vercel check is a deployment-rate-limit failure, not a test result.


## Progressive replay retry hints — PR #10

The retry's fixed generic hint text has been replaced with a three-step sequence grounded in the selected replay lock: piece/stack observation, recorded orientation and column relative to the retry's starting orientation, then exact pose and line-clear outcome. The final hint explicitly avoids claiming optimality. A focused unit regression test verifies the evidence is reflected accurately. Exact-head CI remains blocked by GitLab's exhausted quota; do not merge until validation succeeds.


## Cheese terminal paint responsiveness

A mobile Safari report showed a frozen Cheese board with no result panel. Replay verification and multiple coaching inspections were running synchronously immediately after the result overlay was revealed. The focused fix defers that work until after a browser frame/task boundary and guards against stale completion after a retry. A 390×844 Cheese terminal E2E viewport was added. Exact-head validation is pending; do not merge or deploy until checks pass.


## Cheese result actions — merged; physical verification pending

PR #23 was squash-merged to `main` at `46a286d805358aea003e7fa7a48a891aaba1b998` after exact-head simulation/web-input, browser build and Chromium E2E checks passed. Cheese retry explicitly restarts the same seeded challenge; verified replay export is no longer gated by optional coaching inspection. The 390×844 browser regression journey passed. Physical iPhone verification remains outstanding, and production deployment requires explicit owner approval.


## Cheese result-screen responsiveness follow-up — validation pending

The owner confirmed that PR #23's deployed fix still leaves both Cheese result actions unusable on iPhone, including on the exact deployment URL. The mobile-sized Chromium click test was insufficient evidence of Safari touch behaviour.

The follow-up keeps the verified replay export and retry controls out of the synchronous coaching-analysis path. Cheese replay coaching is now prepared only after the player explicitly selects **VIEW RUN ANALYSIS**; the verified replay summary/playback and export remain available first. The focused E2E journey now uses a Playwright context with mobile emulation and touchscreen taps rather than desktop-style clicks.

This is a targeted hypothesis-driven correction, not proof of an iPhone fix. Exact-head CI, production build, browser E2E and physical iPhone Safari verification remain pending. Do not merge or deploy until the exact PR head passes CI and the owner can retest the live result screen.


### Owner observation: challenge-length-specific delay

The owner reports that the frozen result screen and missing replay reproduce on Cheese 10L and 100L, while 18L eventually recovers and displays the updated result. This supports a workload-sensitive main-thread blocking hypothesis but does not prove it. The PR #24 mobile touchscreen regression journey now covers 10L, 18L and 100L separately, requiring replay export and same-challenge retry on each.


### CI finding — PR #24 run 52029872918

The first mobile E2E attempt timed out on the 10L and 18L cases because the test waited only for `TOP OUT`. Cheese can also terminate successfully with `CHEESE CLEARED`; the test did not accept both valid terminal outcomes. The custom browser context also closed during timeout teardown and masked the original assertion, so teardown now tolerates an already-closed context. The regression now waits for either terminal status before checking replay export and same-challenge retry. This corrects the test assumption; it does not establish the original iPhone bug is fixed. Re-run exact-head CI before any merge.


### CI finding — PR #24 run 52030649983

Simulation/web-input tests passed (88 tests) and the production browser build passed. Chromium E2E passed 56 tests, then the new 10L touchscreen journey timed out waiting for `#mode-cheese-button`: the test created its own browser context but never navigated that page to the app. The 18L and 100L journeys did not run. Commit `b115fce1273f6cc22cc58d2e84147ba239965904` sets a base URL and explicitly loads the app before tapping. This is a regression-test harness fix only; it does not prove the iPhone Safari issue is fixed. Await a new exact-head CI run.


### PR #24 accuracy correction — replay capture versus verification

The latest exact-head CI run `52032098601` passed, including the 10L/18L/100L touchscreen-emulated journeys. Code review found that `createReplayPlayback()` validates the replay envelope and creates its initial state, but does not execute the event stream to the terminal tick. The Cheese result UI therefore must say **captured**, not **verified**, until playback reaches the end and `expectedResultVerified` becomes true. The result path still exposes export after structural validation; this wording correction does not claim full replay verification or physical iPhone Safari success. PR #24 remains open and unmerged pending a fresh exact-head CI run for this correction and owner device retest.

---

## 2026-12-29 — Finesse Foundations isolated implementation awaiting valid test execution

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) is open, draft and mergeable.
- **Current source head before this documentation checkpoint:** `860e4f2c2c02f4bffade1e827e0f6347c2660db2`.
- **Owner decision:** finesse training is authorised to proceed concurrently with Downstack. This is an explicit exception to the normal sequencing gate, not a declaration that Downstack is complete. Keep the branches and source changes isolated.
- **Scope review:** the PR currently changes only `apps/web/e2e/finesse.spec.ts`, `apps/web/index.html`, `apps/web/src/finesse-scenarios.ts`, `apps/web/src/finesse-training.ts`, `apps/web/test/finesse-scenarios.test.ts` and `docs/FINESSE_TRAINING_PLAN.md`. No main game loop, shared simulation/input module, replay review or Downstack implementation is changed.
- **Implemented:** first guided T-piece open-field lesson; target generated and verified through canonical simulation; exact four-cell lock check; keyboard/touch controls; isolated modal input capture; retry and versioned local attempt/pass history. No speed score or optimality claim.
- **Tests:** focused unit tests and keyboard/touch Playwright E2E have been authored. They have **not** been executed locally or validated in CI.
- **CI constraints:** repository records say CircleCI usage is exhausted. The GitLab Beta mirror project currently has no matching Finesse branch; its latest validation pipeline failed immediately with `ci_quota_exceeded` before a runner started. Do not treat that as a test failure or passing evidence. A GitHub Actions run exists but is not accepted as project CI because UTetris instructions prohibit using GitHub Actions.
- **Environment:** a local clone attempt was blocked because this execution environment could not resolve `github.com`; no local test result is claimed.
- **Preview:** Vercel status for the source head was `success` and its preview deployment reached `READY`; this proves preview build availability only, not test correctness. Preview: https://utetris-clean-qzdk7h5qi-sixtoast1.vercel.app.
- **Not done:** no merge, no production deployment, no physical iPhone Safari test. No paid service was used.
- **Next:** obtain an approved no-cost runner or local execution path, run the focused unit test, browser build and keyboard/touch E2E on the exact updated head, fix failures, then review the final diff. Do not expand lesson coverage until this first milestone is validated. Downstack work must continue independently.


## 2026-12-29 — Finesse now reuses the gameplay touch panel

The Finesse lesson temporarily moves the existing Sprint `.touch-controls` element into its modal and restores that same element on close. Capture-phase input routing sends touch events to the isolated lesson simulation before main-game handlers can enqueue them. The full existing control set remains available, including left/right, soft drop, both rotations, HOLD and hard drop. Shared `controlTapReleaseTick` timing is used for soft-drop taps. An E2E regression now checks panel relocation, target completion and restoration.

Source commit: `61f27319cbb8b03682088fc508deffe1d6a31f76`. E2E update: `7b20b45e197a979bf6e30ba8b3e38aba7ac29ced`. Research/implementation note: `docs/FINESSE_TRAINING_PLAN.md`.

Tests remain authored but unexecuted; no local test run or accepted CI validation is claimed. No merge or production deployment. Downstack work was not modified and remains incomplete.


## 2026-12-29 — Finesse lesson keyboard accessibility correction

Static event-flow review found that the lesson's window-capture key handler stopped Enter/Space before focused native lesson buttons could receive their activation. The handler now allows those two keys through for focused buttons; the main game's existing key handler already ignores Enter/Space on focused buttons, preventing accidental gameplay actions. Escape and gameplay keys remain isolated while the modal is open. The keyboard E2E journey now focuses Retry and activates it with Enter before continuing the successful placement route.

This is a targeted source/test correction. The regression is authored but has not been executed; no runtime validation is claimed.


## 2026-12-29 — keyboard E2E focus handoff

The keyboard regression now explicitly returns focus from the Retry button to the lesson board after verifying native Enter activation. This ensures the following X / ArrowRight / Space sequence is interpreted as gameplay input rather than a second native button activation. The E2E is authored only; it has not been executed.


## 2026-12-29 — Finesse mobile touch controls stay docked

Player feedback confirmed that, although the reused Sprint touch-control element worked inside Finesse, it scrolled away with the lesson content. Root cause: the main game's fixed-bottom mobile rule is scoped to `.main-content:has(#run-status.status-running) .controls-section .touch-controls`; moving the same element into the Finesse modal means it no longer matches that selector.

The Finesse modal now uses a full-viewport mobile layout with a separately scrolling lesson body and a fixed-bottom touch-control dock. It mirrors Sprint/Cheese spacing, button sizing, dark dock treatment and `env(safe-area-inset-bottom)` handling. The existing shared touch panel and input routing are unchanged. The mobile E2E journey now checks computed fixed positioning, viewport-bottom alignment before and after scrolling the lesson body, then completes the placement and checks that the panel is restored on close.

The regression and CSS correction are committed but remain unexecuted. No runtime or physical-device validation is claimed.


## 2026-12-29 — Finesse Foundations current-head review

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) remains open, draft and mergeable.
- **Exact reviewed head:** `691df76cadca313d392bb9b7aa7b947ecc84fdf5`. The PR currently contains the isolated Finesse module, canonical-simulation T-piece scenario, keyboard/touch Playwright coverage, and mobile fixed-bottom dock regression.
- **Code review:** re-read root `AGENTS.md`, the Finesse source/scenario, focused scenario tests, E2E tests, training plan, and current project/task/session records. No source changes were made to Downstack, replay review, the main game loop or shared simulation/input modules.
- **Test coverage present:** deterministic target generation and exact four-cell lock unit tests; keyboard wrong-attempt/retry/pass journey; mobile panel relocation, fixed viewport docking before/after lesson scrolling, touch placement and restoration on close.
- **Execution status:** these tests remain authored but unexecuted in an accepted environment. CircleCI is still recorded as quota-exhausted; no CircleCI result is available for this head. GitHub Actions run [#403](https://github.com/sixtoast/Utetris-clean/actions/runs/52414457929) reports success, but GitHub Actions is explicitly not an accepted UTetris CI provider and is not counted as validation.
- **Preview status:** Vercel's latest READY preview for this branch is commit `ba5e718daf606ce2514cd01026f44d4d1ccbfac9`, which predates the fixed-bottom dock and latest keyboard correction. The exact reviewed head has a Vercel failure status due to the free build-rate limit. Do not present the older preview as containing the current changes.
- **Review state:** PR #26 has no outstanding inline review threads. It remains unmerged; no production deployment or physical iPhone Safari validation is claimed.
- **Next Finesse action:** obtain an approved no-cost execution path for the focused unit test, production build and Playwright E2E on the exact head. Do not expand the lesson set until this first lesson is validated. Downstack remains a separate, incomplete workstream.


## 2026-12-29 — Finesse keyboard E2E initial focus correction

Static browser-behaviour review found that `dialog.showModal()` moves focus into the modal, normally to its first focusable element. In this lesson that is the Close button, so the keyboard E2E's first Space press could activate Close rather than send a hard-drop input to the simulation. The test now explicitly focuses the focusable lesson canvas before its first gameplay key. The later Retry/Enter native-button activation and return-to-board handoff remain covered.

This corrects the test's initial focus assumption; it is not a runtime test result. The updated Playwright test remains unexecuted pending an approved no-cost runner. No gameplay source change was needed.


## 2026-12-29 — Finesse Foundations Lesson 02

- Add the mirrored open-field T-piece exercise: counter-clockwise rotation, one leftward movement, then hard drop.
- Generate its target through the canonical simulation; keep exact four-cell lock matching as the sole pass condition.
- Add unit coverage and extend the keyboard E2E journey through both lessons.
- Validation for this increment is pending. Previous supplementary GitHub Actions evidence on the prior PR head passed the original two Finesse E2E journeys, all 61 browser tests, `npm test` and the browser build; it is not accepted CircleCI validation.


---

## 2026-12-29 — Finesse guide research completed

- Added [docs/FINESSE_GUIDE_RESEARCH.md](./FINESSE_GUIDE_RESEARCH.md), reviewing TetrisWiki movement tables and wall-finesse material, Hard Drop finesse, How to Tetris, TETR.IO's handling FAQ, Orz's practical finesse tutorial, d-002's trainer, FOUR's situational-finesse material, Galactoid's guide and two Tetris skill-acquisition papers.
- Main finding: route tables are specific to their gravity, rotation and DAS/ARR assumptions. They are useful references, not scripts to copy into UTetris. All UTetris routes must be checked against canonical sim-core and exact locked cells.
- Curriculum decision: current two T-piece lessons are a small UI/mechanics demonstration, not complete finesse foundations. Next content milestone is canonical open-field coverage for all seven pieces and meaningful target offsets; then teach wall charge/tap-back, wall/floor/stack kicks, timing boundaries and mixed no-hint transfer practice.
- Group movement patterns progressively rather than presenting a large memorisation table. A single pass is not mastery; no score or global-optimality claim.
- No external code/media/dependencies copied. Research limitations and licence caveats are recorded in the research document.
- Current PR #26 head before this research documentation: `a0702d50551728ba83fef086fe5eeface5686f40`. PR remains draft/open. Current-head validation remains unavailable: no accepted CircleCI result, no GitHub Actions run counted, Vercel check blocked by free build-rate limit. No merge, deployment or physical-device validation.


## 2026-12-29 — Finesse research expansion 2

- Expanded [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md) with the tetris-io practice-pack system, Tetresse, WinterNebs' TETRIS-FAQ, TETR.IO mechanics and handling, FOUR SRS kick visuals, a deterministic DAS/ARR engineering spec, and adjacent learning/transfer research.
- New design finding: separate exact correct placement, consistent technique and proven minimum-input finesse. A correct non-minimal placement must not be marked as an incorrect placement.
- New drill-design evidence: repeat missed drills, progressive/requested hints, first-try/assisted/no-hint tracking, deterministic mirrored cases and mixed transfer practice are promising patterns from existing practice tools; they remain product hypotheses until tested with UTetris players.
- Audited UTetris source: 240 Hz; immediate movement on fresh horizontal key-down; DAS 40 ticks (~166.7 ms); ARR 8 ticks (~33.3 ms); opposite-direction fallback after release starts a fresh DAS without immediate movement. External TETR.IO/Jstris handling recommendations are not portable.
- Next test matrix must include DAS/ARR deadlines, release/reversal cases, mirrored seeded drills and canonical exact-cell verification. Minimum-input labels additionally require explicit cost and complete search.
- No external code, diagrams, assets, dependencies or paid services copied/added. No player study or external trainer execution claimed.


## 2026-12-29 — Finesse current-head continuation checkpoint

- Repository: `sixtoast/Utetris-clean`; branch: `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26).
- Exact reviewed head at checkpoint: `2678dacfe37e714d3c44f9f24ce35c09b8fe9e1d`.
- The research register `docs/FINESSE_GUIDE_RESEARCH.md` contains the two completed research passes (21 source-register entries), including mechanics applicability, evidence limits, licensing/reuse decisions and the UTetris 240 Hz / DAS 40 / ARR 8 source audit.
- Re-read `AGENTS.md`, the Finesse plan, task/state/session records, scenario generator, lesson input routing, focused unit tests and Playwright journeys. Static review found no sufficiently evidenced defect to justify a source edit. The lesson corpus remains at two guided T-piece placements; no seven-piece expansion was made because the first milestone's exact-head validation gate is still unmet.
- Live repository check: default branch is `main`; PR #26 is open, draft and currently reported mergeable; PR #25 remains the separate Downstack workstream. No review threads were returned for PR #26.
- Exact-head combined status currently reports only the Vercel `build-rate-limit` failure. No accepted CircleCI result is available for this head. GitHub Actions run [#441](https://github.com/sixtoast/Utetris-clean/actions/runs/52416388709) was in progress at the time of inspection, but GitHub Actions is not an accepted UTetris CI provider and is not counted as validation.
- The authored Finesse unit and browser tests have not been executed on this exact head in an accepted environment. No local build/test, CircleCI pass, physical iPhone Safari test, merge or deployment is claimed.
- No source code, dependencies, paid services or deployment settings were changed in this checkpoint. This was a review/documentation continuation only.
- Next action: establish an approved no-cost execution path for the existing focused unit test, production build and keyboard/touch Playwright journey on the exact current head. Fix any reproduced failures, then reassess whether to expand the deterministic seven-piece scenario set. Keep Downstack separate and do not merge or deploy without the required approval.


## 2026-12-29 — FOUR reference audit and roadmap mapping

- [x] Review FOUR's complete visible top-level catalogue and document the research synthesis in [FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md).
- [x] Record source scope, topic inventory, teaching implications, evidence limitations, and the site's explicit all-rights-reserved restriction.
- [ ] Current Finesse gate remains: run focused unit tests, production build and keyboard/touch Playwright journey on the exact PR head through an approved no-cost execution path.
- [ ] After that gate, expand the deterministic seven-piece open-field exercise set, then wall/tap-back routes under UTetris handling.
- [ ] Later curriculum candidates informed by FOUR: SRS kick visualiser/T-Spin detection; Tetris counting and stacking; donation/skimming decision drills; queue-aware opener recognition; PC solver-backed practice; advanced LST/ST/4-Wide and optional challenge modes.
- [ ] For every opener/PC coverage claim, enumerate the exact bag/hold state space and publish denominator and assumptions. For every mechanic, verify against canonical sim-core. Do not reuse FOUR media, diagrams, Fumen, prose or code without permission.
- Priority remains playable core and the currently authorised Finesse continuation; advanced catalogue breadth must not displace Downstack's outstanding completion evidence or core gameplay quality.


## 2026-12-29 — Finesse seven-piece open-field expansion

- [x] Expand the isolated Finesse curriculum to eight deterministic lessons covering all seven tetrominoes, retaining mirrored T-piece routes and adding a no-rotation O-piece lesson.
- [x] Generate target cells through canonical sim-core and preserve exact four-cell lock verification.
- [x] Add unit coverage that executes every route, verifies exact locks, checks determinism and asserts all seven piece types are present.
- [x] Extend keyboard E2E coverage to navigate all eight lessons and inspect the O-piece guidance.
- [ ] Validate this expanded exact PR #26 head through GitHub Actions; previous CI migration head #452 passed but does not cover these new changes.
- [ ] After validation, add additional target offsets and mirrored routes before advancing to wall-charge/tap-back drills.
- Keep this work isolated to Finesse. Do not change Downstack, shared sim-core or replay review.
## 2026-12-29 — CI platform migration

- [x] Standardise the repository on GitHub Actions via `.github/workflows/ci.yml`.
- [x] Add a manual `workflow_dispatch` trigger while preserving pull-request and main-branch push validation.
- [x] Remove the obsolete `.circleci/config.yml` configuration from the Finesse branch.
- [x] Confirm exact PR #26 head run #450 passed 564 simulation, 91 web-input, 14 adapter tests, production build and 61/61 Chromium E2E.
- [ ] Validate the CI migration commit on this branch with a new exact-head GitHub Actions run.
- [ ] Continue Finesse only within the explicitly authorised isolated workstream; do not imply Downstack is complete.

## 2026-12-27 — mobile post-run fix merged; Cloudflare production deployed

- [x] Merge PR [#21](https://github.com/sixtoast/Utetris-clean/pull/21) after explicit owner approval; merge commit `55c5ded13a0366823ce54004fa3c416ec0ba71e0`.
- [x] Exact PR-head GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, production browser build and Chromium E2E, including 390px mobile viewport assertions for Sprint and Cheese terminal actions.
- [x] Reconnect Cloudflare Pages project `utetris` from the legacy `sixtoast/UTetris` repository to `sixtoast/Utetris-clean`, production branch `main`; preserve `npm run build` and `dist/web` settings.
- [x] Enable Cloudflare production Git deployments; Vercel's free build-rate limit remains the reason for using the Cloudflare fallback.
- [x] Cloudflare production deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully; canonical production URL is https://utetris.pages.dev (version URL https://3b0d8e29.utetris.pages.dev). The deployment was built from main commit `92bc6c7b3f60a4364e02a85208be51b7526221df`.
- [ ] User to re-test the loss screen on a physical iPhone/mobile Safari; automated 390px Chromium checks are not device validation.
- [ ] Continue collecting consented real-player Cheese replays and human-review downstack explanations. Downstack remains incomplete; do not start finesse yet.

---

## 2026-12-27 — mobile post-run actions fix (implementation awaiting CI)

- [x] Put a dedicated **Export Replay** action on the result overlay after replay verification succeeds, using the same existing replay download handler.
- [x] Keep the result overlay in a compact single-column mobile layout after Sprint or Cheese ends; bring it into view and preserve a scrollable result card on narrow screens.
- [x] Add Chromium E2E assertions at a 390px viewport for the retry and replay-export actions on failed Sprint and terminal 100L Cheese runs.
- [ ] Run exact-PR-head simulation/web-input tests, production build and Chromium E2E.
- [ ] Review the diff and await explicit owner approval before merge. No deployment without approval.
- **Previous merge:** PR #20 is merged at `2123f878c3338ef373865c0a97792c380ceb9fc4`; post-merge workflow [#178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301) passed all three CI stages.
- **Still outstanding:** real-player Cheese replay coverage and human review for downstack coaching; no physical iPhone/mobile Safari validation.

---

## 2026-12-26 — local human review for replay coaching (CI passed; awaiting merge approval)

- [x] Add a local-only assessment panel to the selected Replay Inspector explanation: accurate, unclear, misleading or unsupported, plus an optional bounded note.
- [x] Keep review records in memory only; no localStorage, server endpoint, upload or automatic telemetry.
- [x] Add an allow-listed, versioned JSON export with replay payload, board/queue state, seeds and generated player/profile identifiers excluded. User notes are included verbatim, so the UI warns against personal details.
- [x] Add unit coverage for field allow-listing, privacy exclusions, bounds, duplicate event ticks, assessment validation and export ordering.
- [x] Add a Chromium E2E for selecting a coaching explanation, saving a review, exporting JSON and restoring the assessment when returning to the same replay placement.
- [x] Exact-head GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) passed simulation/web-input tests, browser build and Chromium E2E on `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`.
- [x] Inspect the exact PR diff and confirm the PR is mergeable with no outstanding review threads.
- [ ] Request explicit owner approval before merging PR [#20](https://github.com/sixtoast/Utetris-clean/pull/20).
- [ ] Inspect new feedback controls on narrow screens and with keyboard navigation; CI is not a substitute for physical iPhone/mobile Safari testing.
- [ ] Collect consented human Cheese replays across 10L/18L/100L and conduct review against the separate original replay. Feedback exports alone do not prove replay fidelity.
- Vercel status is blocked by the free build-rate limit; no deployment was initiated.
- Downstack remains incomplete. Do not start finesse/lookahead/T-spins/openers before the documented completion standard is met.

---

## 2026-12-26 — PR #18 merged; downstack evidence is the next blocker

- [x] PR [#18](https://github.com/sixtoast/Utetris-clean/pull/18) merged into `main` at `6445eea003d6b1f964822ae08aa74cbf51549ae5`.
- [x] Exact PR-head UTetris CI [#171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089): simulation/web-input tests, browser build and Chromium E2E all passed on `185ae51e3baf58876e3426d7b4ef545bc330c943`.
- [x] Exact-head Blockfish adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed.
- [x] Multi-placement replay carries exact piece queue/HOLD state and 100L refill metadata; partial solver-only terminal HOLD extensions are explicitly reported.
- [ ] Obtain and evaluate consented real-player 10L/18L/100L Cheese replays; current benchmark positions are synthetic only.
- [ ] Human-review representative coaching explanations for route fidelity, placement counts, counterfactual claims and clarity.
- [ ] Define evidence coverage and publish limitations before declaring downstack coaching complete. Do not begin finesse/lookahead/T-spins/openers before this review.
- Vercel status check is blocked by its free build-rate limit; no manual deployment was initiated. Physical iPhone/mobile Safari testing remains outstanding.

---

## 2026-12-26 — Complete Blockfish multi-placement replay (PR #18)

- [x] Replay each Blockfish suggestion one hard-drop-delimited placement at a time through UTetris's canonical simulation.
- [x] Preserve active-piece, preview-queue and HOLD state across successive locks, including empty/occupied HOLD transitions.
- [x] Apply exact Cheese 100L refill holes and cursors between placements; report queue exhaustion, malformed segments, top-out and 100L completion explicitly.
- [x] Run the 30-position synthetic benchmark: 537/537 first-placement paths reproduced and fully applied; 13/537 complete lines finished within the known queue; 524/537 ended at Blockfish's terminal HOLD-only extension; 85/537 later landings diverged between no-refill and exact-refill replay.
- [x] Exact source-head CI [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E on `b601973065cfa1a57fd275057e2722daf0f99b61`. Benchmark [#51979129267](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [#51979129286](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- [ ] Validate the documentation follow-up on its new exact head before merge.
- [ ] Obtain explicit owner approval before merging PR #18, as required by `AGENTS.md`.
- [ ] Build a consented, privacy-safe sample of real-player 10L/18L/100L Cheese replays and conduct human review. Synthetic solver output is not human-player evidence. Downstack remains incomplete.

## 2026-12-26 — Blockfish bottom-row objective benchmark (PR #16)

Earlier dated checklists below preserve the state recorded at the time; this section is current.

- [x] PR [#15](https://github.com/sixtoast/Utetris-clean/pull/15) merged at `f30678ce7c18df01c50627f60a76efca27cbe23d`; exact-head and post-merge CI passed.
- [x] Generate deterministic 100L Cheese positions from three fixed seeds, reconstructed through the canonical engine, preserving and fingerprinting the exact refill-hole sequence and cursor.
- [x] Run pinned Blockfish offline and replay every first-placement suggestion through UTetris's canonical SRS/lock/provenance logic.
- [x] Add the optional `initial-bottom-garbage-row-clear` objective. It tracks the original bottom-most garbage row through line-clear compaction and exact refill, and can continue after clearing an upper row. The existing default objective remains unchanged.
- [x] Add a regression proving a target-row clear that immediately tops out is not accepted as a successful recovery.
- [x] Compare no-HOLD first placements with retained UTetris route witnesses, requiring the route's residue trace to clear the initial bottom-most garbage row. Blocked paths and HOLD-classification mismatches are excluded.
- [x] Three-seed smoke [run #79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579): 45/45 suggestions reproduced and were fully applied; zero bottom-row route witnesses. All three bottom-row searches exhausted their node budgets.
- [x] Objective-aligned 30-position run [#44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613): 537/537 suggestions reproduced and were fully applied; zero blocked paths. All 30 bottom-row searches exhausted the 512-node budget; none completed exhaustively and none retained a route. This is inconclusive, not proof of no route.
- [x] Exact code-head CI [run #144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) and post-merge main CI [run #145](https://github.com/sixtoast/Utetris-clean/actions/runs/51974839782): 555 simulation tests, 83 web-input tests, 12 adapter/corpus tests, production build and 56/56 Chromium E2E passed.
- [x] PR #16 merge triggered automatic Vercel production deployment `dpl_JAB2RSR54yuJu9iSN27d6Gba3VSV`, which reached READY. No manual deployment was initiated and no physical-device gameplay test is claimed.
- [ ] Replay complete Blockfish multi-placement lines through UTetris with exact queue/HOLD/refill handling. Current comparison validates only the first placement.
- [ ] Add varied real-player 10L/18L/100L Cheese replays, coverage reporting and human review. Downstack remains incomplete.

## 2026-12-26 — slower successful Sprint record integrity

- [x] PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) merged at `3a7f1737ade07bd1a6d174507bc1d9197f559697`.
- [x] Exact-head run [#43](https://github.com/sixtoast/Utetris-clean/actions/runs/51936413522): 537 simulation tests, 83 web-input tests, production build and 55/55 Chromium E2E passed.
- [x] Confirmed Vercel production deployment for the PR #12 merge commit reached READY.
- [x] Added a deterministic E2E for a slower successful 40-line run preserving the existing faster PB and verified Foundations baseline.
- [x] Initial run [#45](https://github.com/sixtoast/Utetris-clean/actions/runs/51937199149): 537 simulation tests, 83 web-input tests and production build passed; slower-success test passed; 55/56 Chromium E2E passed. The unrelated timer test failed because it waited for an exact `00:00.00` after restart even though the live timer advances immediately.
- [x] Made the timer assertion frame-safe by checking the restarted value remains below half a second.
- [x] Exact-head run [#48](https://github.com/sixtoast/Utetris-clean/actions/runs/51937981874) passed 537 simulation tests, 83 web-input tests, production build and 56/56 Chromium E2E; PR #13 merged at `549ceed4258234122b300fb1cb531b3f795f9b32`.
- [ ] Continue the wider Sprint audit; physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #11 merged; Sprint timer lifecycle audit continued

- [x] PR [#11](https://github.com/sixtoast/Utetris-clean/pull/11) squash-merged at `58780d69880a2e9d77f2b46a0f669de5ad788157`.
- [x] Exact PR-head run [#39](https://github.com/sixtoast/Utetris-clean/actions/runs/51935576492): 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E passed.
- [x] Failed-run E2E verifies starts/history increment, previous PB and Foundations baseline remain unchanged, and the failed replay remains verified/exportable.
- [x] Confirmed Vercel production deployment for the merge commit reached READY.
- [x] Opened PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) with a focused timer lifecycle E2E: timer advances, freezes on pause, resumes, and resets on restart.
- [ ] Validate the final PR #12 head and review the exact diff before merging.
- [ ] Continue the wider Sprint audit; physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #10 merged; Sprint result-record audit started

- [x] PR [#10](https://github.com/sixtoast/Utetris-clean/pull/10) squash-merged at `9c1f1a5aaa1b5553825100864e51ca3eb91f64a6` after exact final PR-head CI passed.
- [x] Exact final PR-head run [#38](https://github.com/sixtoast/Utetris-clean/actions/runs/51934494694): 537 simulation tests, 83 web-input tests, production build, and 54/54 Chromium E2E passed.
- [x] Confirmed Vercel production deployment for the merge commit reached READY; production alias is https://utetris-clean.vercel.app.
- [x] Started the focused Sprint audit with an E2E regression for failed-run record integrity: preserve PB and Foundations baseline, count the failed attempt, and retain its verified replay.
- [ ] Validate the new regression on the exact feature-branch head and inspect the broader Sprint journey before claiming the audit complete.
- [ ] Physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replays, representative coverage, human review, and fair optional Blockfish comparison.

## 2026-12-26 — exact-head validation after replay-inspector visibility fix

- [x] Confirmed replay-derived downstack practice retains the Replay Inspector only when a verified source replay exists; ordinary active gameplay still hides it.
- [x] Exact PR-head GitHub Actions run [#36](https://github.com/sixtoast/Utetris-clean/actions/runs/51933561534) passed on `c6eff8e1bdae7ba8edc58b555cf3fada567712d8`.
- [x] Simulation tests: 537 passed; web-input tests: 83 passed; production build passed; Chromium E2E: 54/54 passed.
- [x] Confirmed the Sprint keyboard start/pause/resume journey, including focus transfer, and replay-derived Cheese practice/export visibility both pass in Chromium.
- [ ] Update the final project-state, task, session and analysis/review documentation; validate the resulting documentation commit on exact head.
- [ ] Complete final PR diff/history/review-thread inspection and merge only after the final documentation commit is green.
- [ ] Physical iPhone/mobile Safari testing remains outstanding.
- [ ] Downstack completion remains blocked on varied real-player replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-25 — bounded downstack route-search correction

- [x] Replace the accidental breadth-first frontier traversal with actual bounded depth-first traversal.
- [x] Order sampled candidates by how many original-garbage openings they fill; this affects search order only and is not a move-quality score.
- [x] Correct the two O-piece route-comparison fixtures to contain two separate, individually clearable two-cell openings.
- [x] Update the node-budget regression to describe and assert depth-first discovery behaviour.
- [ ] Validate simulation/web-input tests, production build and Chromium E2E on exact head `f98bffe77d15b68e7037948ccc68fb5aa36b4779` (Actions run [#17](https://github.com/sixtoast/Utetris-clean/actions/runs/51771880384)).
- [ ] Recheck Sprint keyboard E2E and physical iPhone separately.

## 2026-12-25 — Sprint Space resume isolation

- [x] Assert that Space resumes a paused run without also hard-dropping or locking the active piece.
- [ ] Execute the focused Sprint keyboard journey on the exact PR head; then run the wider checks.


## 2026-12-25 — PR diff documentation integrity

- [x] Review the complete PR diff and identify the accidental replacement of the 1,009-line project-state history with only the recent update log.
- [x] Restore the original project-state history and retain the recent branch updates, with a new authoritative status section at the top.
- [ ] Recheck the final PR diff and exact-head validation before merge.


## 2026-12-25 — Sprint native keyboard control activation

- [x] Preserve native Enter activation for focused buttons rather than consuming it as a game key.
- [x] Preserve native Space activation for focused buttons, with the deliberate active-play exception that Space on the focused Pause button remains hard drop; when paused, Space activates Resume.
- [x] Extend the Sprint controls journey regression to cover Space hard drop while active, Enter pause, Space resume, Escape pause and visible-control resume.
- [ ] Execute the focused Sprint E2E and broader exact-head suite; inspect narrow viewport and physical iPhone separately.


## 2026-12-24 — Sprint keyboard-start focus coverage

- [x] Extend the Sprint start/pause/resume browser test to start from the visible overlay using Enter, then assert focus transfers to the visible pause control.
- [ ] Execute the focused browser test and broader suite on the exact PR head; physical iPhone validation remains separate.

## 2026-12-24 — balanced Sprint and downstack workstreams

- [ ] Audit the complete Sprint player journey against the v0.1 ruleset and existing tests: start/restart/pause/resume, timer/result semantics, input/focus, replay capture/review, local records and responsive controls.
- [x] Fix the evidenced focus loss when the start overlay is hidden; transfer focus to the visible pause control and update its E2E expectation.
- [ ] Run the focused Sprint E2E and broader exact-head suite when a free runner is available; verify on a physical iPhone separately.
- [ ] Close downstack's existing real-run/human-review and validation gaps without adding solver depth or synthetic-only work unless a concrete blocker requires it.
- [ ] After Sprint audit, select the next highest-value solo-play milestone from the roadmap; do not wait for downstack completion to make unrelated player-facing improvements.

## 2026-12-24 — Sprint start focus hand-off

- [x] When starting from the visible run overlay, move keyboard focus to the visible pause control after the overlay is hidden.
- [x] Update the Sprint start/pause/resume E2E expectation to verify focus remains on visible, actionable UI.
- [ ] Execute the focused Sprint E2E and the full suite on the exact branch head; inspect desktop and narrow-screen behaviour.
- [ ] Continue the wider Sprint completion review rather than treating this accessibility fix as Sprint completion.

## 2026-12-24 — synthetic route depth and outcome reporting

- [x] Report each found witness's placement depth.
- [x] Report each run's Cheese target, confirmed lock count, original garbage rows cleared and terminal status.
- [ ] Execute and inspect the diagnostic output; distinguish route discovery from actual garbage-clearing outcomes.
- [ ] Add varied real player replays and human review.

## 2026-12-24 — measurable solver-guided trace coverage

- [x] Count route-guided, direct-clear-guided and fallback placements in the synthetic corpus.
- [x] Emit the coverage distribution as a test diagnostic and ensure every replay lock is accounted for.
- [x] Set each replay's validation duration ceiling from its actual deterministic duration.
- [ ] Execute focused tests and inspect the reported distribution; still blocked by unavailable free runner/local checkout.
- [ ] Add real player replays and human review before completion.

## 2026-12-24 — solver-guided Cheese trace coverage

- [x] Add deterministic solver-guided synthetic replay traces across 10L, 18L and 100L Cheese.
- [x] Execute chosen route/direct-clear input paths through the canonical tick engine and reconstruct the same run from replay events.
- [x] Check deterministic replay-derived coaching observations and one lock per selected placement.
- [ ] Execute the focused simulation tests and inspect the trace distribution; the new test is authored but unexecuted.
- [ ] Add real player replay evaluation and human review before making downstack completion claims.

## 2026-12-24 — alternative route outcome context

- [x] Show each retained alternative's first-placement board together with its complete bounded witness outcome (garbage rows, placements, lines, peak maximum-height increase and remaining holes).
- [ ] Browser-verify the route panel at desktop and narrow widths; then expand garbage-directed trace coverage and human review.
- [ ] Run exact-head unit tests, production build and E2E when a free runner is available.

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
## 2026-12-24 — connect bounded longer routes to replay review

- Sampled Cheese replay positions now run the bounded four-/five-piece route search only when no direct, two-piece or three-piece witness was found and at least four exact upcoming pieces are available.
- The first search piece starts from the replay's actual active pose; future HOLD is not searched. For 100L, the search receives the exact hole sequence and generated/cleared row cursors from replay state.
- Replay review can identify a four-/five-piece recovery key moment and display the post-lock board after each placement in a horizontally scrollable five-stage sequence.
- Search budgets remain bounded (96 nodes, 12 candidates per node, eight route witnesses; at most eight replay positions). It runs during replay analysis, not the live input loop.
- Added tests for key-moment labelling and replay evidence exposure. Tests are authored but **not executed**; exact 100L replay integration still needs a dedicated fixture.

## 2026-12-24 — correct covered-hole tracing and final-state reporting

- Changed residue tracing to enumerate original hole columns from garbage provenance, including holes currently covered by player-built cells. Added `initialHoleOpen` to distinguish a covered hole from cells stacked above it.
- Changed trace status to describe the latest board while preserving the first historical residue-clear placement separately. Later placements that rebuild residue now report `residue-remains`.
- Added regression fixtures for a covered original hole and residue rebuilt after a natural clear. Tests are authored but **not executed**.

## 2026-12-24 — trace residue above original garbage holes

- Added `inspectDownstackRouteResidue` to follow each initial original-garbage row and open column through route snapshots, line-clear compaction and 100L refill.
- Records player-built cells above each hole, whether the hole remains open, and whether residue disappears after a line clear above the tracked garbage row. It distinguishes garbage-row clear, residue-cleared-before-garbage, residue remaining, no observed residue and row shifted out.
- Added fixtures for a reproducible T placement clearing a player-built row above a garbage hole and for an uncleared row tracked through a bottom-row clear plus refill. Tests are authored but **not executed**.
- This is exact row/column observation, not yet proof of extra placements avoided/required; no counterfactual route comparison or replay UI integration yet.

## 2026-12-24 — collect and compare bounded downstack route alternatives

- Extended `inspectMultiPieceDownstackRoute` to retain up to eight distinct terminal board/provenance witnesses by default (hard cap 32), rather than returning immediately on the first original-garbage clear. Each witness stops at its first garbage clear and routes are discovered by piece depth.
- Added factual per-route comparisons: placements to clear, total lines, original-garbage rows, rows without original-garbage provenance, remaining garbage openings, occupied cells above surviving openings, and initial/final/peak stack-height and hole metrics.
- Equivalent terminal states with identical piece depth, line-clear total and peak-height history are deduplicated; distinct measured upstack histories are retained. Route-limit truncation is explicit and makes the search incomplete. Different input histories with the same signature can still be merged.
- These are descriptive measurements, not route grades. Non-garbage rows cleared are not automatically labelled as residue, and occupied cells above a remaining opening are not asserted to require an extra placement.
- Added regression fixtures for multiple distinct routes from the same position and route-cap truncation. Tests are authored but **not executed**. Replay UI integration, exact residue lineage, and real-run evaluation remain outstanding.

## 2026-12-24 — implement first bounded multi-piece downstack search

- Added `inspectMultiPieceDownstackRoute` to the simulation package. It searches one to five exact known pieces, deduplicates board/provenance states, and enforces configurable caps on total discovered states (including queued frontier states) and per-state candidate sampling, preventing the frontier from growing beyond the node budget.
- Route witnesses preserve each landing/input path and post-resolution board + original-garbage mask. Optional 100L refill uses only the supplied deterministic hole sequence, generated-row cursor and already-cleared-row count; it preserves the canonical engine's clear-objective-before-top-out/refill ordering.
- Search stops at the first original-garbage clear; it does not yet compare complete routes, measure residue cost, search HOLD or integrate with replay review. No route within a bounded search is not described as impossible.
- Added unit tests for a multi-piece witness with a five-piece preview, exact refill, budget-limited no-route wording, queued-frontier state caps and the five-piece horizon. Tests are authored but **not executed**; no runtime or CI validation is claimed.
- Continue on PR #10's existing branch. Next: validate this core increment, then add multi-route comparison and integrate it into selected replay positions.

## 2026-12-24 — assess Blockfish maintenance and solver alternatives

- Reviewed Blockfish's formal release history separately from repository activity. The release age is a valid maintenance concern, but GitHub's organisation listing reports later source activity (13 July 2025), so the source should not be described as untouched for five years.
- Compared Cold Clear 2, Tetr Online, Zetris and ZetrisV2. None is established by the available evidence as a direct Cheese downstack replacement; their objectives and/or coaching outputs differ.
- Added [DOWNSTACK_SOLVER_RESEARCH.md](DOWNSTACK_SOLVER_RESEARCH.md) with evidence, licensing notes, fit assessment and a fair benchmark approach.
- Decision: implement bounded route analysis in UTetris's canonical simulation engine; retain Blockfish as an optional, ruleset-aligned external benchmark. No dependency, external code or service added.
- Source review only: no candidate was executed or benchmarked. PR #10 remains open/unmerged; no exact-head test run is claimed.

## 2026-12-24 — distinguish downstack clear objective from run survival

- Preserved the existing training rule: clearing the target original-garbage row completes the clear objective, even if the same lock also tops out.
- Improved objective and player-facing feedback so a same-lock top-out is explicitly disclosed as "objective complete, run topped out", rather than implying the player survived.
- Corrected the regression fixture to use the simulation's real terminal status, `failed`, and assert the explanatory message.
- This is a focused UX/test clarification; no simulation rules, replay format, or pass-history semantics changed.
- Exact-head tests and browser E2E have not run. PR #10 remains open and unmerged.

## 2026-12-24 — cover Cheese Race refill fidelity in downstack practice

- Added a regression test for replay-derived downstack challenges created from the 100-line Cheese Race ruleset.
- The test asserts preservation of the 100-row target, garbage generator version, complete future hole sequence and generated-row cursor. It also asserts that changing a future refill hole changes the canonical practice-position identity.
- This closes a coverage gap: replay-placement retries already had a 100L refill-sequence test, but downstack challenges did not.
- This is authored test coverage only; the current exact PR head has not been executed because available CI runners are quota-blocked and no confirmed free cloud runner is configured.

## 2026-12-24 — verify replay downstack HOLD behaviour

- Added a player-behaviour regression test: pressing HOLD in a replay-derived challenge whose source turn already used HOLD must leave the active piece, held piece and queue unchanged.
- This supplements the earlier state-copy and position-identity assertions; it proves the canonical simulation engine enforces the preserved restriction during the retry.
- Exact-head test execution remains blocked; this is authored coverage, not a passing test result.

## 2026-12-24 — preserve HOLD availability in replay-derived downstack practice

- Static review found that replay-derived downstack drills rebuilt the board, garbage field and queue but inherited the fresh-scenario default for `holdUsedThisPiece`. A position reached after using HOLD could therefore offer an extra HOLD during practice, and the position identity did not distinguish the two HOLD states.
- The drill now carries the selected position's HOLD-used flag into its initial state and includes that flag in its canonical scenario key. Regression coverage asserts both exact state preservation and distinct identity for different HOLD availability.
- Updated `docs/REPLAY_GAME_REVIEW.md` to record the preserved state.
- Commit: `1f7e5585e08dc1926e0528e597f29ee4e3075b14`. Exact-head unit tests, browser E2E and build have **not** run. PR #10 remains unmerged; do not treat this static fix as validated.
- Depot was checked as a possible validation route: no UTetris repository or CI runs are registered in the connected Depot organisation, and the usage endpoint did not expose an included allowance or plan status. No Depot job was started to avoid risking charges under the R0 constraint.

## 2026-12-24 — community-informed garbage-opening coaching

- Reviewed player downstack guidance from Tetris Concept, the TETRIS-FAQ Cheese guide and How to Tetris, plus community tools Blockfish, four-tris and Fumen.
- Changed replay review focus priority so a recorded lock that covers previously empty cells in a surviving original-garbage row, with no immediate clear for the next piece, takes precedence over a generic sampled-alternative comparison.
- The coach now names the affected columns and explains the potential extra upstack required before reaching the garbage. It remains a cue, not a mistake verdict.
- Blockfish is retained as a future benchmark/reference only: it is a separate Rust Cheese solver under LGPL-2.1, not a drop-in dependency. No external code or dependency was added.
- Added a regression assertion for exact affected-column coaching. Exact-head tests/build/E2E have not run; no runtime validation is claimed.

## 2026-12-24 — specify next-stage community-informed downstack analysis

- Added [docs/DOWNSTACK_ANALYSIS_PLAN.md](DOWNSTACK_ANALYSIS_PLAN.md) covering an explicitly bounded search over up to five known preview pieces, original-garbage row tracking, real residue cost, temporary-upstack and dirty/non-linear route comparisons, board-centred route review, and fair Blockfish benchmark criteria.
- Grounded the scope in Tetris Concept, TETRIS-FAQ Cheese guidance, How to Tetris' advanced downstacking material, Blockfish's own README/licence, and Four-tris practice references.
- Important correction to overly simple coaching: covering a hole is not automatically a mistake. Residue can clear naturally, and a temporary upstack or dirty placement can create a better continuation. Existing access warnings must remain cues, not grades.
- This is a documented design/roadmap increment only. No five-piece search, route-cost engine, new dependency or solver integration has been implemented yet. Existing analysis remains bounded to direct, two-piece and three-piece witnesses.
- Exact-head tests/build/E2E remain unrun; no runtime validation is claimed.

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

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Replay-derived attempts are tracked locally against the exact board, garbage mask, active piece, queue and witness window; repeat guidance is limited to the same exact position. PR #4 added exact-position history, and PR #6 made its identity ruleset/randomiser-version-aware and showed that history during practice. PR #8 added descriptive cross-run sample summaries across distinct seeds, separated by witness window, Cheese target (10L, 18L or 100L), garbage generator and mechanics version. It was squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`; source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, production build and 54/54 Chromium E2E tests. Pass rates are attempt-weighted and shown with distinct seed/position counts; they are not a skill rating. The next increment adds an earliest-retained-completed result per exact position so repeated retries do not dominate every summary. PR #10 also introduces an interactive replay game review: a chronological lock list selects the corresponding post-lock board state, updates evidence-based coaching, and shows the observed landing beside bounded geometric alternatives. See [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md) for the interaction design, evidence rules, limitations and next stages. The position-balanced evidence passed GitLab pipeline 3244391568. The first interactive-review snapshot passed pipeline [3244414388](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244414388) with 519 simulation tests, 70 web tests, a production build and 54/54 Chromium E2E tests. Final exact-source pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066) passed 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests, including the live-Cheese alternative comparison. All 13 changed files matched between GitHub and GitLab. Validate the player journey across varied Cheese runs and define a defensible completion standard before moving on to finesse.

## Replay review increment — PR #10

The review now also has evidence-based **Previous / Next key moment** navigation across its sampled move list. In Cheese replays it promotes exact replay-derived direct-clear, two-piece setup, three-piece recovery and blocked/narrowed original-garbage opening witnesses ahead of generic line-clear/hole/height events at the same tick. Destinations must match a sampled move-list entry; detail text explains the bounded untimed witness. Every destination remains selectable in the move list. No severity threshold or strategic move grade is inferred. Unit and seeded Sprint browser E2E coverage were added; all 15 changed PR file contents match exactly in the GitLab validation mirror, including the three follow-up status-document updates; pipeline [3244554783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244554783) was rejected before runner startup with `ci_quota_exceeded`, so no tests ran.

The review now supports move selection, post-lock board navigation, factual coaching, bounded alternative-board comparisons and a one-placement retry from the exact pre-lock replay state. The retry is verified by re-executing its inputs through the canonical tick engine, compares the original landing and full resulting board, preserves Cheese/100L state and HOLD availability, exposes a retry action after review, and returns to the original review. It is deliberately not a move grade and does not affect Sprint records or persistent practice history. Unit and seeded browser E2E coverage were added. Exact-source GitLab pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before runner startup due to exhausted CI quota; this is blocked validation, not a code-test failure. Subsequent HOLD-state and retry-action corrections are also unvalidated and require a fresh exact-head pipeline when quota is available. A fresh Vercel preview was blocked by the free daily deployment limit. The latest available preview is from an earlier commit and is not valid evidence for the retry feature.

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


## Long-run replay key-moment alignment — PR #10

The 200-placement move-list sampler now reserves the exact ticks used by the Cheese downstack key-moment analysis, then samples the remaining slots across the replay. This keeps every bounded downstack key moment selectable on long runs without increasing the list cap; original move numbers remain intact. A 401-placement unit test was added. Validation has not run locally or in CI; keep PR #10 open until exact-head checks pass.


The latest documentation checkpoint is `e97be61d7601a9835181bc1137db8d26bf8e275c`; the long-run move-list fix itself is in implementation commit `f6f37e84055d4287210e13a841ab6807218bf846`. Exact-head tests/build/E2E remain pending. The Vercel check is a deployment-rate-limit failure, not a test result.


## Progressive replay retry hints — PR #10

The retry's fixed generic hint text has been replaced with a three-step sequence grounded in the selected replay lock: piece/stack observation, recorded orientation and column relative to the retry's starting orientation, then exact pose and line-clear outcome. The final hint explicitly avoids claiming optimality. A focused unit regression test verifies the evidence is reflected accurately. Exact-head CI remains blocked by GitLab's exhausted quota; do not merge until validation succeeds.


## Cheese terminal paint responsiveness

A mobile Safari report showed a frozen Cheese board with no result panel. Replay verification and multiple coaching inspections were running synchronously immediately after the result overlay was revealed. The focused fix defers that work until after a browser frame/task boundary and guards against stale completion after a retry. A 390×844 Cheese terminal E2E viewport was added. Exact-head validation is pending; do not merge or deploy until checks pass.


## Cheese result actions — merged; physical verification pending

PR #23 was squash-merged to `main` at `46a286d805358aea003e7fa7a48a891aaba1b998` after exact-head simulation/web-input, browser build and Chromium E2E checks passed. Cheese retry explicitly restarts the same seeded challenge; verified replay export is no longer gated by optional coaching inspection. The 390×844 browser regression journey passed. Physical iPhone verification remains outstanding, and production deployment requires explicit owner approval.


## Cheese result-screen responsiveness follow-up — validation pending

The owner confirmed that PR #23's deployed fix still leaves both Cheese result actions unusable on iPhone, including on the exact deployment URL. The mobile-sized Chromium click test was insufficient evidence of Safari touch behaviour.

The follow-up keeps the verified replay export and retry controls out of the synchronous coaching-analysis path. Cheese replay coaching is now prepared only after the player explicitly selects **VIEW RUN ANALYSIS**; the verified replay summary/playback and export remain available first. The focused E2E journey now uses a Playwright context with mobile emulation and touchscreen taps rather than desktop-style clicks.

This is a targeted hypothesis-driven correction, not proof of an iPhone fix. Exact-head CI, production build, browser E2E and physical iPhone Safari verification remain pending. Do not merge or deploy until the exact PR head passes CI and the owner can retest the live result screen.


### Owner observation: challenge-length-specific delay

The owner reports that the frozen result screen and missing replay reproduce on Cheese 10L and 100L, while 18L eventually recovers and displays the updated result. This supports a workload-sensitive main-thread blocking hypothesis but does not prove it. The PR #24 mobile touchscreen regression journey now covers 10L, 18L and 100L separately, requiring replay export and same-challenge retry on each.


### CI finding — PR #24 run 52029872918

The first mobile E2E attempt timed out on the 10L and 18L cases because the test waited only for `TOP OUT`. Cheese can also terminate successfully with `CHEESE CLEARED`; the test did not accept both valid terminal outcomes. The custom browser context also closed during timeout teardown and masked the original assertion, so teardown now tolerates an already-closed context. The regression now waits for either terminal status before checking replay export and same-challenge retry. This corrects the test assumption; it does not establish the original iPhone bug is fixed. Re-run exact-head CI before any merge.


### CI finding — PR #24 run 52030649983

Simulation/web-input tests passed (88 tests) and the production browser build passed. Chromium E2E passed 56 tests, then the new 10L touchscreen journey timed out waiting for `#mode-cheese-button`: the test created its own browser context but never navigated that page to the app. The 18L and 100L journeys did not run. Commit `b115fce1273f6cc22cc58d2e84147ba239965904` sets a base URL and explicitly loads the app before tapping. This is a regression-test harness fix only; it does not prove the iPhone Safari issue is fixed. Await a new exact-head CI run.


### PR #24 accuracy correction — replay capture versus verification

The latest exact-head CI run `52032098601` passed, including the 10L/18L/100L touchscreen-emulated journeys. Code review found that `createReplayPlayback()` validates the replay envelope and creates its initial state, but does not execute the event stream to the terminal tick. The Cheese result UI therefore must say **captured**, not **verified**, until playback reaches the end and `expectedResultVerified` becomes true. The result path still exposes export after structural validation; this wording correction does not claim full replay verification or physical iPhone Safari success. PR #24 remains open and unmerged pending a fresh exact-head CI run for this correction and owner device retest.

---

## 2026-12-29 — Finesse Foundations isolated implementation awaiting valid test execution

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) is open, draft and mergeable.
- **Current source head before this documentation checkpoint:** `860e4f2c2c02f4bffade1e827e0f6347c2660db2`.
- **Owner decision:** finesse training is authorised to proceed concurrently with Downstack. This is an explicit exception to the normal sequencing gate, not a declaration that Downstack is complete. Keep the branches and source changes isolated.
- **Scope review:** the PR currently changes only `apps/web/e2e/finesse.spec.ts`, `apps/web/index.html`, `apps/web/src/finesse-scenarios.ts`, `apps/web/src/finesse-training.ts`, `apps/web/test/finesse-scenarios.test.ts` and `docs/FINESSE_TRAINING_PLAN.md`. No main game loop, shared simulation/input module, replay review or Downstack implementation is changed.
- **Implemented:** first guided T-piece open-field lesson; target generated and verified through canonical simulation; exact four-cell lock check; keyboard/touch controls; isolated modal input capture; retry and versioned local attempt/pass history. No speed score or optimality claim.
- **Tests:** focused unit tests and keyboard/touch Playwright E2E have been authored. They have **not** been executed locally or validated in CI.
- **CI constraints:** repository records say CircleCI usage is exhausted. The GitLab Beta mirror project currently has no matching Finesse branch; its latest validation pipeline failed immediately with `ci_quota_exceeded` before a runner started. Do not treat that as a test failure or passing evidence. A GitHub Actions run exists but is not accepted as project CI because UTetris instructions prohibit using GitHub Actions.
- **Environment:** a local clone attempt was blocked because this execution environment could not resolve `github.com`; no local test result is claimed.
- **Preview:** Vercel status for the source head was `success` and its preview deployment reached `READY`; this proves preview build availability only, not test correctness. Preview: https://utetris-clean-qzdk7h5qi-sixtoast1.vercel.app.
- **Not done:** no merge, no production deployment, no physical iPhone Safari test. No paid service was used.
- **Next:** obtain an approved no-cost runner or local execution path, run the focused unit test, browser build and keyboard/touch E2E on the exact updated head, fix failures, then review the final diff. Do not expand lesson coverage until this first milestone is validated. Downstack work must continue independently.


## 2026-12-29 — Finesse now reuses the gameplay touch panel

The Finesse lesson temporarily moves the existing Sprint `.touch-controls` element into its modal and restores that same element on close. Capture-phase input routing sends touch events to the isolated lesson simulation before main-game handlers can enqueue them. The full existing control set remains available, including left/right, soft drop, both rotations, HOLD and hard drop. Shared `controlTapReleaseTick` timing is used for soft-drop taps. An E2E regression now checks panel relocation, target completion and restoration.

Source commit: `61f27319cbb8b03682088fc508deffe1d6a31f76`. E2E update: `7b20b45e197a979bf6e30ba8b3e38aba7ac29ced`. Research/implementation note: `docs/FINESSE_TRAINING_PLAN.md`.

Tests remain authored but unexecuted; no local test run or accepted CI validation is claimed. No merge or production deployment. Downstack work was not modified and remains incomplete.


## 2026-12-29 — Finesse lesson keyboard accessibility correction

Static event-flow review found that the lesson's window-capture key handler stopped Enter/Space before focused native lesson buttons could receive their activation. The handler now allows those two keys through for focused buttons; the main game's existing key handler already ignores Enter/Space on focused buttons, preventing accidental gameplay actions. Escape and gameplay keys remain isolated while the modal is open. The keyboard E2E journey now focuses Retry and activates it with Enter before continuing the successful placement route.

This is a targeted source/test correction. The regression is authored but has not been executed; no runtime validation is claimed.


## 2026-12-29 — keyboard E2E focus handoff

The keyboard regression now explicitly returns focus from the Retry button to the lesson board after verifying native Enter activation. This ensures the following X / ArrowRight / Space sequence is interpreted as gameplay input rather than a second native button activation. The E2E is authored only; it has not been executed.


## 2026-12-29 — Finesse mobile touch controls stay docked

Player feedback confirmed that, although the reused Sprint touch-control element worked inside Finesse, it scrolled away with the lesson content. Root cause: the main game's fixed-bottom mobile rule is scoped to `.main-content:has(#run-status.status-running) .controls-section .touch-controls`; moving the same element into the Finesse modal means it no longer matches that selector.

The Finesse modal now uses a full-viewport mobile layout with a separately scrolling lesson body and a fixed-bottom touch-control dock. It mirrors Sprint/Cheese spacing, button sizing, dark dock treatment and `env(safe-area-inset-bottom)` handling. The existing shared touch panel and input routing are unchanged. The mobile E2E journey now checks computed fixed positioning, viewport-bottom alignment before and after scrolling the lesson body, then completes the placement and checks that the panel is restored on close.

The regression and CSS correction are committed but remain unexecuted. No runtime or physical-device validation is claimed.


## 2026-12-29 — Finesse Foundations current-head review

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) remains open, draft and mergeable.
- **Exact reviewed head:** `691df76cadca313d392bb9b7aa7b947ecc84fdf5`. The PR currently contains the isolated Finesse module, canonical-simulation T-piece scenario, keyboard/touch Playwright coverage, and mobile fixed-bottom dock regression.
- **Code review:** re-read root `AGENTS.md`, the Finesse source/scenario, focused scenario tests, E2E tests, training plan, and current project/task/session records. No source changes were made to Downstack, replay review, the main game loop or shared simulation/input modules.
- **Test coverage present:** deterministic target generation and exact four-cell lock unit tests; keyboard wrong-attempt/retry/pass journey; mobile panel relocation, fixed viewport docking before/after lesson scrolling, touch placement and restoration on close.
- **Execution status:** these tests remain authored but unexecuted in an accepted environment. CircleCI is still recorded as quota-exhausted; no CircleCI result is available for this head. GitHub Actions run [#403](https://github.com/sixtoast/Utetris-clean/actions/runs/52414457929) reports success, but GitHub Actions is explicitly not an accepted UTetris CI provider and is not counted as validation.
- **Preview status:** Vercel's latest READY preview for this branch is commit `ba5e718daf606ce2514cd01026f44d4d1ccbfac9`, which predates the fixed-bottom dock and latest keyboard correction. The exact reviewed head has a Vercel failure status due to the free build-rate limit. Do not present the older preview as containing the current changes.
- **Review state:** PR #26 has no outstanding inline review threads. It remains unmerged; no production deployment or physical iPhone Safari validation is claimed.
- **Next Finesse action:** obtain an approved no-cost execution path for the focused unit test, production build and Playwright E2E on the exact head. Do not expand the lesson set until this first lesson is validated. Downstack remains a separate, incomplete workstream.


## 2026-12-29 — Finesse keyboard E2E initial focus correction

Static browser-behaviour review found that `dialog.showModal()` moves focus into the modal, normally to its first focusable element. In this lesson that is the Close button, so the keyboard E2E's first Space press could activate Close rather than send a hard-drop input to the simulation. The test now explicitly focuses the focusable lesson canvas before its first gameplay key. The later Retry/Enter native-button activation and return-to-board handoff remain covered.

This corrects the test's initial focus assumption; it is not a runtime test result. The updated Playwright test remains unexecuted pending an approved no-cost runner. No gameplay source change was needed.


## 2026-12-29 — Finesse Foundations Lesson 02

- Add the mirrored open-field T-piece exercise: counter-clockwise rotation, one leftward movement, then hard drop.
- Generate its target through the canonical simulation; keep exact four-cell lock matching as the sole pass condition.
- Add unit coverage and extend the keyboard E2E journey through both lessons.
- Validation for this increment is pending. Previous supplementary GitHub Actions evidence on the prior PR head passed the original two Finesse E2E journeys, all 61 browser tests, `npm test` and the browser build; it is not accepted CircleCI validation.


---

## 2026-12-29 — Finesse guide research completed

- Added [docs/FINESSE_GUIDE_RESEARCH.md](./FINESSE_GUIDE_RESEARCH.md), reviewing TetrisWiki movement tables and wall-finesse material, Hard Drop finesse, How to Tetris, TETR.IO's handling FAQ, Orz's practical finesse tutorial, d-002's trainer, FOUR's situational-finesse material, Galactoid's guide and two Tetris skill-acquisition papers.
- Main finding: route tables are specific to their gravity, rotation and DAS/ARR assumptions. They are useful references, not scripts to copy into UTetris. All UTetris routes must be checked against canonical sim-core and exact locked cells.
- Curriculum decision: current two T-piece lessons are a small UI/mechanics demonstration, not complete finesse foundations. Next content milestone is canonical open-field coverage for all seven pieces and meaningful target offsets; then teach wall charge/tap-back, wall/floor/stack kicks, timing boundaries and mixed no-hint transfer practice.
- Group movement patterns progressively rather than presenting a large memorisation table. A single pass is not mastery; no score or global-optimality claim.
- No external code/media/dependencies copied. Research limitations and licence caveats are recorded in the research document.
- Current PR #26 head before this research documentation: `a0702d50551728ba83fef086fe5eeface5686f40`. PR remains draft/open. Current-head validation remains unavailable: no accepted CircleCI result, no GitHub Actions run counted, Vercel check blocked by free build-rate limit. No merge, deployment or physical-device validation.


## 2026-12-29 — Finesse research expansion 2

- Expanded [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md) with the tetris-io practice-pack system, Tetresse, WinterNebs' TETRIS-FAQ, TETR.IO mechanics and handling, FOUR SRS kick visuals, a deterministic DAS/ARR engineering spec, and adjacent learning/transfer research.
- New design finding: separate exact correct placement, consistent technique and proven minimum-input finesse. A correct non-minimal placement must not be marked as an incorrect placement.
- New drill-design evidence: repeat missed drills, progressive/requested hints, first-try/assisted/no-hint tracking, deterministic mirrored cases and mixed transfer practice are promising patterns from existing practice tools; they remain product hypotheses until tested with UTetris players.
- Audited UTetris source: 240 Hz; immediate movement on fresh horizontal key-down; DAS 40 ticks (~166.7 ms); ARR 8 ticks (~33.3 ms); opposite-direction fallback after release starts a fresh DAS without immediate movement. External TETR.IO/Jstris handling recommendations are not portable.
- Next test matrix must include DAS/ARR deadlines, release/reversal cases, mirrored seeded drills and canonical exact-cell verification. Minimum-input labels additionally require explicit cost and complete search.
- No external code, diagrams, assets, dependencies or paid services copied/added. No player study or external trainer execution claimed.


## 2026-12-29 — Finesse current-head continuation checkpoint

- Repository: `sixtoast/Utetris-clean`; branch: `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26).
- Exact reviewed head at checkpoint: `2678dacfe37e714d3c44f9f24ce35c09b8fe9e1d`.
- The research register `docs/FINESSE_GUIDE_RESEARCH.md` contains the two completed research passes (21 source-register entries), including mechanics applicability, evidence limits, licensing/reuse decisions and the UTetris 240 Hz / DAS 40 / ARR 8 source audit.
- Re-read `AGENTS.md`, the Finesse plan, task/state/session records, scenario generator, lesson input routing, focused unit tests and Playwright journeys. Static review found no sufficiently evidenced defect to justify a source edit. The lesson corpus remains at two guided T-piece placements; no seven-piece expansion was made because the first milestone's exact-head validation gate is still unmet.
- Live repository check: default branch is `main`; PR #26 is open, draft and currently reported mergeable; PR #25 remains the separate Downstack workstream. No review threads were returned for PR #26.
- Exact-head combined status currently reports only the Vercel `build-rate-limit` failure. No accepted CircleCI result is available for this head. GitHub Actions run [#441](https://github.com/sixtoast/Utetris-clean/actions/runs/52416388709) was in progress at the time of inspection, but GitHub Actions is not an accepted UTetris CI provider and is not counted as validation.
- The authored Finesse unit and browser tests have not been executed on this exact head in an accepted environment. No local build/test, CircleCI pass, physical iPhone Safari test, merge or deployment is claimed.
- No source code, dependencies, paid services or deployment settings were changed in this checkpoint. This was a review/documentation continuation only.
- Next action: establish an approved no-cost execution path for the existing focused unit test, production build and keyboard/touch Playwright journey on the exact current head. Fix any reproduced failures, then reassess whether to expand the deterministic seven-piece scenario set. Keep Downstack separate and do not merge or deploy without the required approval.


## 2026-12-29 — FOUR reference audit and roadmap mapping

- [x] Review FOUR's complete visible top-level catalogue and document the research synthesis in [FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md).
- [x] Record source scope, topic inventory, teaching implications, evidence limitations, and the site's explicit all-rights-reserved restriction.
- [ ] Current Finesse gate remains: run focused unit tests, production build and keyboard/touch Playwright journey on the exact PR head through an approved no-cost execution path.
- [ ] After that gate, expand the deterministic seven-piece open-field exercise set, then wall/tap-back routes under UTetris handling.
- [ ] Later curriculum candidates informed by FOUR: SRS kick visualiser/T-Spin detection; Tetris counting and stacking; donation/skimming decision drills; queue-aware opener recognition; PC solver-backed practice; advanced LST/ST/4-Wide and optional challenge modes.
- [ ] For every opener/PC coverage claim, enumerate the exact bag/hold state space and publish denominator and assumptions. For every mechanic, verify against canonical sim-core. Do not reuse FOUR media, diagrams, Fumen, prose or code without permission.
- Priority remains playable core and the currently authorised Finesse continuation; advanced catalogue breadth must not displace Downstack's outstanding completion evidence or core gameplay quality.


## 2026-12-29 — Finesse seven-piece open-field expansion

- [x] Expand the isolated Finesse curriculum to eight deterministic lessons covering all seven tetrominoes, retaining mirrored T-piece routes and adding a no-rotation O-piece lesson.
- [x] Generate target cells through canonical sim-core and preserve exact four-cell lock verification.
- [x] Add unit coverage that executes every route, verifies exact locks, checks determinism and asserts all seven piece types are present.
- [x] Extend keyboard E2E coverage to navigate all eight lessons and inspect the O-piece guidance.
- [ ] Validate this expanded exact PR #26 head through GitHub Actions; previous CI migration head #452 passed but does not cover these new changes.
- [ ] After validation, add additional target offsets and mirrored routes before advancing to wall-charge/tap-back drills.
- Keep this work isolated to Finesse. Do not change Downstack, shared sim-core or replay review.
