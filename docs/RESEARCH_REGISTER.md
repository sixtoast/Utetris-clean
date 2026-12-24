# Research Register

**Status:** Active. Findings must be evidence-backed before they become product rules.

## Evidence policy

Preferred order:
1. Official rules/specifications and primary game documentation.
2. Reproducible source code and test vectors for a specific game/version.
3. Peer-reviewed research and reputable technical papers.
4. Established community documentation with clear version/context.
5. Individual community claims, treated as hypotheses until independently checked.

Every mechanic or benchmark must state ruleset, game version, mode and assumptions. A claim true in TETR.IO is not automatically true in Jstris, another Guideline-derived game or NES Tetris.

## Claims requiring verification

| Claim / topic | Why it matters | Required treatment |
|---|---|---|
| Every placement has a finesse solution using at most two horizontal shifts | Could create a false universal training rule | Test across piece, spawn state, rotation system, board geometry and input model; publish conditions/counterexamples |
| Human players have a 10 keystrokes/second ceiling | Could mislead control training | Find credible human-performance evidence; distinguish average, peak, sustained and device-dependent rates |
| T-spin mini/full classification | Affects scoring and analysis | Implement per-ruleset detection including kick/spin exceptions and test vectors |
| Perfect-clear opener success rates | Affects lesson probability claims | Recompute from queue/randomiser/hold/search assumptions; distinguish theoretical and practical |
| Fixed 40L/Sprint benchmark tiers | Can misclassify learners | Gather cohort data; define device, ruleset and input context |
| Solo scoring/clear tables | Directly affect solo scores and analysis | Obtain exact versioned sources and golden tests |
| Guideline officially recommends Sprint/Ultra | Could falsely attribute recommendations | Require a primary official source; otherwise remove attribution |
| DAS/ARR/ARE recommended defaults | Settings vary by game and player | Verify source and exact context; treat as tunable profiles, not universal recommendations |
| “Optimal” placements | Engine objective may differ from human goals | State objective function, search depth, information assumptions and execution cost |
| Lookahead and visual attention limits | Informs drills and UI | Distinguish laboratory evidence, expert observation and product hypotheses |
| State-space size / NP-hardness | Easy to overstate implications | Verify formal result and scope; complexity result does not imply useful bounded search is impossible |
| Replay format compatibility (.ttr etc.) | Import/export and legal interoperability | Verify public format documentation, version coverage, licensing and test fixtures |
| Touch/controller suitability | Affects iPhone product quality | Conduct real-device usability and latency tests |

## Research areas

- Guideline and major platform mechanics: randomisers, SRS, lock delay, gravity, hold, scoring, spins and garbage.
- Existing learning tools, trainers, replay formats and analyzers.
- Opener decision trees and queue-conditioned strategies.
- Finesse pathfinding and real input-sequence constraints.
- Board evaluation, search algorithms, reinforcement learning and AI agents.
- Human visual attention, working memory, motor control, fatigue and deliberate practice.
- Latency, keyboard rollover, polling, controller and touch ergonomics.
- Score validation, leaderboard integrity and prevention of score/replay tampering.
- Accessible design and beginner learning outcomes.
- Hosting options, free-tier limits and latency from South Africa.

## Evidence log template

For each finding record:
- claim;
- source title and URL;
- source type and date;
- exact ruleset/version;
- method and assumptions;
- result;
- limitations;
- confidence;
- product decision affected;
- test required.

## Product validation questions

- Can beginners understand the first lesson and start a game without help?
- Do the drills transfer into real play?
- Are progress metrics understandable and motivating rather than misleading?
- Does replay analysis explain findings well enough for users to trust/correct them?
- Are solo controls responsive and accessible across supported devices?
- Which mobile input method is actually usable for competitive play?
- What optional user-generated learning content can be safely moderated?



## Technical architecture evidence — 2026-12-19

Initial primary-source research is recorded in [Architecture Evaluation](ARCHITECTURE_EVALUATION.md). These are current snapshots, not guarantees; recheck provider pricing and limits before implementation or launch.

| Topic | Source and finding | Confidence / limitation |
|---|---|---|
| Cross-platform client | [Expo web documentation](https://docs.expo.dev/workflow/web/) documents web support and React Native Web reuse; [React Native platform-specific code](https://reactnative.dev/docs/platform-specific-code) supports platform-specific modules and shared native modules. | High for documented framework capability; performance and code-reuse quality must be measured in UT-001 spike. |
| Rust/WASM interop | [wasm-bindgen guide](https://rustwasm.github.io/docs/wasm-bindgen/) documents Rust/JS interoperability and TypeScript bindings. | High for interop capability; no evidence yet that WASM is needed or faster for this simulation. |
| Godot iOS export | [Godot iOS export docs](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_ios.html) require macOS + Xcode. [Web export docs](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html) warn of mobile web performance and payload considerations. | High for stated export requirements; exact version and target device must be pinned during spike. |
| Unity licensing | [Unity Personal](https://unity.com/products/unity-personal) currently lists eligibility below US$200,000 revenue/funds raised over prior 12 months; [Runtime Fee cancellation](https://unity.com/blog/unity-is-canceling-the-runtime-fee) announced cancellation in 2024. | High for published terms as viewed; recheck legal terms before adoption. |
| Supabase free tier | [Supabase pricing](https://supabase.com/pricing) lists 500 MB DB, 5 GB egress, 1 GB storage and free-project pause after one week inactivity; automatic backups are not included on free. | High for current listed plan; limits/pricing can change and do not prove production suitability. |
| Cloudflare Workers | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [limits](https://developers.cloudflare.com/workers/platform/limits/) list 100,000 requests/day and 10 ms CPU/request on Free; paid Workers plan has US$5/month minimum. | High for documented quota; check request CPU and plan limits before deployment. |

| Cloudflare R2 | [R2 pricing](https://developers.cloudflare.com/r2/pricing/) lists 10 GB-month, 1m Class A and 10m Class B operations in free allowance, with free internet egress. | High for listed allowance; current Dec 2026 pricing page also notes a Standard storage price change for new subscriptions from 2027-01-01. |

| iOS distribution | [Apple Developer](https://developer.apple.com/get-started/) lists free on-device testing with a free account and US$99/year for Developer Program distribution/TestFlight. | High for Apple-published terms; region/local-currency amount may vary. |
| South African regions | [AWS region/AZ list](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-availability-zones.html) lists `af-south-1`; [Azure region list](https://learn.microsoft.com/en-us/Azure/availability-zones/az-region) lists Johannesburg and Cape Town regions. | High for region existence; does not establish latency, availability of every service, price or route quality. |

**Interpretation:** A TypeScript shared core with separate web and native presentation is currently the most practical prototype candidate. This is a recommendation, not an accepted ADR. No service has been provisioned and no paid service is approved.



## Solo-mode research — 2026-12-19

This research supports mode selection only. It does not authorise copying another game's implementation, branding, assets or exact rules without separate technical and IP review.

| Source | Verified information | Product implication / limitation |
|---|---|---|
| [TETR.IO official website](https://tetr.io/) | The official landing page presents a Solo section with 40 Lines (clear 40 lines as quickly as possible), Blitz (score within two minutes), Zen (endless practice) and Custom. | Demonstrates established solo-mode patterns. Does not provide a complete technical rules specification for reproducing them. |
| [Jstris official guide](https://jstris.jezevec10.com/guide) | The guide identifies itself as version v1.40.1, documents configurable controls and lists single-player Sprint, Cheese Race, Ultra, Survival, Maps and 20TSD modes. It says completed game modes generate replays and describes leaderboards. | Strong source for mode taxonomy and replay/learning workflow. It is a mixed multiplayer/single-player site; only its documented solo patterns are relevant here. Exact mechanics need versioned conformance research. |
| [Jstris About page](https://jstris.jezevec10.com/about) | Describes Sprint variants (20/40/100/1000 lines), Cheese Race, Ultra, Survival, Maps and 20TSD. | Useful for identifying training variety, not evidence that all modes belong in the first release. |

**Proposed UT-002 starting mode (not yet accepted):** a 40-line Sprint-style solo mode. It has a clear objective, supports timing and replay analysis, and avoids attack/garbage/match-state complexity. The exact engine ruleset (randomiser, rotation, gravity, lock behaviour, hold, scoring, input timing and start/end conditions) must be specified separately and pinned to a version. A TETR.IO or Jstris mode name is a reference point, not a claim of compatibility.

## Status

An earlier conversation summary mentioned that a further Deep Research task had been started, but no retrievable task identifier or result is present in the current project record. Treat that status as **unverified**, not as an active research job. Re-dispatch only if an appropriate research tool is available and the task is explicitly started; record its identifier, scope, status and result here. Any returned research must be reviewed and reconciled with this register before decisions are marked verified.


## Initial 40-line ruleset research — 2026-12-19

The following sources informed UT-002. They establish reference conventions and observed product patterns; they do **not** constitute an official complete current Tetris rules specification.

| Source | Evidence recorded | How UTetris uses it | Limitations |
|---|---|---|---|
| [TETR.IO official website](https://tetr.io/) | Its Solo section describes 40 Lines as completing 40 lines as quickly as possible. | Supports selecting a 40-line time-trial objective. | Does not disclose the complete simulation rules. |
| [TETR.IO official mechanics FAQ](https://tetrio.github.io/faq/mechanics.html) | Documents handling concepts including DAS, ARR, soft-drop factor and SRS for TETR.IO. | Helps identify input/rotation concepts that must be explicitly versioned. | TETR.IO-specific behaviour; values are not assumed to be universal. |
| [Jstris official guide](https://jstris.jezevec10.com/about) | Identifies 7-bag as its standard/default randomiser, five previews by default, and documents lock-delay and gravity settings. | Supports the practicality of these familiar mechanics as baseline candidates. | Jstris-specific defaults; not automatically UTetris rules. |
| [TetrisWiki: Guideline](https://www.tetris.wiki/Guideline) | Community reconstruction describes a 10×20 visible field plus 20-row buffer, SRS, hold, 7-bag, 0.5 s lock delay and 15 move resets. | Reference for common modern conventions. | Not an official current public specification; the page explicitly describes its reconstruction as based on interviews, an old leaked document and observed games. |
| [TetrisWiki: Super Rotation System](https://www.tetris.wiki/Super_Rotation_System) | Documents standard SRS spawn conventions and JLSTZ/I kick transition tables. | Kick tables are reproduced in the UTetris v0.1 ruleset with explicit coordinate convention. | Community-maintained reference; must be validated with independent golden fixtures. |

### UTetris design decisions (not external facts)

- Ruleset ID/version: `utetris.sprint40@0.1.0`.
- 240 simulation ticks/second.
- 1 row/second normal gravity; 20 rows/second soft drop.
- 167 ms DAS and 33 ms ARR.
- 500 ms move-reset lock delay with a 15-reset cap.
- Five next previews and one hold slot.
- Time-to-40-lines is the only ranked metric; no score or spin bonuses.

These values are documented as UTetris choices in `docs/RULESET_40L_SPRINT_V0_1.md`. The tick rate and handling values remain subject to real-device testing. Any gameplay-affecting change requires a new ruleset version.

**Evidence date:** all sources accessed 2026-12-19. See the ruleset document for source URLs and limitations.


## Finesse evidence review — 2026-12-20

The current Sprint 40 v0.1.0 simulation exposes deterministic spawn masks/origins, collision, SRS kick tables, DAS/ARR timing, gravity, lock delay, hold and replayed external input events. This is sufficient to investigate a ruleset-specific reference model, but aggregate input counts are not a finesse metric: a held direction can generate multiple DAS/ARR movements, rotations can fail or kick, and gravity/lock timing constrain legal sequences.

**Decision:** no finesse score or universal horizontal-shift rule is approved. A reference must identify the exact locked placement and starting state, declare the input profile and cost function, model the canonical timing/rotation rules, and be validated against independent fixtures. See [Finesse Evidence Model](FINESSE_EVIDENCE_MODEL.md) for requirements and staged acceptance. Geometry-only reachability is exploratory and cannot grade a replay.


## Cheese Race and practical downstack training — 2026-12-23

**Research question:** Which practice activities do real modern Tetris players use for downstacking, and what should UTetris implement rather than inventing isolated lesson puzzles?

| Source | Finding recorded | Product use and limitation |
|---|---|---|
| [Jstris — About / single-player modes](https://jstris.jezevec10.com/about) | Lists Cheese Race among its single-player modes, alongside Sprint, Ultra, Survival, Maps and 20TSD. The mode is an established practical training format, not a UTetris invention. | Supports adding Cheese Race as a sustained solo practice mode. The page is a mode overview, not a complete implementation specification; exact garbage-generation and scoring rules must be separately defined. |
| [How to Tetris — Mastering Downstacking](https://howtotetris.com/14-mastering-downstacking-bookd/) | Describes 10L/18L as shorter Cheese options and 100L as a longer challenge focused on clearing garbage efficiently, including minimising pieces used. | Supports short and long race formats and pieces-used efficiency as a meaningful result. This is a community tutorial, not an authoritative universal rules specification. |
| [WinterNebs — TETRIS-FAQ: Cheese](https://winternebs.github.io/TETRIS-FAQ/cheese/) | Explains 100L Cheese as a downstack task; highlights avoiding blocked upcoming holes, using previews and preserving clean stacking/next-move options. | Supports continuous queue-aware downstack practice and replay review of blocked holes. Advice is community guidance; do not turn dated benchmark bands into UTetris skill ratings. |
| [TETR.IO](https://tetr.io/) | Lists 40 Lines, Blitz, Zen and Custom in Solo; Zen is positioned for practice. | Establishes that players use dedicated solo practice modes in addition to timed Sprint. It does not specify UTetris Cheese mechanics. |
| Community discussions (Reddit references reviewed during this research: `turn285172reddit58`, `turn285172reddit61`, `turn285172reddit55`, `turn668815reddit39`) | Players recommend 100L Cheese, preview use and continuous garbage practice; some use custom Zen cheese fields for repeated downstacking. | Useful evidence of real practice habits, but individual advice is not a universal prescription or benchmark. |

### Product conclusions

1. Do not replace sustained downstack practice with arbitrary one-board puzzles. Prepared-board exercises can teach a specific recognition/execution concept, but they do not reproduce the repeated decisions, queue reading and recovery of a Cheese race.
2. Keep 10L and 18L as short formats; PR #254 merged 18L while retaining 10L as default.
3. Treat 100L as a separate long-form mode requiring a continuous deterministic garbage queue. The current UTetris Cheese implementation creates a fixed initial field capped at 20 rows; increasing that initial height is not a valid 100L implementation on the 40-row simulation board.
4. A 100L design must define garbage replenishment, row provenance, deterministic hole sequence, queue/PRNG continuation, multi-line clear handling, top-out and replay versioning. A clear of player-created rows must not count as progress against original garbage.
5. Record transparent outcomes such as elapsed time, pieces used and garbage rows/cells cleared. A candidate efficiency measure is pieces used per original garbage row cleared (or its reciprocal, rows per piece); publish the exact formula and avoid unvalidated player tiers.
6. Use actual replay evidence for coaching: whether the player blocked upcoming holes, created avoidable cavities or preserved a route. Do not call a geometric path timed-executable or optimal without timing-aware validation.

**Confidence:** High that Cheese Race and 100L downstacking are established community practice formats; medium for the precise interpretation of the community guides as a shared cross-game standard; low for any universal benchmark thresholds. UTetris must define and version its own exact mechanics.

**Implementation status:** 10L and 18L Cheese are merged (PR #254). The deterministic 100L implementation is under review in PR #257; its exact-head CircleCI unit and browser E2E checks are required before merge. See [Cheese Race research and design](CHEESE_RACE_RESEARCH_AND_DESIGN.md) for the full source review and UTetris-specific refill rules.

### Inspection of the current UTetris Cheese implementation

Inspected on main commit `e3a89b6090e9d9162b931843aa8c61fb8d89d9ea`:

- `createCheeseGarbageField` in `packages/sim-core/src/cheese-garbage.ts` creates a 10×40 board with a fixed initial field at the bottom, one random hole per row, and a maximum initial height of 20. It uses a dedicated salted PRNG stream, so garbage generation does not consume or change the seven-bag piece queue.
- `createCheeseSimulation` sets the target to that initial height and starts the garbage-row/cell counters at zero. There is no pending garbage queue or refill step.
- `clearFullLinesWithGarbage` in `garbage-provenance.ts` compacts the board and provenance mask together. A cleared row counts as garbage progress when it contains at least one original garbage cell; player-only rows do not count.
- `resolvePieceLock` completes Cheese when the cumulative garbage-row counter reaches the target, then checks hidden-row top-out and spawns the next piece. It does not add replacement garbage.
- The current replay challenge stores `garbage_height` and `garbage_generator_version`; replay reconstruction regenerates the fixed initial field from the seed. A queued 100L mode therefore needs a distinct, explicitly versioned challenge/generator contract and deterministic continuation state. Simply changing the height cap or target would not implement it.

**Important distinction:** public Jstris descriptions establish the 10L/18L/100L formats and their downstack-efficiency objective, but the sources reviewed do not specify the exact internal 100L row-insertion algorithm. A bounded-board pending-garbage queue with deterministic refill is a proposed UTetris design to investigate, not a claim about Jstris's private implementation. If exact Jstris parity is desired, validate the observable behaviour against the live mode/replays before freezing the rules.

### Additional efficiency and coaching references

- [SwiftDigger](https://github.com/repomorphism/SwiftDigger) describes dig-race efficiency as lines cleared relative to pieces placed, and explores multi-preview downstack search. It is an experimental solver/research project, not a calibrated player benchmark.
- [Blockfish](https://github.com/blockfish/blockfish) describes Cheese Race as clearing 100 garbage lines with as few tetrominoes as possible and positions its bot as a replay/placement practice aid. Its algorithmic performance is not a human skill scale.
- These sources support reporting pieces used alongside elapsed time and garbage progress. They do not justify importing old benchmark bands or labelling a player's run with an unvalidated tier.
