# Community-Informed Training Direction

**Status:** Product direction  
**Last updated:** 2026-12-22

This document records the agreed direction for UTetris training and coaching. It is intended to prevent feature work from drifting into arbitrary drills, speculative analytics or engineering activity that does not help players improve.

## Product requirement

UTetris must teach players how to become better at Tetris, not merely provide a collection of playable puzzles or display more statistics.

Training should be grounded in:
- Skills that players actually practise in the Tetris community.
- Observable evidence from a player's inputs, board states, placements and replays.
- Clear explanations of why a technique matters and when it is useful.
- Repeated practice with feedback that helps the player improve over time.

Do not invent community consensus, universal training routines, target times or performance thresholds. If evidence is anecdotal, label it as anecdotal. If a benchmark has not been validated for the relevant game variant and player level, do not present it as a standard.

## Agreed practice priorities

The default order for training work is:

1. **Clean stacking and 40-line Sprint fundamentals.** Help players build stable, efficient stacks and understand the consequences of placements. Sprint offers a repeatable solo benchmark, but time alone is not a complete measure of skill.
2. **Downstacking.** Practise finding and clearing lines through messy or garbage-filled boards. Prefer a sustained, replayable challenge over another isolated one-move puzzle. Community examples include Jstris Cheese Race-style practice.
3. **Finesse.** Teach efficient movement and rotation inputs, grounded in the active control scheme and the game's actual input logs. Do not grade finesse until the expected movement model and supported controls are defined.
4. **Lookahead and queue planning.** Practise planning placements with upcoming pieces while maintaining a safe stack.
5. **T-spins, openers, combos and perfect clears.** Add these as focused modules after the foundations above are usable. Examples include TKI, DT Cannon and Perfect Clear routes, but drills must explain the setup, required sequence and relevant assumptions.

This is a default priority, not a ban on fixing a more urgent gameplay, replay, accessibility, security or reliability problem. Any departure must be explained with the specific player benefit and evidence for changing the order.

## Replay and coaching requirements

Replay and coaching are core learning features, not decorative post-game extras.

- A replay must show the complete playfield, including the lower rows, and visibly animate active falling pieces rather than only showing locked-piece teleportation.
- A player must be able to inspect the moment a relevant placement or mistake occurred.
- Coaching must point to a specific, reproducible event in the replay and explain what the game state shows.
- Separate measurements from interpretations. For example, an increase in covered holes is an observable warning sign, not automatic proof that a placement was wrong; deliberate setups can temporarily create holes.
- Explain why an event matters, what the player could inspect or try differently, and which practice activity can help.
- Do not claim a move was optimal or strategically bad unless the evaluator can justify that judgement from the available evidence.
- Build towards feedback that identifies recurring weaknesses across attempts, rather than giving disconnected generic tips.

The current hole-increase coaching slice is only a starting point. It must not be described as a complete coaching system.

## Training experience standard

A useful training activity should normally provide:

1. A clear skill and objective.
2. A playable situation that exercises that skill.
3. Useful instructions or progressive hints without giving away the answer immediately.
4. Feedback based on what the player actually did.
5. A solution or demonstration when appropriate.
6. A way to retry and see whether performance improves.

Do not create a drill merely because it is easy to implement. Explain which real skill it trains, why that skill matters, and how success is measured.

Prefer sustained modes and meaningful practice loops where appropriate. A series of unrelated fixed-board puzzles is not a substitute for downstacking, Sprint, finesse or lookahead practice.

## Community research and evidence discipline

Use community practice as an input to product decisions. Research should examine real player routines, established training tools, competitive play and differences between game variants.

Useful starting points include:
- [Jstris](https://jstris.jezevec10.com/) for Sprint, Cheese Race and other solo practice formats.
- [TETR.IO](https://tetr.io/) for modern Guideline-style play and player-facing performance context.
- [Four.lol](https://four.lol/) for explanations of openers and stacking techniques.
- [Hard Drop](https://harddrop.com/) for Tetris mechanics and community knowledge.
- [TetrisWorkout](https://github.com/AndrewEmets/TetrisWorkout) as a reference for scenario-based spin, opener and perfect-clear exercises.

These are research starting points, not proof that every feature or routine is universally used or effective. Validate claims against primary sources where possible, and record the game variant and context. Do not convert an individual player's routine or an uncited online claim into a universal recommendation.

Community-reported session lengths, PPS targets, finesse percentages and Sprint times are examples only unless supported by reliable evidence for a defined cohort and ruleset. Do not hard-code them as goals or grades.

## Downstack mode: researched product requirements

**Next training mode after the current replay/prepared-state blockers are resolved:** a solo Cheese Race-style downstack challenge.

The format is established in modern Guideline-style community practice:
- Jstris describes Cheese as a mode that starts with 10 lines of garbage and asks the player to downstack through it; its guide also describes 10-, 18-, 100-line and infinite Cheese Race options. [Jstris mode overview](https://jstris.jezevec10.com/about) · [Jstris guide](https://jstris.jezevec10.com/guide)
- Jstris' changelog documents Map Downstack as a separate practice format where players clear player-created maps; maps can use a random or author-defined queue and can require clearing all map blocks or a Perfect Clear. This is a later content-expansion path, not a requirement for the first cheese mode. [Jstris version history](https://jstris.jezevec10.com/about/versions)
- The community Cheese Guide recommends focusing on not blocking future garbage holes and using previews to plan several pieces ahead. Treat these as useful coaching themes, not universal rules that every position must obey. [TETRIS-FAQ Cheese Guide](https://winternebs.github.io/TETRIS-FAQ/cheese/)
- Blockfish is a specialised Cheese Race downstack bot that evaluates piece efficiency and placement options. It is a useful future research/reference project, not a dependency for the first player-facing mode. Its repository is LGPL-2.1 and its implementation is Rust. [Blockfish repository](https://github.com/blockfish/blockfish)

### First playable version

**Prerequisite:** the canonical simulation and replay format must support a versioned custom starting board and deterministic replay from that exact state. The current `main` replay envelope still starts from a seeded empty board; the prepared-state/replay work in the open PR stack is intended to close this gap. Do not implement a downstack mode with a one-off board mutation that cannot be faithfully replayed. Resolve and validate that prerequisite first.

- Solo only; no rooms, matchmaking, opponent or network dependency.
- The main practice mode must use **seeded random generation**, not one permanently fixed garbage pattern or authored piece solution. Each new attempt should produce a different valid garbage-hole layout and a normal Guideline seven-bag queue. A seed plus generator version/settings must reproduce the exact same board and queue for replay, review and retry.
- Keep a separate authored-map/lesson format for deliberately selected teaching situations. A map may optionally use a predefined queue when the purpose is to teach a particular concept. Never present performance on a memorised fixed map as general downstack ability.
- Start with a modest, controlled garbage volume (10 rows is a familiar Cheese starting format in Jstris). Add more rows or endless variants only after the first mode is playable and balanced. [Jstris Cheese mode](https://jstris.jezevec10.com/about)
- Use the canonical UTetris simulation, input handling, board renderer and replay path. Do not create a separate rules engine for training.
- Track the original garbage cells/rows through line clears. Completion must mean the starting garbage has actually been removed, not merely that the player has accumulated an arbitrary number of line clears elsewhere on the board.
- Record elapsed time and pieces placed as separate descriptive outcomes. A piece-efficiency measure may be shown with its formula and denominator, but must not become an unvalidated skill grade or community rank.
- Show the remaining garbage clearly during play. Give the player a clean retry path and a complete replay of the attempt.
- Keep the first release focused on static garbage. Rising garbage/survival is a distinct pressure mode and should not be bundled into the first implementation.

### How downstack coaching should teach

Coaching should teach transferable decisions, not reveal or grade one memorised sequence. The first curriculum should be progressive and optional during a live attempt:

1. **Read the field:** identify the current garbage opening, the next opening(s), surface height and the blocks that currently obstruct access. Teach the player to look at what a placement will leave behind after a line clear.
2. **Read the queue:** use the visible preview (initially the same five-piece preview exposed by the game) to consider which pieces can reach the next useful clear. Do not require a fixed multi-piece lookahead target before the player has learned the basics.
3. **Keep access open:** show when a placement puts blocks over a future garbage opening. Explain the extra work that may be required to uncover it. This is a warning, not an automatic mistake label: sometimes temporary covering is necessary or is part of a valid setup.
4. **Choose a workable route:** teach that the immediate line clear is not always the best placement. Sometimes the player must place a piece to create a platform, flatten a jagged surface or make a later hole reachable. Explain the board consequence rather than prescribing one universal move.
5. **Recover:** when the original route is no longer available, teach the player to flatten/smooth the surface, preserve safe placements and search for a new accessible clear instead of blindly waiting for one ideal piece.

The teaching loop should have three layers:

- **Before/during play:** a short optional focus prompt (for example, “notice the next garbage opening before locking”) and contextual hint on request. Do not constantly interrupt or autoplay the answer.
- **After a meaningful event:** explain the observed board change with a before/after snapshot and the exact piece/placement. Distinguish facts (e.g. “this placement added two cells above the next hole”) from judgement (“this was poor”). Only make the latter claim when the evaluator can demonstrate a defensible alternative under the same queue and rules.
- **After the run:** show a small number of evidence-backed observations, link each to the replay tick, explain why it matters, and assign one relevant next practice focus. Track whether the same pattern recurs across attempts before calling it a persistent weakness.

The coaching should initially detect a narrow set of explainable events:
- A placement covers or increases the obstruction above a known future garbage hole.
- A placement exposes a lower hole or clears a row through the garbage.
- The player stacks extra height while waiting for a piece, where a measurable lower-risk alternative exists.
- The player uses a preview piece to make a clear possible, where the queue and board make that relationship explicit.

Do not claim the game knows the globally optimal move. A one-step evaluator can report immediate consequences; a limited lookahead evaluator can compare a small set of legal continuations; neither should be described as perfect strategic judgement. If no defensible comparison is available, phrase the feedback as a question or observation and let the player inspect the replay.

### Randomisation, fairness and replay integrity

- Generate garbage-hole layouts with a documented, versioned seeded generator. The generator must create valid rows and apply explicit constraints (for example, reject accidental fully filled rows or unintended empty rows) without forcing a repeated hand-authored pattern.
- Avoid overfitting the generator to one hole column, one repeating cycle or a tiny catalogue of layouts. Use tests to establish the intended distribution and validity, not to claim that the generator represents every real multiplayer garbage distribution.
- Generate the piece queue with the normal seven-bag randomiser, not an arbitrary per-piece uniform draw and not a handpicked solution. The queue and randomiser version must be part of the replay's reproducible initial state.
- Separate board-generation seed from any future queue seed only if the replay schema and implementation need that distinction; otherwise define one deterministic seed derivation scheme and version it.
- Keep retry semantics explicit: “retry same challenge” reuses the same board and queue; “new challenge” generates a new seed. Do not silently change the board when the player restarts a replay.
- The first release should not inject a hidden adaptive queue or secretly make boards easier/harder based on player performance. If adaptive difficulty is explored later, disclose it, make it opt-in and preserve replay reproducibility.
- Validate that generated challenges are playable under the supported ruleset, but do not require every generated board to have one unique solution. Real downstacking often has several workable routes.

### Coaching progression and success

Use teaching stages rather than invented rank thresholds:

- **Stage A — Find the hole:** recognise the next garbage opening and clear through it with hints available.
- **Stage B — Avoid blocking access:** notice how a placement affects the next opening; hints become less explicit.
- **Stage C — Use the preview:** plan a short sequence from the current queue and compare the result.
- **Stage D — Recover and adapt:** handle varied, seeded garbage patterns without a prescribed route.
- **Stage E — Independent practice:** remove prompts and use replay review to identify recurring decisions.

Progress should be based on demonstrated behaviours across multiple different seeds, not one successful puzzle. Report observable measures (garbage rows removed, pieces placed, time, obstruction/covered-hole events and retries) with clear definitions. Do not collapse them into a single “downstack skill” score until UTetris has validated such a score against real player performance.

### Reuse assessment

- **Jstris:** strongest reference for the actual Cheese Race and Map Downstack player experience. Reuse its publicly observable mode concepts, not its private assets or code.
- **Blockfish:** relevant algorithmic research for downstack evaluation, but not a first-release dependency. Assess runtime, licence compatibility and integration only if/when automated placement feedback becomes valuable.
- **Four-tris:** its README describes an AutoIt/WinAPI desktop tool and its source declares GPL-3. It is not a practical web/iPhone component to embed in UTetris. Its interaction ideas can be studied, but do not copy its code without a deliberate licence decision. [Four-tris repository](https://github.com/fiorescarlatto/four-tris)
- **Himitsu downstack practice:** a useful puzzle reference, but its page is not evidence of an embeddable code library or a licence to reuse its content. Treat it as a reference only unless permissions are established. [Downstack puzzle practice](https://himitsuconfidential.github.io/downstack-practice/)

Do not introduce community thresholds such as a target piece count, PPS or time grade into the first version. First collect UTetris' own compatible attempt data and validate the experience with players.

## Reuse and licensing

Follow the project rule: **reuse first, build only where necessary**.

Before implementing a substantial training feature, look for existing projects, tools and proven interaction patterns. Assess:
- Licence and permission to reuse code, assets and datasets.
- Maintenance and compatibility with UTetris' web and iPhone targets.
- Correctness for the relevant Tetris ruleset.
- Security, performance, dependency and integration costs.
- Whether reuse genuinely improves the player experience or saves meaningful work.

The TetrisWorkout repository is a useful behavioural reference, but its repository currently has no recognised licence. Do not copy its source code, mined scenarios or other protected material unless reuse permission or a suitable licence is established. Independently implement ideas from publicly observable behaviour where appropriate, and preserve required attribution for any licensed material.

## Variant and ruleset awareness

Do not mix mechanics or training assumptions across NES/Classic, Guideline/SRS, and other variants. A drill must declare the ruleset and relevant assumptions it expects. Controls, rotation systems, kick behaviour, scoring and common competitive practices can differ.

## Delivery guardrails

Before starting a training task:

1. Inspect the current implementation, roadmap, open pull requests and CI state.
2. Check whether the behaviour already exists or is being implemented on an existing branch.
3. Check relevant community evidence and reusable projects.
4. State the player problem and the measurable improvement the task should deliver.
5. Choose the smallest coherent implementation that addresses it.
6. Validate the real player interaction proportionately; do not create redundant tests or documentation work for its own sake.
7. Update the relevant project documentation when the product direction or implementation status changes.

Do not start another feature on top of a broken prerequisite branch without first resolving or explicitly isolating that blocker. Do not let a long chain of stacked pull requests obscure what is actually usable.

## Non-negotiable project constraints

- No live human multiplayer, matchmaking, online lobbies or networked tournaments unless explicitly authorised.
- Bot opponents and offline/solo competitive modes are allowed.
- Initial budget is R0. No paid services or purchases without approval.
- No deployments without explicit permission.
- Use CircleCI; do not introduce GitHub Actions.
- Do not claim mobile support without appropriate validation on supported devices.
- Report implementation, local testing, CI validation, merge, deployment and physical-device validation as separate facts.

## Decision rule

When choosing between possible tasks, choose the one that delivers the greatest meaningful improvement to the player's ability to play, understand or improve at Tetris, without unacceptable correctness, security or maintenance risk.

If a proposed task does not clearly serve that outcome, do not build it yet.


## Downstack implementation-critical rules

The first playable downstack mode must not confuse ordinary line clears with removal of the starting garbage. The current canonical simulation exposes a general `linesCleared` counter and a binary board; neither tells the coach whether a cleared row actually contained original garbage. A player could clear a self-built row and appear to make downstack progress.

Before presenting a garbage-removal objective or statistic as authoritative, the implementation must preserve garbage provenance through line clears:

- Generated garbage cells/rows must be distinguishable from cells placed by the player.
- When a full row is removed, the simulation must report whether that row contained starting-garbage cells.
- Row compaction must move provenance in exactly the same way as the visible board.
- The objective must count only cleared rows that contained original garbage, not every line clear.
- Tests must cover a player-built line above the garbage, a mixed row completed through a garbage hole, multiple simultaneous clears and provenance after compaction.

This should be implemented in the deterministic simulation/core, not inferred later from the final binary board. Keep the ordinary Sprint rules and replay behaviour unchanged when no garbage provenance is present.

### Challenge generation and reproducibility

- Generate garbage holes from a dedicated deterministic random stream derived from the challenge seed. Do not consume or alter the seven-bag piece queue to create garbage.
- Preserve the existing xoshiro128** seven-bag queue unchanged: each bag contains each of the seven pieces exactly once.
- A new challenge seed must reproduce both its initial garbage layout and its piece sequence. Retrying a challenge must restore the exact same initial board, active piece, queue and randomiser continuation.
- A different challenge seed should vary the garbage pattern while retaining the same declared generation rules. Do not manipulate the queue to make a generated board artificially easy or force a unique solution.
- Keep the generation algorithm versioned in challenge metadata so future changes do not silently alter old challenge meaning.

This is a prerequisite for honest progress tracking, useful replays and coaching. A first version may report garbage rows cleared, pieces placed and elapsed time; it must not claim a strategic grade or an optimal route.
