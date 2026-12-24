# CF-001–CF-056 evidence audit — 2026-12-20

**Ruleset:** `utetris.sprint40@0.1.0`  
**Audited base:** `6e287f2b0eb3686fd938dfaeb68e7c5a8f7a2676`  
**Purpose:** Map each requirement in `CONFORMANCE_TEST_PLAN.md` to the committed test evidence and identify what that evidence does—and does not—establish.

## Status definitions

- **Direct test evidence:** a committed automated test asserts the named behaviour. This does not imply cross-runtime or production acceptance.
- **Partial evidence:** a related helper or state is tested, but one or more parts of the stated requirement are not established.
- **Not implemented / not tested:** no corresponding implementation and automated test were found in this audit.
- **Fixture execution is not full conformance:** fixture-backed tests may cover selected cases or helper-level behaviour only.

## Requirement-by-requirement map

| ID | Evidence in current tree | Audit status | Limitation / follow-up |
|---|---|---|---|
| CF-001 | `board.test.ts`: board dimensions and hidden/visible row layout | Direct test evidence | Logical geometry only; no device rendering assertion. |
| CF-002 | `board.test.ts`: all seven spawn states and frozen rotation masks | Direct test evidence | Does not prove independent cross-runtime parity. |
| CF-003 | `randomiser.test.ts`: ten seeded complete-bag sequences | Direct test evidence | Fixed golden vectors, not exhaustive seed-space proof. |
| CF-004 | `randomiser.test.ts`: first eight PRNG outputs for three fixed seeds | Direct test evidence | Fixed vectors only. |
| CF-005 | `randomiser.test.ts`: first ten bags for three fixed seeds | Direct test evidence | Fixed vectors only. |
| CF-006 | `randomiser.test.ts`: bag vectors plus unique seven-piece bag expectations | Direct test evidence | Deterministic vectors, not exhaustive randomiser property proof. |
| CF-007 | `board.test.ts`: wall, locked-cell and movement collision cases | Direct test evidence | Helper-level movement; broader action-stream invariants supplement it. |
| CF-008 | `board.test.ts`: frozen four-state masks for all seven pieces | Direct test evidence | Mask conformance only. |
| CF-009 | `rotation.test.ts`: kick table, kick-order, boundary and stack fixtures | Direct test evidence | Fixture-defined cases; no independent second runtime. |
| CF-010 | `rotation.test.ts`: all-blocked kick scenarios expect no rotation | Direct test evidence | Fixture-defined cases. |
| CF-011 | `rotation.test.ts`: O rotation preserves state | Direct test evidence | Helper-level assertion. |
| CF-012 | `drop-timing.test.ts`: 240-tick gravity threshold and blocked retry | Direct test evidence | Timing helper-level; integration also exercised by run-loop tests. |
| CF-013 | `drop-timing.test.ts`: 12-tick soft-drop interval, release and gravity pause | Direct test evidence | Timing helper-level; piece-transition timing has separate integration coverage. |
| CF-014 | `board.test.ts` and `simulation.test.ts`: hard-drop landing, lock and spawn transition | Direct test evidence | Core simulation only; no visual/client latency acceptance. |
| CF-015 | `lock-delay.test.ts` and `simulation.test.ts`: first contact and 120 subsequent grounded ticks | Direct test evidence | Helper and canonical run-loop coverage. |
| CF-016 | `lock-delay.test.ts`: 15 resets accepted, 16th rejected | Direct test evidence | Helper-level fixture assertion. |
| CF-017 | `lock-delay.test.ts`: failed movement leaves reset budget/deadline unchanged | Direct test evidence | Helper-level assertion. |
| CF-018 | `lock-delay.test.ts`: ledge departure and re-grounding | Direct test evidence | Helper-level assertion; reset-budget preservation is checked in the helper scenario. |
| CF-019 | `hold-fixture.test.ts` and `simulation.test.ts`: empty hold consumes queue and stores piece | Direct test evidence | Fixture-driven canonical run-loop coverage. |
| CF-020 | `hold-fixture.test.ts` and `simulation.test.ts`: occupied hold replacement and spawn state | Direct test evidence | Fixture-driven canonical run-loop coverage. |
| CF-021 | `hold-fixture.test.ts` and `simulation.test.ts`: hold-used guard and availability after replacement | Direct test evidence | The five committed hold scenarios are exercised as a group. |
| CF-022 | `simulation.test.ts` and `hold-fixture.test.ts`: hold-spawn collision top-out | Direct test evidence | Canonical integration case. |
| CF-023 | `line-clear.test.ts`: zero-to-four simultaneous row-clear scenarios | Direct test evidence | Clear resolver fixture-level coverage. |
| CF-024 | `line-clear.test.ts`: row compaction and retained-cell ordering | Direct test evidence | Clear resolver fixture-level coverage. |
| CF-025 | `line-clear.test.ts`: hidden-row clear scenarios | Partial evidence | Hidden-row ordering is also integrated in `simulation.test.ts`; confirm the fixture includes all intended hidden-full-row permutations before treating this as exhaustive. |
| CF-026 | `board.test.ts` spawn-collision fixtures and `simulation.test.ts` | Direct test evidence | Includes all seven piece types and canonical failure path. |
| CF-027 | `simulation.test.ts`: hidden-row top-out after line-clear resolution | Direct test evidence | Both surviving-hidden-mino and clear-shifts-mino-to-visible cases are executed. |
| CF-028 | `line-clear.test.ts` and `simulation.test.ts`: overclear and completion precedence | Partial evidence | The fixture defines 39-to-43; a complete independently authored 40-line replay remains absent. |
| CF-029 | `line-clear.test.ts` and `simulation.test.ts`: 40-line completion and absorbing terminal state | Direct test evidence | No complete Sprint run golden replay yet. |
| CF-030 | `simulation.test.ts`: top-out terminal failure and absorbing terminal state | Direct test evidence | Terminal result semantics are tested; ranked-result policy is not implemented. |
| CF-031 | `simulation.test.ts`: elapsed ticks start at the initial active state and increment per processed tick | Partial evidence | There is no countdown UI/state in the simulation; an explicit countdown-to-GO adapter test is still needed. |
| CF-032 | `horizontal-repeat.test.ts`: immediate movement, 40-tick DAS and 8-tick ARR | Direct test evidence | Scheduler helper plus canonical run-loop coverage. |
| CF-033 | `horizontal-repeat.test.ts`: most-recent direction and fresh fallback DAS | Direct test evidence | Scheduler helper-level assertion. |
| CF-034 | `simulation.test.ts`: ordered event batches and same-tick integration fixtures | Direct test evidence | All six ADR-0005 cases are executed through the canonical tick function. |
| CF-035 | `simulation.test.ts`: hard-drop cutoff and next-piece input timing | Direct test evidence | Same-tick hard-drop fixture coverage is integrated. |
| CF-036 | `replay.test.ts` and seeded invariant suites | Partial evidence | Deterministic state parity is tested; the stated event-log equality is not established, and a complete-run golden replay is still missing. |
| CF-037 | No iPhone simulation runtime or cross-runtime fixture runner in the current tree | Not implemented / not tested | Must wait for a second supported runtime and byte-for-byte fixture parity harness. |
| CF-038 | `board.test.ts`, `simulation-invariants.test.ts` and `invariants.test.ts` | Direct test evidence | Seeded runs check active-piece collision/bounds; a full invariant proof for every possible locked-cell history is not claimed. |
| CF-039 | `board.test.ts`: defensive out-of-bounds spawn-origin diagnostics | Direct test evidence | Defensive diagnostic cases are separate from canonical spawn origins. |
| CF-040 | `lock-delay.test.ts`: initial contact, timer expiry and re-grounding | Direct test evidence | Helper-level fixture coverage. |
| CF-041 | `lock-delay.test.ts`: 15/16 reset cap and failed move | Direct test evidence | Helper-level fixture coverage. |
| CF-042 | `simulation.test.ts`: hidden-row clear/top-out ordering fixture | Direct test evidence | Two canonical integration scenarios are executed. |
| CF-043 | `line-clear.test.ts` and `simulation.test.ts`: zero-to-four clears and completion precedence | Direct test evidence | Fixture/helper and run-loop coverage; not a complete-run replay. |
| CF-044 | `simulation.test.ts`: hard-drop cutoff, later input suppression and key-up cleanup | Direct test evidence | ADR-0005 fixture case is executed. |
| CF-045 | `simulation.test.ts`: hold event order targets replacement piece | Direct test evidence | ADR-0005 fixture case is executed. |
| CF-046 | `simulation.test.ts`: due DAS repeat after hold | Direct test evidence | ADR-0005 fixture case is executed. |
| CF-047 | `simulation.test.ts`: horizontal held state survives ordinary lock/spawn | Direct test evidence | ADR-0005 fixture case is executed. |
| CF-048 | `simulation.test.ts`: soft-drop interval restarts across hold/spawn | Direct test evidence | ADR-0005 fixture case is executed. |
| CF-049 | `simulation.test.ts`: due repeat consumption after hard-drop cutoff | Direct test evidence | ADR-0005 fixture case is executed. |
| CF-050 | `queue.test.ts`: seeded initial seven-bag and PRNG snapshot | Direct test evidence | Queue helper-level evidence. |
| CF-051 | `queue.test.ts`: fourteen draws preserve two-bag order for three seeds | Direct test evidence | Queue helper-level fixed vectors. |
| CF-052 | `queue.test.ts`: five-piece preview after draws/refills | Direct test evidence | Queue helper-level evidence; canonical run also checks bag-boundary refill. |
| CF-053 | `queue.test.ts`: preview non-mutation and immutable draw | Direct test evidence | Queue helper-level evidence. |
| CF-054 | `queue.test.ts`: preview-threshold refill appends a complete bag | Direct test evidence | Queue helper-level evidence. |
| CF-055 | `queue.test.ts`: serialise/restore preserves future draw sequence | Direct test evidence | Queue helper-level evidence; not a persisted server replay. |
| CF-056 | `queue.test.ts`: invalid snapshots, piece types, short queues and PRNG states rejected | Direct test evidence | Queue helper-level validation; server trust boundaries remain unimplemented. |

## Audit conclusion

- **Direct test evidence:** 51 requirements.
- **Partial evidence:** 4 requirements (CF-025, CF-028, CF-031 and CF-036).
- **Not implemented / not tested:** 1 requirement (CF-037).
- These labels classify the presence and scope of committed tests, not formal conformance acceptance. A direct test may still be helper-level and may cover only the fixture scenarios currently checked in.
- The audit is a static mapping of the repository at the audited base. CircleCI's green result confirms the configured test/build commands pass; it does not independently validate the audit judgements.
- Remaining major acceptance gaps: complete 40-line independently authored golden replay; second-runtime parity; real browser/mobile/accessibility/performance validation; exhaustive or broader fuzzing; explicit countdown adapter test; ranked replay trust, integrity and storage policy.

## Recommended next actions

1. Keep UT-002 and UT-003 open. Do not mark the ruleset conformant based on this inventory.
2. Design the complete 40-line golden replay independently from the production simulation. Do not generate expected outputs by calling the implementation under test.
3. Add a second-runtime parity harness only after the native/iPhone simulation runtime exists; preserve the TypeScript engine as the reference until then.
4. Add browser interaction/accessibility tests and a reproducible dependency lockfile before any deployment.
