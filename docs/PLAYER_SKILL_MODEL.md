# UTetris Player Skill Model and Evidence Framework

**Status:** Product design and measurement contract; not a claim that the full assessment system is implemented.
**Purpose:** Make UTetris the platform where players play, understand their decisions, identify weaknesses, practise deliberately and demonstrate improvement over time.

## 1. Product intent

Skill development is a founding purpose of UTetris, not a later add-on or a newly discovered recommendation. Sprint times, scores and line clears are useful outcomes, but they are not a complete definition of Tetris ability. The platform must teach and assess a broad set of transferable skills, explain the evidence behind feedback, and turn diagnosed weaknesses into useful practice.

The coaching loop is:

1. Capture actual gameplay and relevant context.
2. Derive observable events and state transitions from deterministic simulation/replay.
3. Interpret those observations against an explicitly defined skill and measurement contract.
4. Identify recurring strengths, weaknesses and uncertainty across suitable attempts.
5. Recommend a drill or lesson that targets the diagnosed skill.
6. Reassess using comparable evidence and show whether the player improved.

The system must explain *why* it reached a conclusion. It must not infer a weakness from a single score, one unusual board, or a metric that is only loosely correlated with the skill.

## 2. Proposed skill taxonomy

These are coaching domains to develop progressively. They are not seven currently implemented grades, and a player may have different strengths within each domain.

### A. Stacking and board management
Build a stable, workable board and manage height, holes, surface shape and future dependencies.

Candidate evidence:
- holes created and cleared, with board context;
- aggregate and maximum height, height changes and danger exposure;
- surface roughness / column-height differences;
- wells, cavities and overhangs;
- placements that create or resolve dependencies;
- board quality after a placement, interpreted in context rather than as a universal scalar.

A hole or uneven surface is not automatically a mistake. A deliberate setup may temporarily worsen a static metric to create a better later outcome.

### B. Piece, preview and queue planning
Use visible upcoming pieces to make placements that leave viable options over a short horizon.

Candidate evidence:
- whether a placement accommodates the visible preview;
- avoidable forced dependencies or blocked placements;
- quality and survivability of the resulting board across a bounded preview horizon;
- whether the player preserves multiple workable continuations.

Do not label a placement queue-aware or queue-blind from its immediate geometry alone. A future evaluator needs a declared horizon, objective and uncertainty treatment.

### C. Finesse and input/control efficiency
Execute a confirmed target placement with an efficient, comfortable input path under the exact UTetris ruleset and input profile.

Candidate evidence:
- observed per-piece event sequence from spawn or successful HOLD replacement through confirmed lock;
- successful movements and rotations, failed actions, DAS/ARR timing and final locked cells;
- comparison against a deterministic reference path using an explicitly versioned cost model.

Raw key counts, key-down counts or horizontal event counts are not a finesse grade. A reference must model starting board/state, piece, rotation/kick rules, hold, gravity, lock timing, DAS/ARR and the exact cost being optimised. If search is bounded or incomplete, report unavailable/incomplete rather than optimal.

See [Finesse Evidence Model](FINESSE_EVIDENCE_MODEL.md). Finesse scoring remains gated by mechanics parity, independent fixtures, observed/reference parity and a search-completeness contract.

### D. Downstacking and recovery
Navigate obstructive rows or garbage patterns, create access to holes and recover from difficult starting states.

Candidate evidence:
- progress towards clearing designated garbage/obstructive rows;
- number and quality of placements needed to expose and clear targets;
- newly created holes, residual cavities and recovery cost;
- survival and board stability during the exercise.

A standard clean-start Sprint does not provide enough representative situations to assess downstacking fairly. This domain needs dedicated, versioned garbage/downstack scenarios before it can be graded.

Current ungraded support: replay-derived downstack attempts can be summarised across different positions only when Cheese target length, witness window, ruleset, randomiser and garbage-generator version match. Reports show pass/fail counts, distinct seeds and positions; abandoned and unverified attempts are visible but excluded from completed-attempt pass rates. This is descriptive practice evidence, not a calibrated skill grade or proof of mastery.

### E. Advanced technique and pattern execution
Recognise, construct and execute advanced patterns and line-clear techniques.

Candidate areas:
- T-spin recognition and execution;
- T-spin doubles/triples where supported by the declared ruleset;
- combos and back-to-back sequences;
- perfect clears / All Clears;
- opener and setup recognition, including continuation quality.

Record opportunities and outcomes only when the ruleset defines them. Do not penalise a player for not using a technique when the board or objective did not offer a reasonable opportunity. Technique-specific drills need validated starting scenarios and explicit success conditions.

### F. Speed and execution
Play at a useful pace while retaining control and placement quality.

Candidate evidence:
- pieces per second and per-piece placement duration;
- time distribution, not just a single average;
- time spent on movement/rotation versus waiting/lock;
- speed-quality trade-offs, including mistakes and board deterioration at higher pace.

Speed is contextual. A fast run is not automatically a better run if it creates avoidable errors or relies on a different ruleset/input profile.

### G. Consistency and decision-making under pressure
Repeat sound decisions across different boards, queues, speeds and attempt conditions.

Candidate evidence:
- variance across comparable attempts;
- frequency and recurrence of specific error patterns;
- changes in placement quality as stack height or time pressure increases;
- recovery after a mistake and ability to return to a stable board.

Distinguish inconsistent execution from a harder scenario, different seed, unfamiliar controls or insufficient sample size.

## 3. Measurement contract

Every user-facing skill finding must define:

- **Skill:** the narrow capability being assessed.
- **Observable evidence:** the replay/state facts used, with event and tick boundaries where applicable.
- **Metric:** formula, units, direction and version; avoid ambiguous labels such as "placement quality" without a definition.
- **Context:** ruleset, simulation version, seed/scenario, input profile, preview availability and relevant board conditions.
- **Opportunity:** whether the player actually had a fair chance to demonstrate the skill.
- **Sample size:** number of suitable placements, scenarios and attempts.
- **Confidence:** evidence completeness, ambiguity, sample sufficiency and known blind spots.
- **Limitations:** what the metric does not establish.
- **Practice link:** a drill that trains the same capability and can produce comparable reassessment evidence.

Separate raw observations from interpretations. A confirmed lock or line clear is an observation; calling it a good decision requires a declared objective and evaluation model.

## 4. Evidence and confidence rules

- Prefer deterministic replay-derived state transitions over UI event counts or self-reported performance.
- Use multiple representative opportunities before describing a recurring weakness.
- Compare only compatible ruleset, simulation, input-profile and scenario versions, or explicitly explain the differences.
- Treat ambiguous replay segments, incomplete search and missing scenario opportunities as unavailable evidence, not player failure.
- Show sample size and confidence alongside assessments. "Not assessed yet" is preferable to an invented score.
- Allow a player to inspect the relevant replay segment and understand the reason for feedback.
- Keep the underlying observations available when the interpretation is uncertain.
- Never use a weak coaching heuristic as an integrity or cheating verdict.

## 5. Player profile and progression

The future Player Skill Profile should show separate skill domains rather than hiding them inside one overall rating. It should include:
- demonstrated strengths;
- recurring improvement opportunities;
- assessment confidence and sample size;
- last assessed date and compatible ruleset/scenario versions;
- recommended lessons and drills;
- historical progress on comparable assessments.

Do not publish a universal "Tetris skill score" until its construct validity, calibration and interpretation are defensible. Early versions should prefer transparent labels and evidence over false numerical precision. A skill may remain unassessed when the player has not encountered a suitable scenario.

## 6. Adaptive learning loop

A recommendation should connect a diagnosed evidence gap to a specific practice activity:

1. Select the highest-value weakness supported by sufficient evidence.
2. Explain the observed behaviour and show the replay context.
3. Offer a targeted drill with a clear objective, rules and success condition.
4. Record the player's real actions and verify the outcome through the canonical simulation/replay path.
5. Offer retry and explanation, not merely pass/fail.
6. Reassess with comparable scenarios and report change without promising improvement from one attempt.

Focused practice is the immediate bridge between existing replay-backed drill feedback and this longer-term system. Initial drills should use skills UTetris can verify today; broader assessments must wait for the mechanics, scenario and reference evidence they require.



### Initial bounded practice prompt (v0.1)

The first coaching prompt is intentionally narrower than a player-skill diagnosis. For each current fixed practice exercise independently, UTetris considers only the three most recent completed attempts with the exact exercise ID, scenario ID and scenario version. Abandoned attempts, replay-unverified attempts and other scenario versions are excluded. If at least two of those three attempts failed the replay-verified exercise objective, the interface recommends repeating that same exercise and states the observed count.

This rule is a transparent product heuristic for choosing a useful next practice action; it is not a calibrated confidence estimate, a skill grade, evidence of a broad weakness, or a prediction of future performance. Fewer than three comparable completed attempts produce no repeat recommendation. Passing the exercise does not establish strategic HOLD quality, finesse, queue awareness or general rotation skill. The prompt must always state the narrow objective and sample that triggered it. Replay-verification errors are stored as unverified, displayed separately and never treated as player failures.

## 7. Current implementation boundary

**Implemented foundation**
- Deterministic, versioned Sprint simulation and replay execution.
- Replay-derived per-piece placement lifecycle evidence, including spawn/HOLD replacement boundaries and confirmed lock evidence where unambiguous.
- Live Sprint replay analysis and eight drill categories: HOLD swaps, rotation placements, line clears, multi-line clears, hard drops, horizontal repeats, hole-avoidance placements and soft drops. Hole avoidance reports successful versus eligible non-line-clearing placements; it is not a complete stacking grade.
- Automatic display of those replay-backed drills after completed live Sprint runs.

**Not yet implemented or validated**
- A cross-session player skill profile or adaptive learning path.
- A calibrated overall or per-domain skill rating.
- A validated finesse grade/reference solver.
- A robust queue-planning evaluator.
- Representative garbage/downstack assessment scenarios.
- Full T-spin and advanced-technique assessment.
- A validated speed-versus-quality model across comparable scenarios.
- Confidence-calibrated longitudinal assessment.

The current Sprint and its eight drill inspectors provide useful evidence, not a complete coaching diagnosis. Do not present the skill taxonomy as a feature checklist already delivered.

## 8. Delivery sequence and guardrails

1. Complete focused, replay-verified practice for directly observable existing skills.
2. Define the evidence contract and initial measurements for stacking, control efficiency and consistency.
3. Add suitable dedicated scenarios for queue planning, downstacking and advanced techniques.
4. Build the separate-domain Player Skill Profile with confidence, sample size and replay explanations.
5. Add adaptive learning paths and comparable reassessments.
6. Introduce bounded bot/reference analysis only when it can explain decisions under transparent objectives and resource limits.

Keep the deterministic UTetris simulation authoritative. Do not import external engines as the source of truth, fabricate outcomes, overstate search optimality, or expand tests and analytics without a clear player benefit. All practice and assessment must preserve the project's no-live-human-multiplayer scope and R0 cost constraint.
