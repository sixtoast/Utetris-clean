## 2026-12-27 — canonical route execution prototype in progress (PR #25)

- Repository: `sixtoast/Utetris-clean`; active branch: `feat/visual-first-replay-review`; [PR #25](https://github.com/sixtoast/Utetris-clean/pull/25) remains draft, open and unmerged.
- The simulation core now has `executeDownstackRouteWithSimulation`, which starts from the exact captured `SimulationState` and advances the canonical tick engine for each route action. It checks actual locked poses, resulting boards, garbage provenance, line clears, per-step garbage clears/refills and the next active piece.
- The executor respects gravity, soft-drop cadence, SRS and lock delay. It releases controls left held by the source replay before applying fresh route actions. A route that diverges, locks early, tops out or exceeds the tick budget is rejected.
- The replay-review UI animates frames only for a route that passes the complete canonical execution check. Otherwise it labels the result as a static geometric witness and gives the reason; it does not present untimed geometry as playable.
- Regression fixtures cover a successful timed soft-drop route, a mismatched landing, an already-due held soft drop and a held horizontal key whose ARR repeat would otherwise change the route.
- Validation boundary: earlier CI on commit `84108d0` passed simulation/web-input tests and the browser build, but it predates the latest UI and held-input changes. Exact-head CI [run #52096184911](https://github.com/sixtoast/Utetris-clean/actions/runs/52096184911) was still running on the immediately preceding code head when this documentation update was prepared. Do not claim current-head CI or Chromium E2E success until a fresh run completes.
- Blockfish benchmark [run #52095076235](https://github.com/sixtoast/Utetris-clean/actions/runs/52095076235) passed on commit `84108d0`; it is an offline synthetic 100L benchmark, not proof of route optimality or live execution.
- Still outstanding: exact 100L refill-route fixture, gravity/lock-delay divergence fixtures, multi-piece queue progression coverage, varied consented real-player 10L/18L/100L replay corpus, and human review of multiple coaching moments.
- No merge or production deployment has occurred. Downstack coaching remains incomplete; do not move to finesse/lookahead/T-spins.

---


## 2026-12-27 — complete move coverage and full-run key-moment timeline (PR #25 in progress)

- The replay review now builds a selectable entry for **every confirmed placement**, with no 500-move ceiling. The scrollable move list retains the original move numbers and lets each placement jump the canonical replay board to its post-lock state.
- The review also displays a scrollable list of **all evidence-backed key moments** found across the full replay. Selecting a moment jumps to its exact move; previous/next navigation remains available.
- Whole-run metrics are derived from the complete replay analytics, not the selected coaching focus. They include time, lines, pieces, average lines per piece and recorded input totals.
- Both Cheese downstack and placement-continuation samples now have a default maximum of **32 positions** (previous defaults were 12). The UI requests 32. This remains a bounded sample, not an analysis of every placement; move-by-move factual observations and key-moment detection do cover every confirmed lock.
- A found multi-piece route can be replayed as actual one-cell moves, SRS rotations and locks when the route input path is verified against the exact starting state. Gravity, DAS/ARR and lock-delay timing remain excluded; otherwise the UI falls back to static board stages and does not claim an execution replay.
- **Validation:** latest code head is pending exact-head UTetris CI and the separate pinned Blockfish synthetic 100L benchmark. No merge or production deployment has occurred. The preview remains preview-only.
- **Still incomplete:** varied consented real-player 10L/18L/100L replay coverage, human review of multiple coaching moments, and timed-route/survivability evidence. Downstack is not complete; do not move to finesse.

---

## 2026-12-27 — full-run coaching and playable route demonstration (PR #25 in progress)

- Replay stacking analysis already records every confirmed lock. The player-facing move list now displays up to 500 placements; the key-moment scan runs over **all** confirmed placements, including moments between any bounded list entries.
- Cheese downstack and placement-continuation searches now inspect up to 32 evenly distributed positions rather than 8. These deeper geometric searches remain bounded samples, not exhaustive analysis of every placement.
- The run recap reports how many placements are listed and how many full-run key moments were flagged. Placement explanations use simpler language (for example, “more trapped gaps” rather than raw metric terminology).
- A playable step-through has been added for a found multi-piece route witness: Back, Play Demonstration and Next Move show each resulting board in sequence. It is a board-by-board replay of the solver's untimed geometric witness, not a timed-input replay or proof that the sequence is fastest, safest or executable under live gravity/lock delay.
- **Validation:** implementation is on feat/visual-first-replay-review, PR [#25](https://github.com/sixtoast/Utetris-clean/pull/25), still open/draft. Exact-head CI is pending after these edits. No merge or production deployment has occurred.
- **Still incomplete:** human review of explanations, varied real-player 10L/18L/100L replay coverage, and proof that recommended continuations are useful and faithful. Downstack is not complete; do not move to finesse.

---

## Local human-review workflow — 2026-12-26 (exact-head CI passed; not merged)

The Replay Inspector has a local assessment panel for each selected coaching explanation. Reviewers can classify an explanation as accurate, unclear, misleading or unsupported, optionally add a short note, and export versioned JSON.

The export is an annotation, not a replay. It excludes the replay payload, board/queue state, seed and generated player/profile identifiers; it retains the move number, tick and displayed coaching text so the reviewed explanation can be identified. User notes are exported verbatim and may themselves contain identifying information, so reviewers are warned not to include names or personal details. Feedback is held in memory only until export and is not sent to a server.

Exact-head GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) passed simulation/web-input tests, the browser build and Chromium E2E on commit `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`. The change is in open PR [#20](https://github.com/sixtoast/Utetris-clean/pull/20), not merged. Vercel's separate status is blocked by its free build-rate limit. No local test run or physical iPhone/mobile Safari test is claimed.

A reviewer still needs the corresponding consented replay separately to verify the coaching claim against the exact board and queue. Feedback exports alone are not a real-player replay corpus and cannot establish coaching accuracy or effectiveness. Downstack remains incomplete.

---

## Current validation status — 2026-12-26

The replay review, one-placement retry and replay-derived Cheese practice/export visibility paths passed exact-head GitHub Actions run [#36](https://github.com/sixtoast/Utetris-clean/actions/runs/51933561534) on commit `c6eff8e1bdae7ba8edc58b555cf3fada567712d8`: 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E tests. The regression where the Replay Inspector was hidden during replay-derived practice is fixed by a source-replay-aware visibility class.

This is automated Chromium validation, not a manual visual review or physical iPhone/mobile Safari test. No local test execution is claimed. Replay coaching still reports observations and bounded alternatives rather than strategic best moves. Downstack completion remains outstanding pending varied real-player replay evaluation, representative corpus coverage and human review.

---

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

# Replay Game Review

## Product intent

UTetris replay coaching should feel like a visual analysis workspace, not a paragraph or a collection of static metric tiles. Chess.com's Game Review and Analysis tools are useful interaction references: they pair a live board with move-by-move navigation, key-moment feedback, engine lines or alternatives, and the ability to retry a decision. UTetris adapts those ideas to deterministic falling-block gameplay; it does not copy Chess.com's branding, assets, chess terminology or rating system.

Reference material:
- [Chess.com: How Game Review works](https://support.chess.com/en/articles/8584089-how-does-game-review-work)
- [Chess.com: How to use Game Review on the app](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app)
- [Chess.com: How to use Game Analysis](https://support.chess.com/en/articles/8583757-how-do-i-use-game-analysis)
- [Chess.com: How to use the Analysis board](https://support.chess.com/en/articles/8583825-how-do-i-use-the-analysis-board)

## Chess.com reference behaviour

The official Game Review documentation describes a board-centred review with a move list, a game/evaluation graph, coach feedback that changes with each selected move, and navigation to key moments. For a critical move, the player can inspect suggested continuations with **Show**, inspect the engine's strongest move with **Best**, or use **Retry** to replay the position and try again. A separate Self Analysis surface exposes engine lines, evaluation bars and suggestion arrows for open-ended exploration. The mobile experience keeps the board, move list and coach feedback connected, with swipe/arrow navigation and a direct jump to the next key move.

UTetris adopts the interaction pattern, not chess's move labels or ratings:
- Keep the board as the primary visual and make every coach statement navigable to the exact replay moment.
- Distinguish factual replay observations from searched alternatives and from strategic recommendations.
- Make retries start from the exact position and give immediate, inspectable feedback.
- Add key-moment navigation only for moments supported by explicit replay evidence.
- Keep free exploration separate from guided review when a future Tetris self-analysis mode is added.
- Do not add accuracy percentages, "blunder" labels or best-move arrows until a validated Tetris evaluation model can justify them.

Official references:
- [Chess.com Game Review: how it works](https://support.chess.com/en/articles/8584089-how-does-game-review-work)
- [Chess.com Game Review on the app](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app)
- [Chess.com Game Analysis](https://support.chess.com/en/articles/8583757-how-do-i-use-game-analysis)

## Community research and design decisions

Downstack coaching is informed by established player guides and community-built tools, not just generic board metrics:

- [Tetris Concept — Downstacking](https://www.tetrisconcept.com/2015/02/downstacking.html): minimise unnecessary upstack, avoid covering future garbage holes, keep residue away from upcoming holes, and judge piece efficiency across the route rather than a single clear.
- [TETRIS-FAQ — Cheese Guide](https://winternebs.github.io/TETRIS-FAQ/cheese/): prioritise keeping future holes accessible, use the preview to plan several pieces ahead, and do not sacrifice a clean dig merely to extend a combo.
- [How to Tetris — Downstacking](https://howtotetris.com/downstacking/), [Advanced Downstacking](https://howtotetris.com/advanced-downstacking/) and [Downstacking and Combos](https://howtotetris.com/downstacking-and-combos/): connect the stack where useful, shape the field around upcoming holes, but compare the whole continuation. A temporary upstack, dirty placement, skim or non-linear piece order can sometimes produce a cleaner or cheaper dig; "never cover a hole" is not a universal rule.
- [Blockfish](https://github.com/blockfish/blockfish): a community Cheese Race solver/practice bot. Its README describes evaluating placements and minimising pieces in 100L Cheese; the repository declares LGPL-2.1. It is a future offline benchmark/reference, not a drop-in library. No code is copied or integrated.
- [Four-tris training references](https://howtotetris.com/14-mastering-downstacking-bookd/) describe randomized Cheese downstack practice; [Fumen](https://harddrop.com/wiki/Fumen) is useful for sharing exact fields and candidate continuations. No dependency or asset is imported.

Applied in this increment: when a replay records a lock filling previously empty cells in a surviving original-garbage row and the next piece has no direct clear, the run-level coaching focus prioritises that access warning over a generic sampled-alternative comparison. It names the affected columns and explains the possible extra upstack cost. This is deliberately phrased as a cue, not a mistake verdict: an opening change alone does not prove that the placement was wrong, and a setup may still be valid.

The current bounded geometric search remains a witness finder, not a complete solver. A missing witness is not proof that no route exists. A covered opening is a warning to inspect, not a move verdict: residue may be cleared naturally, and a temporary upstack or dirty setup may create a better continuation. The next analysis stage is specified in [DOWNSTACK_ANALYSIS_PLAN.md](DOWNSTACK_ANALYSIS_PLAN.md): compare up to five known preview pieces, track the real cost of residue above holes, evaluate temporary-upstack trade-offs and validate across separate 10L, 18L and 100L replay corpora. Blockfish is a comparison reference only; fair comparisons require aligned ruleset and queue assumptions.

## Interaction model

The intended review experience has four connected areas:

1. **Replay board:** the canonical 10×20 visible playfield rendered at the selected replay tick. The existing Play, Pause, Step, Reset and scrub controls remain available.
2. **Placement list:** a chronological list of confirmed piece locks. Selecting a placement seeks the deterministic replay to the first processed tick after that lock and updates the board.
3. **Coach explanation:** a concise description of what the selected placement demonstrably changed. It updates as the selected move changes or the replay is scrubbed.
4. **Supporting evidence:** the existing Cheese downstack route review, next-piece opportunity comparisons and replay-backed drills remain available below the move review.

The move list contains every confirmed lock, including long or imported replays. Its scrollable viewport limits the visible height, not the number of placements. Key moments are identified from all confirmed placements.

For sampled Cheese positions where the direct, two-piece and three-piece searches find no witness, replay analysis also searches up to five exact known pieces when at least four remain in the preview. It starts from the replay's actual active-piece pose and, for 100L, passes the exact garbage-hole sequence and generated/cleared row cursors. Four-/five-piece witnesses become key moments and display a horizontally scrollable sequence of post-lock board snapshots. This is a bounded, untimed witness, not a best-route recommendation; no future HOLD or hidden queue pieces are invented.

## Current implementation

The first interactive review increment is implemented in `apps/web/src/replay-review.ts` and integrated into imported replays, verified live Sprint runs and verified live Cheese runs.

Each reviewed lock can show one of these factual labels:
- **LINE CLEAR:** the lock cleared one or more rows.
- **MORE TRAPPED GAPS / FEWER TRAPPED GAPS:** the measured empty-space-under-blocks count changed on a non-line-clearing lock.
- **STACK HEIGHT ROSE:** no line cleared and the maximum column height increased, without a hole-count change.
- **NO LINE CLEAR:** none of the above narrow observations applied.

Selecting a placement:
- marks that placement in the move list;
- seeks the existing deterministic playback session to the post-lock tick;
- updates the replay board and tick counter;
- updates the coach headline, explanation, hole count and maximum-height change;
- opens a position-comparison workspace for sampled placements, with the observed resulting board beside the lowest- and highest-next-piece-option alternatives, plus their next-piece landing counts, hole counts and maximum heights.

A selected placement also exposes **Retry this placement**. The retry:
- reconstructs the exact pre-lock board, active piece, queue, held piece and HOLD-used state from the replay tick;
- preserves Cheese garbage provenance and the 100L refill sequence when applicable, while starting fresh run clocks and input-repeat timing;
- runs one placement through the normal simulation and controls;
- replays the retry's recorded inputs through the canonical tick engine and compares the locked piece pose, line-clear count and complete post-lock board with the original replay;
- reports an exact match or a different landing, including hole/height context when boards differ;
- exposes a clear retry action after the placement is reviewed, including after a top-out before lock;
- lets the player return to the original replay review at the same selected post-lock tick without re-importing the replay.

The review uses `inspectReplayStacking` from the canonical replay inspection path. It does not modify simulation rules, replay format, scoring, personal bests or persisted profile data. The helper in `replay-review.ts` only translates already-measured facts into concise explanatory copy and bounds the displayed sample.

## Evidence rules and limitations

- These labels are observations, not move grades. UTetris does not currently claim that a placement is best, brilliant, a mistake or a blunder.
- A line clear compacts rows. Therefore hole-count and height deltas are not attributed to a line-clearing placement.
- Hole count and maximum height are narrow board measurements; neither alone measures strategic quality, survivability, finesse or future queue compatibility.
- Every confirmed lock appears in the move list. Its displayed move number remains the original lock number.
- Alternative-placement comparisons are independently bounded to 32 evenly distributed positions. If a selected move is outside that sample, the interface says so rather than implying an exhaustive search.
- Alternative boards are generated by the existing untimed geometric placement enumerator. The comparison reports immediate next-piece flexibility only; it is not a best-move engine, and a larger count is not automatically better.
- The selected board is the deterministic post-lock state, including the next active piece when the run continues.
- Existing placement alternatives are untimed geometric comparisons. They omit gravity, DAS/ARR timing and lock-delay constraints and must not be described as engine-best moves.
- Cheese downstack coaching remains replay-specific. Its one-, two-, three-, four- and five-piece witnesses are not move rankings and do not establish an optimal route. Longer-route search is attempted only when shorter witnesses are unavailable, with explicit node, candidate, route and replay-position limits. Replay-derived downstack practice also preserves the selected position's held piece and whether HOLD has already been used for the active piece; these are part of challenge identity, not resettable convenience state.
- A retry match means the player reproduced the recorded piece pose and resulting board. A different landing is not labelled a mistake; the original replay move is not assumed to be optimal.
- Retry attempts use a fresh deterministic simulation and do not update Sprint runs, personal bests, Sprint Foundations baselines or persisted practice history. The pre-lock HOLD-used flag is preserved so a player cannot gain an extra HOLD that was unavailable in the original position; gravity, lock-delay and horizontal-repeat clocks restart for a fair fresh attempt.
- Imported replay files remain local to the browser. The review does not upload replay contents.
- CI and Chromium coverage do not establish physical iPhone or mobile Safari behaviour.

## Planned progression

The current slice establishes the move-list / board / coach interaction, bounded geometric alternatives, a one-placement canonical-engine retry with progressive evidence-backed hints, exact previous/next key-moment navigation, and sampled four-/five-piece recovery witnesses with board-stage snapshots. These are untimed geometric witnesses, not fastest or best routes. The remaining analysis work is specified in [DOWNSTACK_ANALYSIS_PLAN.md](DOWNSTACK_ANALYSIS_PLAN.md): (1) prove genuine four-/five-placement routes with fixtures (the current five-piece-preview fixture finds only a two-placement route); (2) add a dedicated exact 100L replay-position integration fixture; (3) determine whether residue above each original-garbage hole actually adds placements or clears naturally; (4) compare direct digs, dirty/non-linear setups and temporary-upstack routes over the same queue horizon, reporting trade-offs rather than an opaque grade; (5) evaluate varied 10L, 18L and 100L Cheese replays, then compare a fair subset of 100L positions with Blockfish. Publish the evidence and limitations before declaring downstack complete.

Do not move on to finesse training while the downstack coaching priority and its completion standard remain outstanding.

## Validation

The helper has unit coverage for hole increases, hole reductions, stack-height changes, line-clear geometry exclusions, bounded sampling, direct-clear/two-piece/three-piece route witnesses, blocked versus narrowed garbage openings, exact tick matching and route-event precedence. Browser E2E asserts that seeded live Sprint and Cheese runs expose the review list, that selecting a placement updates the tick position and selected state, and that sampled moves open a concrete board comparison. A new E2E path now retries a selected Sprint placement, verifies the one-lock feedback, checks the retry remains actionable and returns to the same replay position; seeded live Cheese review asserts that the key-moment navigator and its evidence explanation are available alongside replay-derived downstack coaching; unit tests cover preserved HOLD availability, Cheese and 100L refill state. A follow-up fix makes the retry action visible after a completed placement and gives top-out retries a specific recovery message. Exact-source CI for the latest retry increment is blocked: GitLab pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before a runner started because the project's CI quota was exhausted. No test failure was reported, but the retry increment has not been validated. The previous comparison snapshot passed GitLab Beta pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066): 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests. A new Vercel preview for the retry branch was also blocked by the free daily deployment limit; the newest available preview is an earlier commit and is not suitable for testing this retry.

The earlier position-balanced downstack evidence commit passed GitLab pipeline [3244391568](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244391568).


### Evidence-based key-moment navigation

The review provides **Previous** and **Next** controls that jump to the nearest replay placement identified by an explicit measured event across every confirmed lock. The complete move list keeps each destination visible and selectable, even on long replays:
- any confirmed line clear, labelled by the number of lines;
- a hole-count increase or reduction when the before/after board geometry is comparable;
- a maximum-column-height change when the hole count is unchanged and geometry is comparable.

Line-clear placements are not also labelled with hole/height deltas because row compaction prevents attributing those changes to the lock alone. Non-comparable observations are excluded. No arbitrary severity threshold, quality grade or best-move claim is used. The navigator reports the current key moment or the next available moment and disables navigation at either end.

Unit tests cover event classification and previous/next cursor boundaries. The seeded Sprint browser E2E journey checks next/previous navigation, the selected move and tick position. Browser E2E for this new increment is pending; the current CI quota is exhausted, so this increment must not be described as runtime-validated.


### Long-run key-moment retention

When a Cheese replay exceeds the 200-placement review limit, the move-list sampler reserves entries for the exact ticks used by the downstack key-moment analysis, then distributes its remaining entries across the run. This keeps the coach's evidence, move-list selection and replay-board position aligned without increasing the DOM limit. Original move numbers are preserved. A unit test covers required ticks in a 401-placement replay.

**Validation status:** this focused change has not been run locally or in CI. Exact-head validation remains required before merge.


### Progressive replay-retry hints

The one-placement replay retry now reveals three progressively specific hints derived from the selected replay lock: first the locked piece and a board-reading prompt, then the recorded orientation/column alongside the retry's starting orientation, and finally the exact recorded pose and line-clear result. The final hint explicitly frames the original landing as a comparison reference, not a strategic best-move claim. These hints are generated from the selected replay evidence rather than a fixed generic sequence. A unit regression test checks the revealed details against a deliberately different recorded pose and line-clear count.


## 2026-12-27 — visual-first Cheese review, first real-player replay

The Cheese replay review now opens with a short run recap and one plain-language coaching focus. It shows the observed placement beside a sampled reachable alternative when both can be compared at the same replay tick. Red/green cell differences are relative to the observed resulting board; next-piece landing counts are descriptive evidence, not a move-quality score. The main summary remains visible while detailed per-position metrics and route-search limitations are behind the closed **Advanced analysis** disclosure.

The first real-player fixture is the owner's uploaded 10L Cheese replay. Its recorded result is 7 of 10 original garbage rows cleared before hidden-row top-out, 116 total lines and 307 locked pieces. A dedicated simulation test re-executes it and compares the terminal result and final board with the replay's expected result. The browser journey also imports this exact replay and checks the plain-language recap. A comparison board and practice action must refer to the same selected tick; practice is shown only when a route exists from that exact position.

The alternatives are generated from UTetris's own deterministic simulation and bounded untimed geometric search. They are not Blockfish output, not timed execution guarantees, and not proof of a best move. Downstack coaching remains incomplete until varied real-player replays and human review establish that the guidance is accurate and useful.
