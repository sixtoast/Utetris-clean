# UTetris Product Requirements Document

**Status:** Draft v0.2, pending research and user validation  
**Product:** UTetris  
**Platforms:** Web + native iPhone  
**Primary pillars:** Learn and solo compete, equally  
**Experience:** Premium gaming product  
**Initial budget:** R0; paid services require explicit approval

## 1. Product vision

Build “Chess.com for Tetris”: a polished, multi-platform learning and solo-competition hub for modern competitive falling-block games, with modern Guideline-derived play as the initial focus.

UTetris should combine a comprehensive learning ecosystem (lessons, drills, analytics and community) with solo challenges, personal bests, asynchronous leaderboards and (later) optional bot practice. Learning and competition have equal importance. Quality, correctness and maintainability take precedence over rushing.

The core loop is:

**Learn a concept → practise it → apply it in solo play → review evidence → receive a useful next challenge → improve your standing.**

See [Product Vision and Stakeholder Brief](PRODUCT_VISION_AND_STAKEHOLDER_BRIEF.md) for the detailed owner-provided product brief and explicit validation notes.

## 2. Product principles

- Teach transferable understanding, not just memorised openers.
- Separate rulesets and versions. TETR.IO, Jstris, Guideline-derived implementations and NES-style games are not interchangeable.
- Reward consistency, decision quality and improvement as well as raw speed.
- Make explanations inspectable and evidence-backed.
- Distinguish move legality, input efficiency, strategic value and engine optimality.
- Make core learning and play possible without paid AI.
- Design for web and iPhone from the beginning, with platform-appropriate controls.
- Do not use protected game assets, branding or music without permission; review naming and IP before public launch.
- Default to UK English. Plan for ZAR if a store is introduced and investigate South African latency/hosting with measurements rather than assumptions.

## 3. Users and jobs-to-be-done

### Working personas

- **Alice, curious beginner:** a student who wants clear instruction, gentle progression and guided practice.
- **Bob, aspiring competitor:** a casual player who wants to improve speed and advanced techniques, measure progress and compete.
- **Carol, casual streamer:** a creator who wants entertaining solo challenges, shareable scores and high-level play study.

These personas are hypotheses to validate with actual players.

### Jobs to be done

- Learn modern controls, mechanics, stacking and line clears.
- Improve through targeted finesse, stacking, T-spin, opener and other drills.
- Track progress with meaningful, consistently defined metrics.
- Improve against personal bests, asynchronous leaderboards and (if later approved) practice bots.
- Review replays and understand mistakes or missed opportunities.
- Learn advanced strategy through interactive lessons.
- Join time-limited solo challenge events, asynchronous leaderboards and community spaces.

## 4. Information architecture

- **Dashboard:** progress, next lesson, recent sessions/replays and recommendations.
- **Learn:** curriculum, glossary, interactive lessons and assessments.
- **Train / Play:** solo modes, drills, puzzles and later optional bots.
- **Analysis:** replay library, timeline viewer, metrics and annotations.
- **Community:** optional profiles and shared learning content, gated on moderation readiness.
- **Profile:** identity, stats, rankings, achievements and settings.
- **Help:** mechanics reference, FAQ and support.

Navigation should be action-oriented. Mobile navigation should minimise depth and keep the play surface accessible.

## 5. Product capabilities

### Learn
- Structured curriculum with prerequisites and a skill graph.
- Lessons with text, diagrams, video where licensed/available, interactive examples and playable demonstrations.
- Glossary and mechanics reference.
- Guided drills and quizzes with immediate feedback.
- Practical assessments and evidence-based mastery.
- Versioned content tied to ruleset and mode.

### Train
- Free play and configurable practice.
- Finesse/input-sequence trainer.
- Stacking, board-reading, queue/lookahead and downstacking drills.
- T-spin recognition/execution and opener decision-tree trainer.
- Combo, perfect-clear and puzzle exercises.
- Sprint, survival and score modes where supported by the selected ruleset.
- Custom drills and adaptive recommendations.
- Session history and progress trends.

### Analyse
- Replay viewer with timeline, board state, queue, inputs and events.
- Step navigation and playback speed controls.
- Findings for finesse deviations, possible missed opportunities and clear choices, with assumptions and confidence.
- Metrics and personal comparisons using versioned definitions.
- Recommendations linked to evidence and relevant drills.
- Import/export only for formats that are verified and permitted.

### Solo competition
- Timed, score-based and survival challenges under explicit mode/ruleset versions.
- Personal bests and improvement history are the primary competitive feedback.
- Asynchronous global leaderboards for compatible, validated modes and ruleset versions; ranking is optional and secondary to personal improvement.
- A board must be partitioned by mode, ruleset/version, scoring version and any setting that materially affects results. Never compare incompatible runs.
- Ranked submissions require authoritative deterministic replay validation; a client-reported score is not trusted. Offline runs remain personal/local until validated online.
- Public ranking is opt-in and uses a user-chosen display handle. Never expose private account data or precise location.
- Publish ranking metrics, tie-break rules and event windows. Prefer transparent per-mode rankings over a universal opaque rating.
- Rotating daily/weekly solo challenges may use fixed, published challenge definitions and validated submissions.
- Flag suspicious results for review; do not automatically punish users based only on weak heuristics.
- Optional solo practice against bots may be considered later; no live player-versus-player gameplay.

### Community and creators
- Profiles, opt-in stats, friends and later teams/clubs.
- Shareable lessons, puzzles and replay annotations.
- Puzzle authoring with board, queue, hold availability, ruleset, goal and evaluation criteria.
- Public user-generated content only when reporting, blocking and moderation are operational.

### Bots and coaching (later)
- Graduated bot profiles from simple heuristic agents to advanced search/learning agents.
- Bot difficulty calibrated against human cohorts.
- Transparent coaching that distinguishes facts, heuristics and uncertain recommendations.
- No paid AI dependency for core gameplay, rendering, scoring or learning progression.

## 6. Core journeys

1. **Onboarding:** sign up → optional diagnostic → recommended starting modules. Diagnostic is non-punitive and never gates access.
2. **Lesson:** choose lesson → explanation and interactive example → quiz/drill → feedback and progress.
3. **Practice:** choose drill → play with appropriate live metrics → summary and next step.
4. **Solo challenge:** select a mode → complete a run → review metrics and replay → optionally publish a validated score to a compatible asynchronous leaderboard.
5. **Replay analysis:** open/import replay → inspect timeline → review evidence-backed findings → choose a targeted drill.
6. **Challenge event:** attempt a time-limited solo challenge → submit a validated score → view asynchronous standings.
7. **Bot practice:** choose labelled bot profile → play → inspect both sides' replay.

## 7. Curriculum and mastery

Use a non-linear skill graph with Beginner, Intermediate, Advanced and Expert as broad navigation labels, not rigid gates.

Candidate skill domains:
1. Board, pieces, controls and game flow.
2. Basic placement, clean stacking and well management.
3. Finesse and efficient inputs.
4. Queue reading and lookahead.
5. Height management, holes and downstacking.
6. Line clears, combos and back-to-back where applicable.
7. Spins and T-spin recognition under a named ruleset.
8. Openers and branching setup decisions.
9. Advanced stacking, survival and efficient downstacking under supported solo modes.
10. Speed, consistency, endurance and mental performance.
11. Advanced stacking patterns and matchup strategy.

Each skill defines objectives, prerequisites, compatible rulesets/modes, explanations, drills, repeated-trial assessment criteria, content version and evidence references.

**Do not hard-code the numeric thresholds proposed in the initial brief** (for example, fixed 40L times, PPS or piece-count thresholds). Establish thresholds from user cohorts, ruleset, device and input conditions. One assessment or PB must not define a player's level.

## 8. Metrics and statistics

Potential metrics:
- Sprint time and lines cleared;
- pieces per second (PPS);
- actions per minute (APM);
- keys/inputs per piece (KPP);
- finesse deviations relative to a specified optimal-path model;
- T-spins, combos, back-to-back and perfect clears;
- survival and score where reliable events exist.

Every metric must document its formula, event definition, time window, mode, ruleset/version, input semantics and limitations. Never compare incompatible implementations or settings without qualification.

## 9. Accessibility, localisation and regional requirements

- Keyboard remapping, clear focus states, screen-reader labels, scalable text and reduced-motion option.
- High-contrast themes and cues that do not rely on colour alone.
- Optional audio cues with user controls.
- Touch controls are optional and must be tested for precision; swipe is not assumed to be competitive-grade.
- UK English first; Afrikaans and other South African languages may follow after demand and translation review.
- ZAR support if monetisation/store features are introduced.
- Consider South African regional rankings and latency. Choose hosting regions based on measurements, cost, provider availability and player distribution.

## 10. Privacy, security and integrity

- Use a reputable authentication system; do not invent password storage when managed authentication is suitable.
- Minimise personal data, enforce access controls and provide export/deletion paths.
- Ranked results must be server-verified from trusted simulation/replay data.
- Rate-limit and validate inputs; protect against replay tampering and duplicate submissions.
- Cheat indicators should trigger review, not automatic punishment based on weak heuristics.
- Provide reporting, blocking and moderation workflows before public social features.
- Review applicable privacy and child-safety obligations before public launch.

## 11. Non-functional requirements

- Deterministic simulation for supported rulesets.
- Responsive rendering and low-latency input, measured on real target devices.
- Cross-client simulation conformance.
- Offline practice where feasible, with clear separation between local and verified ranked results.
- Observability for crashes, latency, score integrity and abuse prevention.
- Automated unit, property, integration, replay and cross-client conformance tests.
- Provider portability and cost monitoring.

## 12. Delivery principles and success measures

The complete vision is delivered in stages, but each stage should be a coherent, quality release built on reusable foundations rather than a throwaway MVP.

Measure learning and competition separately:
- lesson completion and practical assessment;
- delayed skill retention and reduction in recurring errors;
- training-to-play transfer;
- return to purposeful practice;
- solo challenge completion and valid score submissions;
- invalid score/replay submissions and confirmed abuse rates;
- replay review engagement;
- accessibility and performance.

Do not optimise solely for time spent or daily active users.

## 13. Open questions

- Exact first ruleset(s), mode(s) and compatibility target.
- Replay formats and import/export permissions.
- Which analysis findings can be computed reliably.
- Validated mastery thresholds.
- Social launch scope and moderation capacity.
- Final client/game framework and backend providers.
- South African hosting region viability and latency.
- Detailed board tie-break and seasonal/event policies, to be specified before ranked leaderboard release.
