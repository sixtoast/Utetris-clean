# Future Game Modes Research and Plan

**Status:** Research-backed product candidates; deferred until the first solo Sprint experience is complete.  
**Research reviewed:** 2026-12-20

## Purpose

This document covers solo challenges without an opponent. For published competitive formats that UTetris may eventually offer against computer-controlled bots (including Zone Battle-style, Score Attack, CPU Battle and Endurance), see [Bot-Opponent Modes Research](BOT_OPPONENT_MODES_PLAN.md). Bot matches remain single-user sessions and do not imply live human multiplayer.

UTetris should eventually offer several distinct ways to play. This document records named modes and mechanics found in published Tetris games, distinguishes solo experiences from multiplayer formats, and identifies which ideas may be worth evaluating for UTetris.

This is a research inventory, not a promise to reproduce another game's complete mode catalogue. Names and descriptions below are used to identify genre examples. UTetris must define its own rules, presentation and implementation.

## Scope and constraints

- UTetris remains a single-player product. Live PvP, matchmaking, lobbies, real-time matches and multiplayer tournaments remain out of scope unless the owner explicitly changes that decision.
- A solo mode must be playable without a live human opponent. A mode that is described as playable solo against AI is not automatically a good fit: assess whether the solo experience is meaningful without its competitive opponent.
- Each materially different ruleset must be explicitly specified and versioned.
- Reuse the deterministic simulation, input abstraction, replay format and analysis pipeline where appropriate. Mode-specific rules must be explicit and testable.
- Each shipped mode needs conformance fixtures, deterministic replay coverage, accessibility/input review, performance checks, a clear result metric and personal-best compatibility.
- Keep costs within the existing R0 constraint. No paid services or deployment are authorised.
- Do not copy proprietary presentation, branding, audiovisual assets or distinctive implementations. Research genre conventions and create UTetris-owned designs.

## Researched single-player examples

The primary reference for this inventory is the official [Tetris Effect: Connected beginner's guide](https://tetriseffect.game/beginners-community-guide/), which describes its Effect Modes and their objectives. The official [Tetris Effect: Connected game overview](https://www.tetriseffect.game/connected/) separately explains Journey and the Zone mechanic. These sources establish that the following are real named solo modes or solo experiences, not invented UTetris concepts.

| Published mode / experience | Documented objective or distinction | UTetris relevance |
|---|---|---|
| **Journey** | A staged single-player campaign with themed stages and difficulty choices. The official game overview describes it as the main campaign. | Strong long-term candidate for structured progression, teaching and presentation; requires a content/stage system beyond a ruleset toggle. |
| **Marathon** | Clear 150 lines while speed increases; an Endless variant is also described. | Strong candidate for endurance play and score progression. |
| **Ultra** | Achieve the highest score possible within three minutes. | Strong candidate for short, repeatable score optimisation. |
| **Sprint** | Clear 40 lines as quickly as possible. | Current UTetris starting mode; maintain as the baseline speed challenge. |
| **Master** | High-speed endurance challenge inspired by the Tetris: The Grand Master arcade series, progressing through M-levels to 300 lines. | Advanced candidate after gravity, lock, timing and input conformance are stronger. It may require a distinct high-speed rules profile. |
| **Chill Marathon** | Marathon-like play with configurable goals and non-fatal top-out. | Candidate for relaxed practice and beginner-friendly repetition; define exactly what happens at the top-out boundary. |
| **Quick Play** | Select a stage from Journey without the risk of a game over. | Candidate for low-pressure practice and replaying content. |
| **Playlists** | Curated sequences of stages played consecutively at low gravity, without a game-over condition. | Candidate for themed practice sessions; depends on stage/content authoring. |
| **All Clear** | Solve a prepared board using a given piece sequence and clear the entire matrix; the guide says each placement must clear a line. | Excellent training/puzzle candidate with deterministic board and queue fixtures. |
| **Combo** | Clear as many lines consecutively as possible while maintaining a combo; new matrices are generated as the challenge progresses. | Strong candidate for focused combo/downstack practice. |
| **Target** | Clear highlighted minos by making line clears on their rows. | Strong candidate for targeted precision and row-planning drills. |
| **Countdown** | Score within five minutes while special I-piece drops are signalled and award bonus points when used for clears. | Candidate for a distinctive timed challenge, but requires a separately specified event/spawn system. |
| **Purify** | Three-minute downstacking challenge with garbage rows and marked infected minos; clearing infected minos earns points. | Strong candidate for downstacking practice and a timed score mode. |
| **Mystery** | Marathon-like play interrupted by periodic effects such as hidden previews, disabled Hold, flipped controls/board, garbage, or altered pieces. | Interesting optional challenge, but accessibility, fairness and effect disclosure need careful design. |

The official guide's exact descriptions and additional mechanics are linked in the [source register](#source-register). The mode names above are examples from Tetris Effect: Connected; they are not all generic industry standards and their precise rules should not be assumed to match other games.

## Zone: mechanic versus game mode

The official Tetris Effect overview says Zone is used in **Journey**, **Zone Battle** and **Connected**. In the solo Journey context, the Zone gauge charges through line clears; activating it stops falling-piece time and allows cleared lines to accumulate at the bottom for extra scoring or recovery. The official beginner's guide explains the mechanic in more detail.

This distinction matters:

- **Zone mechanic:** a special gameplay system that can exist inside a solo mode.
- **Zone Battle:** a separate one-on-one competitive mode. The official overview explicitly describes it as a head-to-head match.
- **Connected:** a co-operative team mode against AI-controlled bosses, but it is designed around a multi-player team and therefore is not part of the current solo scope.

So we do not need to invent a vague “Zone-inspired mode” just because Zone Battle is multiplayer. A better research-led question is whether a Zone-like mechanic would improve a UTetris solo campaign or a specific challenge. We should prototype only after the base rules and scoring are stable, and design an original implementation rather than clone another game's exact mechanic.

## Other published rule sets: separate from solo-first priorities

[SEGA's official Puyo Puyo Tetris 2 product page](https://tetris.com/products/video-game/puyo-puyo-tetris-2) lists Versus, Big Bang, Party, Skill Battle, Fusion and Swap as battle rulesets, and notes that they can be played solo against AI. These are genuine published formats, but most are built around competition, opponent attacks, items, characters or mixing Puyo and Tetris mechanics. They are not immediate priorities for a solo Tetris training platform.

The original [SEGA Puyo Puyo Tetris mode overview](https://www.youtube.com/watch?v=KnU9mWOY87E) also describes a Solo Arcade area with CPU battle/endurance and separate challenges such as Sprint, Marathon and Tiny Puyo. This is useful evidence that a game can expose both versus-style rulesets against CPU and non-opponent solo challenges; it does not mean UTetris should implement those crossover rules.

## UTetris evaluation shortlist

Based on the researched examples and our learning/solo-competition goals, the order to evaluate after the first Sprint experience is:

1. **Marathon** — the clearest complementary endurance mode, with a familiar objective and measurable result.
2. **Ultra** — a distinct short-session score challenge; relatively easy to explain and compare.
3. **All Clear puzzles** — high learning value, deterministic starting states and strong replay/solution-verification potential.
4. **Target** — focused planning drills that can connect directly to training lessons.
5. **Purify-style downstack challenge** — practical application of downstacking skills, but needs garbage/infection rules and scoring.
6. **Combo challenge** — a focused scoring/continuity test with a well-defined objective.
7. **Master-style challenge** — advanced high-speed ruleset, deferred until timing and input conformance is robust.
8. **Journey / stage playlists / Quick Play** — larger content investment; best considered when the lesson and content systems exist.
9. **Chill Marathon and Mystery** — optional variety after the core modes; Mystery needs careful accessibility and fair-play design.
10. **A solo mode using an original Zone-like mechanic** — exploratory only; first decide whether it belongs inside Journey, Marathon or a dedicated challenge.

This is a prioritisation proposal, not an implementation schedule. The first Sprint, training foundations, replay correctness and actual keyboard/touch validation remain higher priority.

## Explicit exclusions for the current product

The following published modes are real, but are multiplayer/co-operative formats and therefore excluded from the current product scope:

- **Zone Battle:** one-on-one head-to-head play.
- **Score Attack / Classic Score Attack:** separate players compete on score; not a solo-versus-self mode despite the label sometimes used for its scoring style.
- **Connected / Connected Vs.:** team co-op against an AI boss, with an optional player-controlled boss.
- **Puyo Puyo Tetris battle rulesets:** Versus, Big Bang, Party, Skill Battle, Fusion and Swap are documented by SEGA as battle rulesets. Solo-against-AI availability does not make them a priority for UTetris.

This exclusion does not prevent future asynchronous solo challenges, personal-best comparisons or leaderboards, which remain in scope under the existing product decisions.

## Required design and acceptance work for each selected mode

Before implementation, create a mode proposal containing:

- player goal, target audience and intended session length;
- exact start state, board/garbage setup, queue and randomisation rules;
- gravity, lock, scoring, line-clear and end-condition rules;
- timer and pause semantics, if applicable;
- deterministic seed/replay requirements and version compatibility;
- primary result metric, tie-break rules and personal-best behaviour;
- leaderboard eligibility and anti-cheat requirements, if online ranking is proposed;
- keyboard/touch control and accessibility considerations;
- how the mode teaches or reinforces a useful skill;
- independent test fixtures, golden replays and measurable acceptance criteria.

A mode should ship only when its rules are unambiguous, deterministic tests and replay validation pass, and user testing supports its usefulness.

## Source register

1. **Enhance / Tetris Effect: Connected — Beginner's Community Guide**, especially “Effect Modes” and “The Zone”. Primary reference for Marathon, Ultra, Sprint, Master, Chill Marathon, Quick Play, Playlists, All Clear, Combo, Target, Countdown, Purify and Mystery.  
   https://tetriseffect.game/beginners-community-guide/
2. **Enhance / Tetris Effect: Connected — About the Game.** Primary reference for Journey, the Zone mechanic and the distinction between solo Journey and multiplayer modes such as Zone Battle and Connected.  
   https://www.tetriseffect.game/connected/
3. **The Tetris Company / SEGA — Puyo Puyo Tetris 2 product page.** Primary reference for the six battle rulesets and the statement that they can be played solo against AI.  
   https://tetris.com/products/video-game/puyo-puyo-tetris-2
4. **SEGA — Puyo Puyo Tetris mode overview (official video).** Reference for Solo Arcade and challenge examples including Sprint, Marathon and Tiny Puyo.  
   https://www.youtube.com/watch?v=KnU9mWOY87E

## Explicit non-goals

This plan does not authorise:
- live PvP, matchmaking, lobbies, real-time multiplayer or multiplayer tournaments;
- a full mode-selection UI before multiple modes are finished;
- implementing all candidates at once;
- cloning another game's Zone/battle mechanic, scoring, assets or presentation;
- online leaderboards before replay integrity, privacy, abuse handling and server validation gates are met.
