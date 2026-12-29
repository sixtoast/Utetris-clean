# Finesse Guide and Training Research

**Research date:** 2026-12-29  
**Repository:** `sixtoast/Utetris-clean`  
**Workstream:** `feat/finesse-foundations`, PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26)  
**Purpose:** Inform an effective, mechanics-correct Finesse learning path. This is a research register, not a claim that the proposed curriculum has been empirically validated.

## Executive findings

1. Finesse is a learned movement vocabulary for a piece, target and handling model. The common two-step scheme is not a universal promise that every move in every game can be done in two physical key presses. The source tables explicitly distinguish 0G/60 Hz SRS, 20G SRS and wall-finesse cases.
2. A useful curriculum should move from deliberate single placements to a complete seven-piece/orientation/column map, then DAS wall routes and tap-backs, then kick-dependent and stack-obstructed situations. Teach both rotation directions rather than one default rotation.
3. A reference route is only valid for the exact UTetris ruleset and input profile. Community tables are starting references; every route must be executed through the canonical sim-core engine and checked against exact locked cells.
4. The existing two T-piece lessons are useful demonstrations of the lesson UI and exact-target verification, but they are not yet a complete foundational finesse curriculum. They currently practise one rotation and one single-cell horizontal movement in open space. The next meaningful curriculum milestone is coverage across all seven pieces and meaningful target offsets, not simply adding more T-piece variations.
5. Training should teach and then fade assistance: show the target and a clear reference, let the learner attempt it, provide specific feedback after lock, retry, and later mix familiar cases without the reference route. Progress should be based on repeatable accuracy across varied cases, not one lucky pass, speed, raw key counts or an unvalidated grade.
6. Mobile and keyboard should share the same canonical scenario definitions. The UI should explain hold-to-wall, tap-back and rotation choices with annotated intermediate board states, not rely only on text instructions.

## Source register

### 1. TetrisWiki — Movement finesse

- URL: https://www.tetris.wiki/Movement_Finesse
- Relevant detail: defines movement/two-step finesse as minimising key presses and links separate tables for 0G 60 Hz SRS, 0G 60 Hz ARS, 20G SRS, 20G SRS wall finesse and ARS variants.
- Applicability: authoritative community reference for the distinction between ruleset/gravity/handling-specific movement tables; use it to identify coverage categories and compare routes.
- Limitations: community wiki, not a UTetris specification or controlled learning study. The two-step claim is tied to the listed assumptions. Content is CC BY-NC-SA 4.0; do not copy its diagrams/tables into UTetris without checking attribution, share-alike and non-commercial obligations. Prefer independently generated UTetris diagrams and routes.
- Decision: use as a reference map, not as executable truth.
- Page last edited date shown by page: 1 April 2025.

### 2. TetrisWiki — 0G 60 Hz SRS movement finesse and per-piece pages

- URLs:
  - https://www.tetris.wiki/0G_60_Hz_SRS_Movement_Finesse
  - https://www.tetris.wiki/0G_60Hz_SRS_T_Movement_Finesse
  - Per-piece pages are linked from the overview for O, T, L, J, S, Z and I.
- Relevant detail: the overview describes the 2-step scheme as piece placements in two steps or fewer, then separates each tetromino's movement patterns.
- Applicability: useful checklist for systematic piece/column/orientation coverage and for spotting when an exercise should teach a rotation-plus-shift combination rather than repeated taps.
- Limitations: 0G / 60 Hz SRS assumptions do not match UTetris's current DAS 40 ticks / ARR 8 ticks and gravity/lock-delay simulation automatically. Do not transcribe a route and assume its timing or reachability. The same CC BY-NC-SA 4.0 licensing caution applies.
- Decision: build UTetris-native fixtures from the canonical engine; compare the resulting routes with these tables only as external reference.

### 3. TetrisWiki — 20G SRS wall finesse

- URL: https://www.tetris.wiki/20G_SRS_Wall_Finesse
- Relevant detail: includes visual sequences for wall movement, tap-back and I/T placements; notes that the I-piece's final cases require stopping horizontal movement before rotation to avoid an unintended far-right placement.
- Applicability: supports a later lesson on wall positioning, stopping at the correct moment, and why held movement/release timing matters.
- Limitations: its 20G assumptions are not the same as UTetris Sprint 40's current gravity profile. It is a reference for concepts and candidate cases, not a directly portable input script.
- Decision: add wall/tap-back lessons only after open-field coverage and canonical timing fixtures exist.

### 4. Hard Drop Tetris Wiki — Finesse

- URL: https://harddrop.com/wiki/Finesse
- Relevant detail: describes two-step finesse and DAS tap-back. Its example shows charging to a wall, tapping back one cell and dropping; it also notes that some rotated placements one cell from the wall can instead use a wall kick and avoid tap-back.
- Applicability: clear beginner explanation of wall charging and tap-back, and an example of why route choice depends on piece orientation and wall-kick geometry.
- Limitations: community-maintained reference; examples must be checked against the exact SRS kick tables, spawn state and handling in UTetris. The article does not validate a learner progression or demonstrate that one route is always best.
- Decision: use the concepts for later explanatory lessons, with original diagrams generated from UTetris states.

### 5. How to Tetris — Improving Speed and Finesse

- URL: https://howtotetris.com/improving-speed-and-finesse/
- Relevant detail: sections cover two-step finesse, DAS optimisation, wall-kick use, avoiding repeated movement taps, using both rotations and high-gravity handling. It explains how a rotated piece may be moved to a wall and kicked back rather than using a separate tap-back.
- Applicability: broad coaching-oriented explanation; useful source for the lesson narrative and for identifying common inefficiencies such as triple taps and relying on only one rotation direction.
- Limitations: this is an authored guide rather than a formal mechanics specification. Its examples and claims are not proof for UTetris's DAS/ARR/tick order. Some advice is context-specific; high-gravity tricks should not be mixed into the current Sprint 40 basics.
- Decision: translate only the mechanics-independent teaching ideas into UTetris copy. Independently simulate all example routes before presenting them as valid.

### 6. TETR.IO FAQ (community-maintained, Tenchi)

- URL: https://tetrio.team2xh.net/faq?t=ranks
- Relevant detail: defines finesse in terms of using the least button inputs; recommends using both clockwise and counter-clockwise rotation, using DAS, and getting comfortable with low ARR. It links the Hard Drop finesse article and Tetresse trainer. The FAQ also documents differences in how TETR.IO and Jstris handle DAS initiation.
- Applicability: supports teaching both rotations and treating DAS/ARR as part of the player's handling profile. The explicit cross-game handling differences reinforce why the same route cannot be blindly ported.
- Limitations: unofficial community FAQ, not official TETR.IO documentation and not a universal prescription. A low/zero ARR may not be comfortable or suitable for every player or device; UTetris's current input profile is fixed in code and should not be changed just to imitate a recommendation.
- Decision: teach current UTetris handling accurately; make handling profiles/version explicit before any configurable finesse reference or score.

### 7. Orz — How to OPTIMIZE your finesse in modern Tetris (video)

- URL: https://www.youtube.com/watch?v=x2UwsIW99GM
- Relevant detail: description timestamps identify sections on what finesse is, why/why not to learn it, how to learn it, and tools/settings. It links separate practice modes for DAS-tapback, DAS-rotate, S/Z and I-piece finesse.
- Applicability: valuable practical teaching reference for grouping drills by movement concept instead of presenting a huge unstructured list. The separate modes suggest focused repetition by skill family.
- Limitations: video description only was accessible during this research; the video itself was not independently transcribed or frame-reviewed. Do not treat the linked exercises as proof of optimality or copy media.
- Decision: use the drill taxonomy as a candidate curriculum structure; verify all actual inputs in UTetris.

### 8. d-002/finesse — open-source finesse trainer

- URL: https://github.com/d-002/finesse
- Live trainer linked by its README: https://d-002.github.io/finesse/
- Relevant detail: README describes one-piece-at-a-time target placement, configurable piece/position/rotation sets, editable keybinds, DAS and ARR, finesse-error / placed-piece / PPS feedback, tips, and a mobile layout with controls docked at the bottom.
- Applicability: strong product benchmark for drill configuration, target preview, progress feedback, user-configurable training scope and mobile control placement. It provides a useful contrast to UTetris's guided lesson flow.
- Limitations: repository's `package.json` declares ISC, but the inspected repository tree did not expose a LICENSE file; licence status should be confirmed before any reuse. Its own collision/rotation model is not UTetris's canonical engine, and no test suite was found in the inspected tree. README claims do not establish training effectiveness.
- Decision: no code or dependency reuse. Borrow only general UX concepts and implement independently with sim-core.

### 9. FOUR — Situational Finesse

- URL: https://four.lol/mid-game/situational-finesse/
- Relevant detail: explains that a piece's final orientation can matter for a planned spin, so the movement route used to reach a column may need to preserve a different orientation. Lists alternate S and I routes.
- Applicability: advanced future material after basic movement. It demonstrates that target identity must include orientation and not only horizontal position.
- Limitations: the page explicitly says this material is miscellaneous, not recommended for beginners, and currently theoretical. It is not an engine-validated UTetris route list.
- Decision: defer until the standard movement curriculum is solid; any later lesson must specify exact target cells and orientation and be executed in sim-core.

### 10. Galactoid — Proper Finesse Guide

- URL: https://galactoidtetris.wordpress.com/2020/11/01/proper-finesse-guide/
- Relevant detail: discusses how a large list of individual moves can be intimidating and proposes grouping them into broader themes; it also highlights differences between 60 Hz and slower DAS/ARR games.
- Applicability: useful warning against dumping ~150 memorised routes on a beginner; supports teaching reusable movement patterns before full placement coverage.
- Limitations: personal guide and opinion, not controlled evidence. Performance/fatigue claims in the article should not be repeated as measured facts.
- Decision: group lessons by pattern families and reveal complexity progressively.

### 11. Tetris skill acquisition research — expertise and training structure

- R. A. Denga and W. Gray, *The Jig-saw of Part-task Training in Dynamic Task Environments* (Rensselaer Polytechnic Institute): https://escholarship.org/uc/item/6dm5f99f
- Relevant detail: study compares part-task training with feedback, part-task without feedback and whole-task Tetris training. The abstract reports that gains depended on baseline performance and that highly interdependent task components may benefit from whole-task training.
- Applicability: supports a cautious hybrid: isolate the movement subskill for initial learning, then mix it into realistic play so transfer is checked.
- Limitations: this is a Tetris training study, but not specifically a finesse curriculum; the abstract alone is not enough to prescribe an exact lesson schedule or feedback cadence. It reports that feedback may not always help, so UTetris should evaluate whether its feedback actually improves later unaided performance.
- Decision: do not keep players in isolated drills indefinitely. Add mixed, no-hint transfer practice after the component patterns are learned.

- D. S. Hambrick et al. (2021), *Constructing Expertise: Surmounting Performance Plateaus by Tasks, by Tools, and by Techniques*: https://pubmed.ncbi.nlm.nih.gov/34710275/
- Relevant detail: analysis of 492 Tetris players describes expertise development as acquiring techniques for board preparation/maintenance, optimal placement discovery, rotation and lateral movement, not merely raw key speed.
- Applicability: reinforces that movement finesse belongs in a larger skill system, and that technique acquisition matters alongside speed.
- Limitations: observational analysis of player expertise, not an intervention trial showing that this proposed UTetris course causes improvement.
- Decision: measure placement accuracy and transfer, not only PPS or elapsed time.

## Synthesis: what an effective UTetris curriculum should do

### Teaching sequence

1. **Orientation and controls:** confirm the user's active controls and explain clockwise versus counter-clockwise rotation. Teach one input at a time with no speed pressure.
2. **Open-field movement vocabulary:** introduce a small number of clean placements with obvious target cells. The existing two T lessons can serve as a UI prototype, but expand beyond T before calling the foundation complete.
3. **Seven-piece coverage:** teach I, O, T, S, Z, J and L across the meaningful columns and orientations. Avoid a giant memorisation wall; group by shared patterns and introduce exceptions after the core route.
4. **Both rotations and combined movement:** include CW and CCW options, movement-plus-rotation, and cases where choosing the opposite rotation reduces unnecessary actions.
5. **Wall techniques:** teach DAS charge to wall, tap-back, DAS-plus-rotate wall kick, and when not to tap back. Use explicit start states and timing so the learner sees why a route works.
6. **Timing and handling:** add DAS/ARR boundary drills, release timing and stop-before-rotation cases. These are mechanics-specific and must use the actual UTetris input profile.
7. **Kick and obstruction cases:** introduce wall, floor and stack kicks with exact visual explanations of which kick candidate succeeded. Teach situational orientation only after basic movement is stable.
8. **Mixed transfer practice:** randomise previously learned cases, remove route hints, and include placements in a short Sprint-like sequence. Review errors after the run.

### Lesson interaction pattern

- Start with one clear target and a short, plain-English explanation.
- Show the reference route visually as a step-by-step ghost/arrow sequence; do not rely on labels alone.
- Let the learner attempt the route without a timer.
- On lock, compare the exact target cells and the learner's action sequence with the reference. Explain the first meaningful difference, not just “wrong”.
- Offer retry and a one-step hint. Do not reveal the full answer immediately after every miss.
- After a correct guided attempt, offer a similar target with the hint hidden to test recall.
- Later mix the skill with other known pieces and placements to test transfer.
- Keep speed optional and later. Avoid punishing slow but correct learning.

### Progress and evidence

- Record per-scenario attempts, exact-target passes, hint use and whether the pass was guided or unaided. Keep history local and versioned.
- A single pass is not mastery. Require repeated success on varied placements and a later no-hint check before marking a pattern family as learned.
- Do not infer a universal finesse grade from action counts. Before a score, the existing `FINESSE_EVIDENCE_MODEL.md` requirements remain mandatory: exact starting state, input-profile version, explicit cost function, bounded complete search, canonical replay parity and honest incomplete/unavailable states.
- Distinguish a correct placement from an efficient placement. A route can match the target without being the shortest route; a short route can be unsuitable if its timing is not reproducible.
- Collect opt-in learner feedback or conduct a small human review of clarity and error explanations before scaling the course. No current source demonstrates that UTetris's particular lesson design has been proven effective.

## Current implementation assessment

At the research checkpoint, PR #26 contains two deterministic T-piece open-field lessons:
- Lesson 01: clockwise rotation, one rightward move, hard drop.
- Lesson 02: counter-clockwise rotation, one leftward move, hard drop.

Targets are generated by running the reference event stream through canonical sim-core, and success requires the exact four locked cells. This is a sound correctness foundation and avoids claiming optimality. However, these two examples cover only two simple T-piece placements. They do not yet teach DAS charge, tap-back, wall kicks, I-piece handling, O-piece no-rotation movement, S/Z/J/L patterns, all columns, alternate target orientations or stack-obstructed cases.

**Research conclusion:** keep the current exact-target lesson architecture, but broaden the scenario corpus systematically. The next content milestone should be a small, canonical-simulation-backed seven-piece open-field set with left/centre/right placements and both rotation directions where relevant. Only after those fixtures are reviewed should wall finesse and tap-back be introduced.

## Licensing and reuse record

- No external code, diagrams, images, sound or dependencies were copied or added in this research increment.
- TetrisWiki states CC BY-NC-SA 4.0; any future derivative use requires licence review, attribution and share-alike/non-commercial compliance.
- d-002/finesse README references ISC in package metadata, but a top-level LICENSE file was not visible in the inspected tree. No reuse is authorised on that basis alone.
- All future training boards, arrows, diagrams and input sequences should be generated from UTetris source fixtures and canonical simulation unless a source licence is explicitly reviewed and recorded.

## Follow-up experiments

1. Generate a candidate matrix of all seven pieces across columns and legal orientations with a canonical sim-core route search; retain only routes that replay to exact four-cell locks.
2. Compare candidate route families with the TetrisWiki 0G 60 Hz SRS tables, but report mismatches rather than changing UTetris mechanics to force agreement.
3. Build a separate DAS/tap-back fixture set using UTetris's actual 40-tick DAS and 8-tick ARR. Include left/right symmetry, release timing and rotation-after-wall cases.
4. Test guided versus hint-hidden repeat attempts and later mixed transfer. Treat the outcome as product evidence, not a scientific claim from a tiny sample.
5. Validate the current PR #26 exact head before expanding beyond this initial content increment.

## Research quality notes

- Sources were reviewed on 2026-12-29.
- Sources include community wikis, practical guides, a community trainer, an open-source trainer README, a video description and academic Tetris skill-acquisition research.
- No controlled study specifically validating the proposed finesse lesson order was found in this research pass.
- No external trainer was run or benchmarked in this pass.
- The YouTube video itself could not be opened by the research browser; only its public title, description and timestamps were used.


## Important terminology correction

The existing Lesson 01 and Lesson 02 routes each use one rotation input, one horizontal movement input and hard drop. They are guided target-placement demonstrations, not demonstrations that the target is reached with a proven two-step-finesse route. In the common TetrisWiki definition, the two-step movement count excludes hard drop, and the reference scheme is intended to minimise the movement/rotation inputs under its stated ruleset. UTetris has not searched the alternatives or established that either current route is minimal. Keep the product label **Finesse Foundations** as a workstream name if desired, but lesson copy and documentation must not call these two routes “perfect finesse”, “two-step optimal” or “minimum-input” examples.


---

# Research expansion 2 — trainer design, handling fidelity and learning transfer

**Research date:** 2026-12-29  
**Purpose:** Extend the first source review with concrete practice-system examples, a closer look at handling semantics and evidence about feedback/transfer. The findings below are additional to the source register above.

## Additional source register

### 12. Tetris-io — PRACTICE.md (60-pack drill system)

- URL: https://github.com/bojackduy/tetris-io/blob/main/docs/PRACTICE.md
- Relevant detail: describes 60 practice packs across Openers, Methods, Mid-Game, Stacking, Perfect Clears, SRS and Misc. Drills use a board, fixed queue and a technique-specific goal. A finesse drill fails if extra keys are pressed. It supports a searchable browser, retrying the same drill after a miss, step-by-step hints after two misses or on request, first-try streaks, and mixed practice. Its documented generators create procedural SRS/kick/finesse drills, mirror named setups, add optional rubble and vary hold order. It says its tests verify packs through its SRS engine.
- Applicability: this is the most useful new product benchmark found in this pass. It suggests that UTetris should eventually have a searchable drill library, explicit goals, repeat-after-miss, progressive hints and varied/mirrored cases. More importantly, it demonstrates a way to avoid teaching a single memorised board: generate varied cases and validate them through the same rules engine used by play.
- Limitations: this is a third-party repository's own documentation, not independent verification that every pack is bug-free or that its learning design has measured efficacy. Its SRS engine and input-cost rules are not UTetris's. Do not copy implementation or assets without a separate licence review.
- Decision: adopt the design ideas, not the implementation. Keep UTetris canonical sim-core as the rules authority; use deterministic seeds and golden tests for generated scenarios.

### 13. WinterNebs — TETRIS-FAQ, General Questions

- URL: https://winternebs.github.io/TETRIS-FAQ/general/
- Relevant detail: advises players to learn both CW and CCW rotations, says a stable personal movement sequence can be useful even if a player does not execute perfect finesse on every piece, and cautions against memorising large setup lists instead of developing intuitive understanding. It also notes that controls are personal rather than prescribing one universal layout.
- Applicability: supports separating *reliable personal technique* from *strict minimum-input finesse*. UTetris should teach efficient reference routes but not imply that a player who misses a theoretical optimum is playing incorrectly. Allow keyboard and touch controls to use the same abstract actions.
- Limitations: community FAQ and author guidance, not an experimental study or universal consensus. Its recommended DAS/ARR values are not a prescription for UTetris.
- Decision: explain why a route is efficient, but distinguish a movement fault from an ordinary alternative route that still places the piece correctly.

### 14. TETR.IO — official mechanics FAQ

- URL: https://tetrio.github.io/faq/mechanics.html
- Relevant detail: documents DAS, ARR and DAS Cut Delay (DCD). It explains that zero ARR causes pieces to move to the wall immediately once DAS has charged; DCD pauses active DAS after rotation or spawn and can be used to preserve charge while reducing misdrops. It explicitly says ideal DAS varies by player.
- Applicability: reinforces that a finesse route depends on more than the number of left/right taps. Handling semantics, including DAS charge and its interaction with rotation/spawn, can change the result. A future configurable UTetris handling profile would need its own versioned route catalogue and test coverage.
- Limitations: this is TETR.IO-specific. UTetris does not implement TETR.IO's zero-ARR teleport or DCD semantics. Do not copy its recommendations as universal rules.
- Decision: do not add DCD or configurable zero-ARR as part of the current lesson scope. First teach the existing deterministic profile correctly.

### 15. TETR.IO FAQ — handling differences between TETR.IO and Jstris

- URL: https://tetrio.team2xh.net/faq?t=ranks
- Relevant detail: describes a difference in DAS/ARR start timing between TETR.IO and Jstris and provides a conversion relationship for those particular handling definitions.
- Applicability: direct evidence that identical displayed DAS/ARR numbers do not guarantee identical movement. UTetris must not present an imported TETR.IO/Jstris route as valid without replaying it in sim-core.
- Limitations: unofficial community-maintained FAQ; the conversion is only for the games and definitions discussed. It does not establish a universal conversion formula.
- Decision: include the handling profile and ruleset version in any future finesse-reference metadata.

### 16. FOUR — SRS kick overview

- URL: https://four.lol/srs/kicks-overview/
- Relevant detail: visually explains that SRS tests a basic rotation and then ordered alternative offsets, accepting the first collision-free candidate. It illustrates that the same rotation input can result in a shifted final piece state.
- Applicability: useful source for an advanced lesson that shows *which kick candidate succeeded*, rather than merely showing a piece rotate. It gives a clear basis for teaching why a rotation can move a piece sideways/upwards near an obstruction.
- Limitations: instructional reference, not UTetris source code. The actual candidate order and outcomes must be read from UTetris's canonical rotation implementation.
- Decision: later kick lessons should display start pose, failed candidates, accepted offset and resulting pose, generated from sim-core events.

### 17. Tetris-FAQ — practice efficiency and avoiding setup memorisation

- URL: https://winternebs.github.io/TETRIS-FAQ/general/
- Relevant detail: says repeatedly restarting Sprint can reduce useful practice time per hour, recommends reviewing play and experimenting, and cautions that setup memorisation can limit intuitive development.
- Applicability: suggests that UTetris should avoid a drill UX that forces endless restarts for small errors. Preserve the scenario, allow immediate retry, and eventually mix a short deliberate drill block with full Sprint play.
- Limitations: community advice rather than a controlled comparison of finesse lesson formats.
- Decision: retain the current quick retry; later add short mixed sets and direct links into Sprint practice.

### 18. Tetresse — open-source Tetris practice tool

- URL: https://github.com/fkatleader2/tetresse
- Relevant detail: the repository describes a modular game core and module lifecycle (setup, create, start, pause, resume, reset, destroy), with controls and graphics separated into modules. It exposes a linked licence document.
- Applicability: useful architectural precedent for keeping drills modular and independently lifecycle-managed rather than entangling training state with the main Sprint loop.
- Limitations: repository overview describes a general practice-tool framework; it does not itself establish the current capabilities or learning effectiveness of a finesse-specific drill. The licence must be read before any reuse.
- Decision: no code reuse. UTetris already has an isolated finesse module and should preserve that separation.

### 19. Sleetdrop — deterministic DAS/ARR input specification

- URL: https://github.com/sleetdrop/jtetris/blob/main/doc/specs/m3.1-das-arr-input.md
- Relevant detail: proposes an explicit repeater state machine with key-down/key-up tracking, deterministic tie-breaking when both horizontal directions are held, and tests for immediate shift, DAS threshold, ARR repeat and reset on pause/restart/focus loss.
- Applicability: useful test checklist for handling behaviour, especially focus-loss and simultaneous-key edge cases. It reinforces that repeat is a state machine, not OS keyboard repeat.
- Limitations: separate project and implementation; its Swing timer and policy are not suitable to copy into UTetris. Its document is an engineering spec, not an independent benchmark.
- Decision: use as a test-case checklist only; UTetris's deterministic 240 Hz simulation remains authoritative.

### 20. Clark et al. — Applying aspects of deliberate practice to manual control in Space Fortress (2022)

- URLs: https://pubmed.ncbi.nlm.nih.gov/35763961/ and https://doi.org/10.1016/j.actpsy.2022.103656
- Relevant detail: a 90-minute structured intervention combining video demonstrations and continuous auditory feedback was associated with better manual-control performance among initially lower-performing participants after four hours of gameplay than undirected training; improvements remained after feedback was removed.
- Applicability: supports testing concise demonstrations and feedback aimed at specific observable behaviours, then checking whether improvement persists when hints are removed.
- Limitations: Space Fortress, not Tetris; not a finesse study. It does not prove that continuous feedback is optimal for UTetris or that all players benefit equally.
- Decision: make feedback specific and optional; measure whether the player can perform the movement later without it.

### 21. Mayer et al. — Game over for Tetris as a platform for cognitive skill training (2018)

- URL: https://doi.org/10.1016/j.cedpsych.2018.04.003
- Relevant detail: the paper reports that an enhanced Tetris intervention with evidence-based lessons and worksheets did not improve the targeted broader cognitive outcomes over Tetris-only or inactive control conditions.
- Applicability: a caution against claiming that improving Tetris finesse automatically transfers to general cognition or unrelated skills. UTetris should evaluate transfer to Tetris outcomes: placement efficiency, Sprint consistency and replay evidence.
- Limitations: the study concerns broader cognitive transfer, not whether targeted Tetris lessons improve in-game finesse. It should not be interpreted as evidence that finesse training is ineffective for Tetris.
- Decision: make only game-specific improvement claims, and test those claims directly.

## UTetris handling audit — grounded in current source

Inspection of the current branch's `packages/sim-core/src/horizontal-repeat.ts`, `simulation.ts` and `apps/web/src/input.ts` confirms the following current contract:

- Simulation runs at 240 logical ticks per second.
- A fresh horizontal key-down moves one cell immediately.
- DAS is 40 ticks (40 / 240 = 0.1667 seconds, approximately 166.7 ms).
- ARR is 8 ticks (8 / 240 = 0.0333 seconds, approximately 33.3 ms).
- Releasing the active direction while the opposite direction remains held switches to that direction with a fresh DAS interval and no immediate movement.
- Touch tap helpers schedule horizontal release one tick after the tap; soft-drop release uses a separate 13-tick interval.

This is materially different from assuming TETR.IO's ARR=0 behaviour. It also means a route's event count, hold duration and resulting horizontal displacement are separate facts. The current reference lesson's one-tick horizontal press is a tap, not a DAS-to-wall manoeuvre. Future wall-finesse exercises must deliberately model the 40-tick charge, 8-tick repeats, release timing and key state.

## New curriculum and product decisions

### A. Split the learning objective into three levels

1. **Correct placement:** can the player lock the requested piece into the exact target cells?
2. **Consistent technique:** can they reproduce a reliable, taught route without accidental extra movement or failed rotations?
3. **Minimum-input finesse:** is the route minimal under a formally declared cost model and a complete search for the exact UTetris ruleset/input profile?

Do not collapse these into one pass/fail or score. A player can place correctly with a non-minimal route. A player can also use a consistent route that is not globally minimal. Only level 3 justifies a strict finesse-optimality label.

### B. Improve drill behaviour

- Use small focused sets first, then interleave familiar pieces and targets.
- Repeat the same scenario after a miss, but do not make a miss erase useful progress.
- Offer a hint on request; consider a progressive hint after repeated misses rather than immediately revealing the complete route.
- Show the first meaningful difference between the observed input and the reference route. If the placement is correct but non-minimal, explain that distinction instead of saying the placement failed.
- Track first-try success, assisted success, repeat success and later no-hint transfer separately. Avoid making PPS the primary score in an isolated trainer with no lookahead; the d-002 trainer itself warns that its PPS is not comparable to normal play because there is no next-piece planning.
- Generate mirrored and varied placements with deterministic seeds. Do not let a player pass a pattern family by memorising one fixed board.
- Once the learner knows a pattern, test it in a mixed Sprint-like context so isolated-drill success is not mistaken for gameplay transfer.

### C. Expand the scenario model

- Open-field: all seven pieces, all meaningful spawn-relative offsets and target orientations; include O as a movement-only case because rotating O does not change its occupied cells under UTetris's engine.
- Wall movement: left/right symmetry, wall reach, DAS hold, release, tap-back and wall-adjacent rotation.
- Obstructions: wall, floor and stack kicks; distinguish JLSTZ and I kick tables; O has no kick. Show the accepted kick offset from canonical sim-core.
- Timing: key-down at DAS boundary, ARR cadence, release on/around a repeat deadline, direction reversal while the other key remains held, and focus-loss reset.
- Transfer: mixed piece order and mirrored targets; later add realistic stack states and a short Sprint integration set.

### D. New validation requirements

- Every generated drill must be solvable by the canonical engine and must assert the exact final target cells.
- If a drill tests minimum inputs, it must additionally assert the reference route under the documented cost model; exact-target success alone is insufficient.
- Tests must include the 40-tick DAS and 8-tick ARR boundaries, not just one-tick tap routes.
- Include the both-directions-held fallback and release-at-deadline cases in the timing suite.
- Any future random drill generator must be deterministic by seed and test both original and mirrored scenarios.
- Evaluate lesson efficacy with a small, honest before/after in-game measure: unaided correct placements and input efficiency on unseen mixed cases. Do not infer general cognitive benefits.

## Research limitations and confidence

- The new practice-browser reference is a repository's self-described implementation; its claims about tests are not independently run here.
- The Space Fortress deliberate-practice result is adjacent evidence, not Tetris-specific.
- The 2018 Tetris cognitive-transfer paper limits broad claims but does not answer whether finesse training improves finesse.
- Community recommendations about low/zero ARR are player advice, not universal settings guidance. UTetris should not alter its input profile to imitate another game.
- No external trainer was run in this research pass, no player study was conducted, and no external code or assets were copied.

## Sources newly added to this register

- Tetris-io practice system: https://github.com/bojackduy/tetris-io/blob/main/docs/PRACTICE.md
- WinterNebs TETRIS-FAQ: https://winternebs.github.io/TETRIS-FAQ/general/
- TETR.IO mechanics: https://tetrio.github.io/faq/mechanics.html
- TETR.IO/Jstris handling FAQ: https://tetrio.team2xh.net/faq?t=ranks
- FOUR SRS kick overview: https://four.lol/srs/kicks-overview/
- Tetresse practice tool: https://github.com/fkatleader2/tetresse
- Deterministic DAS/ARR engineering spec: https://github.com/sleetdrop/jtetris/blob/main/doc/specs/m3.1-das-arr-input.md
- Clark et al. (2022): https://pubmed.ncbi.nlm.nih.gov/35763961/
- Mayer et al. (2018): https://doi.org/10.1016/j.cedpsych.2018.04.003
