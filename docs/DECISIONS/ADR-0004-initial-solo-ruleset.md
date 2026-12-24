# ADR-0004: Initial 40-Line Sprint Ruleset

- **Status:** Accepted for prototype specification; not approved for ranked/public release
- **Date:** 2026-12-19
- **Decision owner:** Project owner delegated the recommendation and continuation to the assistant
- **Related:** ADR-0002 (single-player scope), ADR-0003 (asynchronous solo leaderboards), UT-002

## Context

UTetris needs a small, well-defined solo mode to validate a deterministic game core, input handling, replay capture and cross-platform conformance. TETR.IO documents a solo 40 Lines mode; Jstris documents Sprint variants and modern mechanics such as 7-bag, previews, hold and lock delay. These sources establish that 40-line time trials are a useful product pattern, but they do not provide a single complete, current public rules specification that UTetris can simply adopt.

The project also has an R0 budget, targets web and native iPhone, and excludes live multiplayer under ADR-0002.

## Decision

1. Select a **40-line Sprint-style solo time trial** as the first engine-spike mode.
2. Define it as a UTetris-owned ruleset with stable ID `utetris.sprint40`, version `0.1.0`. Do not claim official Guideline certification or compatibility with TETR.IO/Jstris.
3. Adopt a 10-cell-wide board, 20 visible rows plus a 20-row hidden buffer, seven-bag randomiser, five-piece preview, one-slot hold, SRS-style 90-degree rotation, 500 ms move-reset lock delay with a 15-reset cap, fixed gravity/soft-drop timings, and a 40-line completion objective as specified in `docs/RULESET_40L_SPRINT_V0_1.md`.
4. Use a 240 Hz integer-tick simulation for the prototype contract. DAS/ARR and soft-drop/gravity values are explicitly versioned. These are UTetris design choices, not universal standards; device performance and fairness must be measured before ranked launch.
5. Use elapsed simulation ticks as the sole ranked metric for this mode. No score, combo, back-to-back, T-spin or attack system is included.
6. Freeze gameplay-affecting settings for ranked eligibility. Display-only options and remapped logical key bindings do not change board identity.
7. Keep deterministic PRNG, event ordering, canonical replay and cross-runtime golden fixtures as mandatory acceptance work under UT-003/UT-004.
8. Preserve the ruleset and test plan as versioned documentation. Any gameplay-affecting change after published results requires a new ruleset version.
9. This ADR authorises specification and prototype testing only. It does not authorise public ranked launch, paid infrastructure or multiplayer.

## Alternatives considered

- **Adopt a named existing game's mode verbatim:** rejected because the available official mode descriptions do not fully specify mechanics, and exact game compatibility/IP questions have not been established.
- **Build a free-form practice mode first:** rejected because it does not provide a stable timing objective or useful conformance target.
- **Implement multiple modes at once:** rejected because it increases simulation and test scope before the core is validated.

## Consequences

- The first prototype has a narrow, testable objective and no opponent/garbage state.
- Ruleset mechanics become explicit and replayable.
- A full conformance suite is required before UT-002 is marked complete.
- The 240 Hz tick rate and selected handling values remain provisional pending real-device tests; if revised, create a new ruleset version.
- Future modes can reuse the deterministic core but must have their own versioned mode/ruleset definitions and tests.
