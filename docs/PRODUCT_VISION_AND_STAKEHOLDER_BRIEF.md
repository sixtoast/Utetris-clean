# Product Vision and Stakeholder Brief

**Source:** Project owner's product brief supplied 19 December 2026  
**Status:** Accepted direction; feature details and technical assertions remain subject to validation.

## Vision

Build “Chess.com for Tetris”: a polished, multi-platform learning and solo-competition hub for modern competitive falling-block games, with Guideline-derived play as the initial focus. Learning and competition have equal importance. Quality and correctness take precedence over rushing. Target clients are the web and a native iPhone app.

The platform's integrated loop is: learn a concept, practise it, apply it in games, review the evidence, receive a useful next challenge, and improve through solo challenges.

## Target personas

- **Alice, curious beginner:** wants clear explanations, gentle progression and guided practice.
- **Bob, aspiring competitor:** wants speed and advanced technique training, measurable improvement and competitive solo challenges.
- **Carol, casual streamer:** wants entertaining solo challenges, shareable scores and ways to study high-level play.

These are working personas, not validated research findings.

## Jobs to be done

- Learn modern controls, mechanics, stacking and line clears.
- Improve through finesse, stacking, T-spin, opener and other targeted drills.
- Track progress through properly defined metrics and personal bests.
- Improve through solo challenges, asynchronous leaderboards and (if later approved) bot practice.
- Review games and understand errors or missed opportunities.
- Learn advanced strategy through interactive lessons.
- Join time-limited solo challenge events, asynchronous leaderboards and community spaces.

## Core journeys

1. **Onboarding:** account creation → optional diagnostic assessment → recommended learning path.
2. **Lesson:** choose a lesson → explanation and interactive example → quiz/drill → feedback.
3. **Practice:** choose drill → play with appropriate live feedback → review results.
4. **Solo challenge:** select a mode → complete a run → review metrics/replay → compare a validated score on an asynchronous leaderboard.
5. **Replay analysis:** open/import replay → inspect timeline and board states → review evidence-backed findings → choose a drill.
6. **Challenge event:** attempt a time-limited solo challenge → submit a validated score → view standings.
7. **Bot practice:** choose a clearly labelled bot profile → play → inspect bot and player replay.

The onboarding diagnostic must be optional and non-punitive. A single 40-line time or finesse test should not gate access or assume a player's skill.

## Information architecture

- **Dashboard:** progress, next lesson, recent sessions/replays and relevant recommendations.
- **Learn:** structured curriculum, glossary, interactive lessons and assessments.
- **Train / Play:** solo modes, drills, puzzles and optional future bots.
- **Analysis:** replay library, timeline viewer, metrics and annotations.
- **Community:** optional profiles and shared learning content, released only with moderation capacity.
- **Profile:** public/private identity, stats, rankings, achievements and settings.
- **Help:** mechanics reference, FAQ and support.

Navigation should be action-oriented. Mobile navigation should minimise depth and keep the play surface accessible.

## Feature inventory

### Essential foundations
- Account/authentication and privacy controls.
- Shared deterministic game core and explicit rulesets.
- Basic single-player play and input configuration.
- Correctly defined core performance metrics.
- Security, data protection and moderation foundations.

### Learning and training
- Progressive lessons, quizzes and interactive demonstrations.
- Finesse, stacking, downstacking, queue reading, T-spin, opener, combo and perfect-clear drills.
- Sprint and other time/score modes where supported by the selected ruleset.
- Skill progression, personal bests and history.
- Puzzle authoring and community sharing in a later safe release.

### Analysis and profiles
- Replay recording, playback, export/import where formats are verified.
- Move-by-move event and metric analysis.
- Profiles, achievements and leaderboards.
- Findings such as finesse deviations or possible missed opportunities must disclose the analysis model, assumptions and confidence. “Missed T-spin” or “suboptimal move” is not a fact unless a defined search objective and ruleset establish it.

### Solo competition
- Timed, score-based and survival modes under named ruleset versions.
- Personal bests, progress history and asynchronous leaderboards.
- Rotating daily/weekly solo challenges and validated score submissions.
- Optional solo bot practice may be considered later.
- Live player-versus-player multiplayer, matchmaking, lobbies and multiplayer tournaments are outside the website scope.

### Bots and community
- Optional solo bot opponents at graduated strengths, from simple heuristic to advanced search/learning agents.
- Shared puzzles and replay annotations, subject to moderation readiness.
- Public user-generated content requires reporting, blocking and moderation tools before launch.

### Deferred
- Cosmetics and optional monetisation.
- Additional languages.
- Additional game variants beyond the primary modern ruleset family.
- Advanced bots and AI coaching.

## Curriculum proposal

The proposed levels are Beginner, Intermediate, Advanced and Expert. The skill graph must allow non-linear progression and distinguish knowledge from execution.

Candidate domains:
- Beginner: controls, board, pieces, rotation, drops, hold, basic scoring and clean stacking.
- Intermediate: finesse, efficient inputs, Tetris setups, queue reading, downstacking and introductory opener concepts.
- Advanced: T-spin recognition/execution, combos, back-to-back, common opener branches, perfect-clear patterns and advanced stacking and strategy.
- Expert: advanced stacking, high-speed consistency, matchup strategy, resource/garbage timing and complex opener follow-ups.

The numeric thresholds in the supplied proposal (for example, a fixed 40L time, piece count or PPS threshold) are hypotheses only. Do not bake them into the curriculum until cohort data and target ruleset/device conditions justify them. A single assessment must not define someone's level.

## Metrics and analysis requirements

Potential metrics include:
- Sprint completion time and lines;
- pieces per second (PPS);
- actions per minute (APM), with exact action definition;
- keys/inputs per piece (KPP), with input-device and repeat semantics;
- finesse deviations relative to a specified optimal-path model;
- T-spin, combo, back-to-back and perfect-clear counts;
- survival and score, where the ruleset exposes reliable events.

Every metric requires a versioned definition, mode/ruleset scope, time window, and explanation. Do not compare values across incompatible games or settings.

## Puzzle authoring

A future editor should allow a creator to define board state, piece queue, hold availability, goal, allowed actions, ruleset and solution/evaluation criteria. It needs validation, versioning, attribution/licensing fields, moderation and abuse reporting before public sharing.

## Regional and accessibility considerations

- Use UK English spelling by default.
- Design currency support to include ZAR for any future store or paid offering.
- Consider South African regional rankings and latency measurement. Do not assume local hosting is affordable or available; benchmark player latency and compare provider regions before deciding.
- English first; Afrikaans and other South African languages are possible later, subject to translation quality and user demand.
- Keyboard remapping, clear focus states, contrast options, colour-independent game cues, reduced motion, scalable text and screen-reader labels.
- Mobile touch controls should be optional and tested with real players. Do not assume swipe gestures are suitable for precision competitive play.

## Important corrections / validation flags

The supplied brief contains technical claims and suggested defaults that are not accepted as facts:
- “Guideline” is not a single public, complete rules specification that can be used to infer every commercial game's exact implementation.
- TETR.IO and Jstris are separate implementations; compatibility needs version-specific testing.
- A 10x20 visible field, 7-bag, five previews, SRS, fixed 0.5s lock delay and 15 resets are not universal settings across every game/mode.
- T-spin detection is more nuanced than a simple three-corner slogan; kick and mini/full classification rules vary.
- No official recommendation for Sprint/Ultra is assumed without a primary source.
- DAS/ARR/ARE defaults, PuyoPuyoTetris timings, finesse limits, opener success percentages, garbage tables and attack values require exact sources and version context.
- The state-space estimate and NP-hardness statement need precise mathematical framing; they do not by themselves prove that useful lookahead is infeasible.
- “Optimal” play requires an explicit objective function and information horizon; human-practical recommendations may differ from engine-optimal choices.
- Replay formats such as .ttr must be investigated for documented availability, compatibility and permitted use before implementation.
- “Obfuscating RNG” is not a substitute for secure server-side authority and verifiable match logic.

## Delivery principle

Deliver the full vision in coherent stages. Early releases should be useful and production-quality, but foundations must support later learning, analysis, solo competition and mobile capabilities without a rewrite.
