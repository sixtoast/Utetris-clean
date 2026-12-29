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
