# Finesse Training Workstream

**Status:** Independent workstream authorised by the owner on 2026-12-28. Design and implementation are not yet complete.
**Branch:** `feat/finesse-training`
**Base:** Downstack branch snapshot `5ccee7d887b1d697ddeee5f7f5349659b9c3d601`
**Scope:** Sprint 40 v0.1.0; web first, with keyboard and touch considered from the start.
**Budget:** R0. No paid services or new dependencies without approval.

## Owner decision and workstream isolation

The owner explicitly authorised finesse training to proceed concurrently with downstack coaching because downstack work is taking too long. This is a deliberate exception to the previous sequencing gate in `AGENTS.md`; it does not mark downstack complete or lower its acceptance standard.

Keep all finesse work on this branch and its eventual dedicated PR. Do not edit downstack solver, replay-review, Cheese fixtures, downstack documentation or shared simulation/input mechanics as part of this workstream. If a genuine shared-engine defect is discovered, document the evidence and coordinate a narrowly scoped change rather than silently modifying it here. Avoid touching shared task/state/session files while the downstack branch is actively updating them; this workstream document is the isolated record until integration.

## Product outcome

Teach the player to place a specified tetromino at a specified target with a deliberate, repeatable and efficient input sequence. The training should build muscle memory and explain useful techniques (both rotation directions, wall charging and tap-back, and combined movement/rotation inputs where valid).

The player must be able to:
- see the target placement and the active piece clearly;
- practise one piece/target at a time with keyboard and touch controls;
- receive immediate, understandable feedback after the placement is confirmed;
- see the actual input sequence and the reference sequence side by side;
- retry the same challenge and track verified practice history locally;
- progress from simple open-field placements to wall-adjacent and then stack-obstructed cases.

Do not turn this into a speed test first. Accuracy and correct movement patterns precede time pressure. Do not make a raw key count, key-down count or arbitrary heuristic a finesse grade.

## Research findings

### Finesse definition and common practice

- [TetrisWiki — Movement finesse](https://tetris.wiki/Movement_Finesse) describes finesse/two-step finesse as minimising movement inputs for a target placement under a specified rotation system. Its tables distinguish 0G and 20G SRS, which is a warning that the reference is mechanics-dependent.
- [TetrisWiki — 0G 60 Hz SRS / 2-step finesse](https://tetris.wiki/2_step_finesse) describes the common SRS two-step convention. It is a reference table, not proof that every game's timing, input profile or obstruction case matches UTetris.
- [Hard Drop — Finesse](https://harddrop.com/wiki/Finesse) describes wall charging and tap-back, and explains that a rotation can sometimes replace a tap-back. Use this as a technique teaching source; verify every example against UTetris's actual controls.
- [TETR.IO community FAQ](https://tetrio.team2xh.net/?t=faq) recommends efficient use of both rotation directions and DAS. This is community guidance for TETR.IO, not a universal control prescription.
- [How to Tetris — Finesse Training](https://howtotetris.com/10-finesse-training-bookd/) recommends practising repeatable routes and mirrored patterns. It is a coaching guide and personal experience, not a controlled study or normative mechanics specification.
- [d-002/finesse](https://github.com/d-002/finesse) is an existing browser-based modern-Tetris finesse trainer with configurable pieces, positions, rotations, controls and DAS/ARR, plus error and practice feedback. It is a useful product/interaction reference and possible source-code reuse candidate. **Do not copy or depend on it until its current licence, maintenance, implementation assumptions and compatibility are inspected.**

### UTetris-specific constraints already established

The existing `docs/FINESSE_EVIDENCE_MODEL.md` is authoritative for the current engine. It records:
- immediate movement on fresh horizontal key-down, then 40 ticks DAS and 8 ticks ARR;
- SRS kick handling, with O rotation as a position-preserving no-op;
- gravity, soft drop, lock delay and HOLD processed by the canonical tick function;
- replay events preserving ordered external key transitions, not derived repeats;
- replay placement segmentation and a growing set of independently authored geometry, replay, HOLD, DAS/ARR, kick and lock-delay fixtures.

The evidence model deliberately rejects aggregate key counts and unsupported claims of optimality. Preserve that rule.

## Measurement contract: staged, not invented

### Stage 1 — technique lesson, no finesse grade

Ship a guided practice experience only after its target placements and controls are verified. It may explain and demonstrate a reference input sequence, but must not publish a score or call the sequence globally optimal. Feedback can say whether the player reached the requested target and show the recorded actions.

### Stage 2 — versioned reference comparison

Before any efficiency score:
1. Identify a target by piece type and exact final four-cell set, not x-coordinate alone.
2. Capture the exact starting board, active/spawn piece state, HOLD state and timing state.
3. Pin ruleset, simulation, rotation and input-profile versions.
4. Define separate observable counts: horizontal key transitions, rotation transitions, HOLD transitions, drop actions, successful horizontal movements, successful rotations and simulated ticks. Do not collapse unlike quantities without a documented objective.
5. Search deterministically over legal input transitions using the canonical simulation. State bounds, deduplication keys and limits explicitly.
6. Return `complete`, `incomplete` or `unavailable`; never present a bounded-search result as proven optimal.
7. Replay both observed and reference sequences through the canonical engine and compare exact locked cells and resulting board.
8. Include wall/floor/stack kicks, HOLD replacement, failed inputs, DAS/ARR timing, gravity and lock-delay/reset interactions in conformance tests.

A commonly used two-step pattern may be taught as a named technique, but only in the specific conditions demonstrated by fixtures. Do not assume that all placements, wall tucks or stack-dependent placements fit the same pattern.

## Implementation plan

1. **Repository audit:** inspect the existing finesse evidence model, replay segmentation, piece/rotation/input APIs, current Foundations UI, local practice-history storage and all relevant tests on this branch's base. Identify the smallest safe integration seam.
2. **Licence and reference audit:** inspect `d-002/finesse` source and licence; compare its target generation, cost model, timing assumptions, input handling and mobile layout with UTetris. Reuse concepts, not code, unless the licence and compatibility review explicitly support reuse.
3. **Reference fixtures:** add independently reviewable target placements and expected input paths for all seven pieces in open space. Extend progressively to both rotations, wall-adjacent placements and obstruction/kick cases. Use the canonical engine to verify execution, while keeping expected paths independently authored.
4. **Minimal guided drill:** implement one focused, playable lesson in the existing training journey, using isolated finesse-specific modules/files and a dedicated DOM section. Teach one technique, show the intended inputs, accept real controls, and verify the exact target lock. No aggregate grade.
5. **Feedback and history:** show the player's actual sequence versus the lesson sequence; explain the first divergence plainly. Store only verified, versioned attempts locally. Abandoned/unverified attempts must not count as passes.
6. **Expand:** add mirrored targets, all seven pieces, wall-charge/tap-back, rotation-direction choice, then stack-obstructed placements. Add timed practice only after accurate execution is repeatable.
7. **Validation:** focused sim-core and web-input tests, browser build, Chromium E2E for keyboard/touch and narrow viewport. Physical iPhone Safari validation must be reported separately and must not be inferred from desktop Chromium.

## First implementation milestone

**Finesse Foundations — open-field placement lesson**
- One fixed, deterministic challenge at a time.
- Explicit target ghost/outline and a concise sequence demonstration.
- Keyboard and touch support using the existing input pipeline.
- A pass requires a confirmed lock matching the exact target cells.
- On completion, show observed actions and the target sequence, with a simple retry.
- Record verified pass/retry counts for this scenario version only.
- No time leaderboard, overall rating, arbitrary efficiency score or unverified optimality label.

Stop this milestone if exact target verification cannot be made reliable without modifying shared simulation code. In that case, report the missing seam and propose a coordinated engine change rather than making a conflicting edit.

## Acceptance and handover

- Downstack branch and PR #25 remain untouched by this workstream.
- The finesse branch contains only finesse-specific code, tests, fixtures and this workstream's documentation until integration.
- Each implementation commit has focused tests; final PR validation runs on the exact head.
- State clearly what is implemented, locally tested, CI-validated, merged and physically device-tested.
- Do not merge, deploy or alter the production release without the required approval.
