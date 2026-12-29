# Finesse Training Workstream

**Status:** Eight guided open-field lessons authored across all seven tetrominoes; exact-head validation pending for the expanded curriculum.
**Branch:** `feat/finesse-foundations`
**Base:** Clean `main` snapshot `f4c61827cc209a5f22b25f093628956d0686b0a2`.
**Scope:** Sprint 40 v0.1.0; web first, keyboard and touch.
**Budget:** R0. No paid services or new dependencies.

## Owner decision and isolation

The owner explicitly authorised finesse training to proceed concurrently with downstack coaching. This is a deliberate exception to the sequencing gate in `AGENTS.md`; it does not mark downstack complete or lower its acceptance standard.

This branch starts from `main`, not the Downstack PR branch. Keep all finesse work in finesse-specific source/test files and this document. The only shared integration point is a separate module script in `apps/web/index.html`; do not modify the main game loop, simulation, replay-review or Downstack files. If a shared-engine defect is discovered, document it and coordinate a narrowly scoped change rather than editing shared mechanics here.

## Product outcome

Teach the player to place a specified tetromino at a specified target with a deliberate, repeatable input sequence. Build muscle memory through correct movement, both rotation directions, wall charging and tap-back, and combined movement/rotation where valid.

The player should see the active piece and target, practise one placement at a time with keyboard and touch, receive immediate feedback after a confirmed lock, compare observed actions with a lesson reference, retry and track verified local practice history.

Do not turn this into a speed test first. Accuracy precedes time pressure. Do not make a raw key count, key-down count or arbitrary heuristic a finesse grade.

## Research and reuse decisions

- [TetrisWiki — Movement finesse](https://tetris.wiki/Movement_Finesse) and [2-step finesse](https://tetris.wiki/2_step_finesse) describe common SRS input routes. Their assumptions are mechanics-specific and are references, not proof of optimality for UTetris.
- [Hard Drop — Finesse](https://harddrop.com/wiki/Finesse) describes wall charging and tap-back as useful techniques. Every example must be checked against UTetris's actual DAS/ARR and SRS behaviour.
- [TETR.IO community FAQ](https://tetrio.team2xh.net/?t=faq) recommends using both rotation directions and DAS; this is community guidance, not a universal input contract.
- [How to Tetris — Finesse Training](https://howtotetris.com/10-finesse-training-bookd/) recommends repeatable and mirrored practice patterns; this is coaching material, not controlled evidence.
- [d-002/finesse](https://github.com/d-002/finesse) is a useful interaction reference: configurable piece/position/rotation drills, keybinds, DAS/ARR, mobile controls and progress feedback. Its README describes a mobile layout and per-piece settings. Its `package.json` declares ISC, but no repository LICENSE file was found in the inspected tree; the source has no declared test suite, and the implementation uses its own collision/rotation model rather than UTetris's SRS kick engine. **Do not copy or depend on its code.** Reuse only general product ideas, with UTetris mechanics and original implementation.

## UTetris mechanics contract

The canonical `packages/sim-core` engine is authoritative:
- SRS wall-kick rotation and exact piece-cell geometry;
- immediate horizontal movement on key-down, then 40 ticks DAS and 8 ticks ARR;
- gravity, soft drop, lock delay and HOLD processed by canonical ticks;
- replay events preserve ordered external key transitions, not derived repeats.

The existing `docs/FINESSE_EVIDENCE_MODEL.md` remains the design gate for any future efficiency comparison. Do not publish a finesse grade until reference and observed paths use the same explicit cost model and are replayed through the canonical engine.

## Measurement contract

### Stage 1 — guided lesson, no grade

A lesson may demonstrate a reference route and verify that the exact target cells were locked. It must not claim that the route is globally optimal or publish a numerical finesse score. Feedback should say whether the target was matched and show the observed actions beside the lesson actions.

### Stage 2 — versioned reference comparison

Before any efficiency score:
1. Identify a target by piece type and exact final four-cell set, not x-coordinate alone.
2. Capture exact starting board, active/spawn piece, HOLD and timing state.
3. Pin ruleset, simulation, rotation and input-profile versions.
4. Define separate observable counts for key transitions, successful movements/rotations, drops and simulated ticks.
5. Search deterministically over legal inputs using the canonical simulation; document bounds and return `complete`, `incomplete` or `unavailable`.
6. Replay both observed and reference sequences and compare exact locked cells and resulting board.
7. Cover wall/floor/stack kicks, HOLD, failed inputs, DAS/ARR, gravity and lock-delay interactions.

Never label a bounded result as proven optimal.

## First milestone — Finesse Foundations

- One fixed, deterministic open-field placement.
- Visible active piece and target landing cells.
- Keyboard input uses UTetris's existing key mapping and canonical simulation. The lesson temporarily moves the actual Sprint `.touch-controls` panel into its modal and routes captured touch events to the lesson simulation, preserving the same movement, soft-drop, rotation, HOLD and drop controls without duplicating their UI.
- A pass requires a confirmed lock matching the exact target four-cell set.
- On completion, show observed actions beside the lesson reference and allow retry.
- Record only completed, versioned attempts locally; abandoned attempts do not count.
- No time leaderboard, overall rating or arbitrary efficiency score.

The initial UI is isolated in `apps/web/src/finesse-training.ts`; reference challenge construction is isolated in `apps/web/src/finesse-scenarios.ts`. The separate module entry is loaded from `apps/web/index.html`. No Downstack files or shared simulation/input files are changed.

## Expansion sequence

1. [x] Author deterministic open-field reference lessons covering all seven pieces, including mirrored T routes and a no-rotation O lesson. Each target is generated through canonical sim-core.
2. [ ] Validate all seven piece references and complete lesson navigation in exact-head GitHub Actions CI; confirm no route fails to lock.
3. [ ] Add mirrored targets and further offsets for each piece, with mixed no-hint transfer practice.
4. [ ] Teach wall charging and tap-back using UTetris's 40-tick DAS / 8-tick ARR profile.
5. [ ] Add wall/floor kick and stack-obstructed placements with explicit mechanics fixtures.
6. [ ] Only after accurate execution is repeatable, consider timing practice and a versioned efficiency comparison.

## Validation and handover

- Focused scenario tests, browser build and keyboard/touch E2E.
- Inspect narrow viewports, keyboard focus, touch targets and reduced motion.
- Physical iPhone Safari validation is separate; Chromium mobile emulation is not device testing.
- State exactly what is implemented, locally tested, CI-validated, merged and physically device-tested.
- Do not merge or deploy without the required approval.

## Implementation checkpoint — 2026-12-29

The isolated first lesson is now authored:
- A dedicated Finesse Foundations launcher and modal lesson are mounted by the separate `finesse-training.ts` entry module.
- The deterministic T-piece reference target is generated by executing the documented clockwise-rotation, one-cell-right and hard-drop route through the canonical simulation. The resulting target is the exact locked four-cell set.
- Keyboard input uses UTetris's existing key mapping. The exact gameplay `.touch-controls` element is moved into the lesson while open and restored to its original position on close. Capture-phase routing sends its existing `data-control` / `data-action` events to the lesson simulation before the main-game handlers can receive them; soft-drop tap timing uses the shared `controlTapReleaseTick` helper.
- A modal capture boundary prevents finesse inputs from leaking into the main game. The lesson refuses to start while a main Sprint/practice session is actively running; pause or finish it first.
- A pass is awarded only after a confirmed lock whose exact four cells match the target. Completed misses count as attempts but not passes; closing an unfinished attempt records nothing.
- Versioned local history records completed attempts and exact-target passes. There is no speed score or finesse grade.
- Focused unit tests cover canonical reference execution, deterministic target generation and near-miss rejection. Playwright E2E covers keyboard, failed attempt/retry/pass accounting and a narrow touch-control journey.

**Validation status (2026-12-29):** Tests are authored but have not been executed locally or validated in CI. CircleCI usage is recorded as exhausted. The GitLab Beta mirror has no matching Finesse branch, and its latest validation pipeline failed before runner startup with `ci_quota_exceeded`; this is an infrastructure block, not a test result. A GitHub Actions run is not accepted as UTetris CI. The local clone attempt was blocked by DNS resolution in the execution environment. Vercel preview status is build availability only, not test evidence. Physical iPhone Safari testing remains outstanding.


## Shared gameplay controls follow-up — 2026-12-29

The Finesse lesson no longer creates a second set of touch buttons. It temporarily reparents the existing Sprint touch-control panel into the lesson and restores the same DOM element to its original location on close. Capture-phase event routing prevents the already-installed main-game handlers from consuming lesson input; lesson events use the canonical input mapping and shared soft-drop tap timing. The keyboard path remains on the shared mapping. The E2E touch journey now asserts that the existing panel moves into the dialog, completes the exact target placement, and returns to the Controls section after closing.

This is a source/test change only. Automated tests have been authored but have not yet run; do not claim runtime validation for this update. Downstack implementation remains untouched and incomplete.


## 2026-12-29 — Finesse lesson keyboard accessibility correction

Static event-flow review found that the lesson's window-capture key handler stopped Enter/Space before focused native lesson buttons could receive their activation. The handler now allows those two keys through for focused buttons; the main game's existing key handler already ignores Enter/Space on focused buttons, preventing accidental gameplay actions. Escape and gameplay keys remain isolated while the modal is open. The keyboard E2E journey now focuses Retry and activates it with Enter before continuing the successful placement route.

This is a targeted source/test correction. The regression is authored but has not been executed; no runtime validation is claimed.


## 2026-12-29 — keyboard E2E focus handoff

The keyboard regression now explicitly returns focus from the Retry button to the lesson board after verifying native Enter activation. This ensures the following X / ArrowRight / Space sequence is interpreted as gameplay input rather than a second native button activation. The E2E is authored only; it has not been executed.


## 2026-12-29 — Finesse mobile touch controls stay docked

Player feedback confirmed that, although the reused Sprint touch-control element worked inside Finesse, it scrolled away with the lesson content. Root cause: the main game's fixed-bottom mobile rule is scoped to `.main-content:has(#run-status.status-running) .controls-section .touch-controls`; moving the same element into the Finesse modal means it no longer matches that selector.

The Finesse modal now uses a full-viewport mobile layout with a separately scrolling lesson body and a fixed-bottom touch-control dock. It mirrors Sprint/Cheese spacing, button sizing, dark dock treatment and `env(safe-area-inset-bottom)` handling. The existing shared touch panel and input routing are unchanged. The mobile E2E journey now checks computed fixed positioning, viewport-bottom alignment before and after scrolling the lesson body, then completes the placement and checks that the panel is restored on close.

The regression and CSS correction are committed but remain unexecuted. No runtime or physical-device validation is claimed.


## 2026-12-29 — Finesse keyboard E2E initial focus correction

Static browser-behaviour review found that `dialog.showModal()` moves focus into the modal, normally to its first focusable element. In this lesson that is the Close button, so the keyboard E2E's first Space press could activate Close rather than send a hard-drop input to the simulation. The test now explicitly focuses the focusable lesson canvas before its first gameplay key. The later Retry/Enter native-button activation and return-to-board handoff remain covered.

This corrects the test's initial focus assumption; it is not a runtime test result. The updated Playwright test remains unexecuted pending an approved no-cost runner. No gameplay source change was needed.


## 2026-12-29 — Mirrored counter-clockwise lesson added

The Foundations sequence now contains a second deterministic open-field T-piece placement. Lesson 02 mirrors the first route: counter-clockwise rotation, one leftward movement and hard drop. Its target is generated by running that reference through the canonical simulation, just like Lesson 01; the exact four-cell lock remains the only pass condition. The UI reveals **Next lesson** only after a completed attempt, updates the lesson copy/reference route, and retains the same keyboard and shared touch-control paths. Local history remains aggregate and no finesse score or optimality claim is introduced.

A focused unit test checks the mirrored route's confirmed lock and orientation. The keyboard E2E now completes Lesson 01, advances to Lesson 02 and completes the mirrored placement. These new tests are authored but have not yet run. The prior exact PR merge-ref GitHub Actions run (run 52414457929, synthetic merge SHA 76ca114114c5760bcf078f7ff7180c1449af2d0b, PR head 691df76cadca313d392bb9b7aa7b947ecc84fdf5) passed `npm test`, the Vite production build and all 61 Playwright tests, including both Lesson 01 Finesse E2E cases. This is supplementary GitHub Actions evidence only; it does not satisfy the project's CircleCI requirement.


## Guide research and curriculum refinement — 2026-12-29

A broader research pass is recorded in [FINESSE_GUIDE_RESEARCH.md](./FINESSE_GUIDE_RESEARCH.md). It reviews TetrisWiki's 0G/60 Hz SRS movement tables and 20G wall-finesse examples, Hard Drop's finesse and DAS tap-back explanation, How to Tetris' DAS/wall-kick/both-rotates guidance, the TETR.IO community FAQ's handling caveats, Orz's finesse tutorial and focused drill categories, the d-002 configurable finesse trainer, FOUR's advanced situational-finesse page, Galactoid's pattern-grouping approach, and two Tetris skill-acquisition research papers.

**Curriculum decision:** retain exact-target verification and canonical sim-core execution, but do not call the current two T-piece examples a complete foundation. They demonstrate the lesson interaction and both rotation directions; they do not cover the seven pieces, broad target offsets, DAS wall charge, tap-back, wall kicks, timing boundaries or realistic stack obstructions. The next content milestone should systematically cover all seven pieces in open-field placements before introducing wall/tap-back techniques. Group patterns so beginners are not confronted with a huge memorisation table. Follow isolated drills with mixed, hint-hidden transfer practice; do not equate a single pass with mastery.

All external tables are references, not executable specifications. TetrisWiki's tables assume specific gravity/handling profiles, while UTetris currently uses its own canonical SRS, DAS and ARR behaviour. Every route must be regenerated or verified in sim-core. No external code, media or diagrams were copied. No finesse score or optimality claim is authorised by this research.


**Terminology clarification:** Lessons 01–02 currently demonstrate exact-target placements using one rotation, one horizontal movement and hard drop. They do not establish a minimum-input route or a two-step-finesse optimum. The commonly cited two-step movement count excludes hard drop and is tied to its ruleset assumptions. Until UTetris has a bounded, complete canonical reference search under a declared cost model, describe these as guided placement examples only.


## Research expansion 2 — trainer design and UTetris handling fidelity

The second research pass is recorded in [FINESSE_GUIDE_RESEARCH.md](./FINESSE_GUIDE_RESEARCH.md). New references include the tetris-io 60-pack practice system, Tetresse, WinterNebs' TETRIS-FAQ, TETR.IO's official mechanics FAQ, FOUR's SRS kick overview, a deterministic DAS/ARR engineering specification, and adjacent studies of deliberate practice and Tetris transfer.

**New product decisions:** separate (1) exact correct placement, (2) repeatable taught technique and (3) proven minimum-input finesse. Do not mark a correct but non-minimal placement as a failed placement. Use focused drills followed by mixed/mirrored seeded cases; repeat a missed scenario, provide optional/progressive hints and later test no-hint transfer. Do not claim general cognitive benefits from finesse practice.

**UTetris handling contract confirmed from source:** 240 Hz simulation; fresh horizontal key-down moves immediately; DAS 40 ticks (~166.7 ms); ARR 8 ticks (~33.3 ms); releasing the active direction while the opposite remains held starts a fresh DAS interval without an immediate move. This differs from TETR.IO's zero-ARR handling. Future wall-finesse routes must be modelled against this exact contract, not imported from external games.

**Scenario/validation decision:** include DAS/ARR boundary and direction-fallback tests, deterministic mirrored drill generation, and canonical exact-cell verification. A minimum-input claim additionally requires a declared cost model and complete bounded search. The current two T-piece examples remain guided exact-placement demonstrations, not minimum-input examples.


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


## FOUR reference integration — 2026-12-29

The broader FOUR audit is recorded in [FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md). Use its finesse and SRS findings as research references, but do not copy its routes or diagrams. FOUR assumes its own Guideline handling; all UTetris routes must be verified against sim-core and the 240 Hz / DAS 40 / ARR 8 input contract already documented here. The audit also maps later curriculum candidates across T-Spin recognition, stacking, donation, skimming, Tetris counting, openers, perfect clears and optional combo/challenge content. It does not change the current Finesse validation gate or authorise a claim of minimum-input optimality.


## 2026-12-29 — seven-piece open-field curriculum authored

- Expanded the guided set from two T-piece lessons to eight lessons covering all seven tetrominoes: two mirrored T routes, plus I, O, J, L, S and Z.
- Each target is generated by executing its versioned reference event sequence through canonical sim-core; the pass rule remains exact four-cell lock matching.
- O intentionally uses movement-only input because its occupied cells do not change across orientations. The other added lessons exercise clockwise or counter-clockwise rotation plus a one-cell horizontal adjustment.
- Added a unit test that executes every reference route through the canonical simulation, verifies a confirmed four-cell lock, checks deterministic target generation and asserts the set covers I/J/L/O/S/T/Z.
- Extended the keyboard E2E journey to navigate all eight lessons and check the O-piece no-rotation instruction.
- This is authored source and test coverage only. The expanded exact-head GitHub Actions run is pending. The previous CI migration head 816b7b6c4a1df830b93484abb02459d26d00ffdd passed run #452, but does not validate this curriculum expansion.
- No route is labelled minimal or globally optimal. No shared simulation, main game loop, Downstack or replay-review code was changed. No merge, deployment or physical iPhone Safari test is claimed.
