# Replay Game Review

## Product intent

UTetris replay coaching should feel like a visual analysis workspace, not a paragraph or a collection of static metric tiles. Chess.com's Game Review and Analysis tools are useful interaction references: they pair a live board with move-by-move navigation, key-moment feedback, engine lines or alternatives, and the ability to retry a decision. UTetris adapts those ideas to deterministic falling-block gameplay; it does not copy Chess.com's branding, assets, chess terminology or rating system.

Reference material:
- [Chess.com: How Game Review works](https://support.chess.com/en/articles/8584089-how-does-game-review-work)
- [Chess.com: How to use Game Review on the app](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app)
- [Chess.com: How to use Game Analysis](https://support.chess.com/en/articles/8583757-how-do-i-use-game-analysis)
- [Chess.com: How to use the Analysis board](https://support.chess.com/en/articles/8583825-how-do-i-use-the-analysis-board)

## Interaction model

The intended review experience has four connected areas:

1. **Replay board:** the canonical 10×20 visible playfield rendered at the selected replay tick. The existing Play, Pause, Step, Reset and scrub controls remain available.
2. **Placement list:** a chronological list of confirmed piece locks. Selecting a placement seeks the deterministic replay to the first processed tick after that lock and updates the board.
3. **Coach explanation:** a concise description of what the selected placement demonstrably changed. It updates as the selected move changes or the replay is scrubbed.
4. **Supporting evidence:** the existing Cheese downstack route review, next-piece opportunity comparisons and replay-backed drills remain available below the move review.

The move list is capped at 200 evenly distributed placements to keep DOM size bounded for long or imported replays. If a replay contains more than 200 locks, the UI states how many placements are sampled. All placements are shown when there are 200 or fewer.

## Current implementation

The first interactive review increment is implemented in `apps/web/src/replay-review.ts` and integrated into imported replays, verified live Sprint runs and verified live Cheese runs.

Each reviewed lock can show one of these factual labels:
- **LINE CLEAR:** the lock cleared one or more rows.
- **HOLES INCREASED / HOLES REDUCED:** the measured buried-hole count changed on a non-line-clearing lock.
- **STACK HEIGHT ROSE:** no line cleared and the maximum column height increased, without a hole-count change.
- **NO LINE CLEAR:** none of the above narrow observations applied.

Selecting a placement:
- marks that placement in the move list;
- seeks the existing deterministic playback session to the post-lock tick;
- updates the replay board and tick counter;
- updates the coach headline, explanation, hole count and maximum-height change.

The review uses `inspectReplayStacking` from the canonical replay inspection path. It does not modify simulation rules, replay format, scoring, personal bests or persisted profile data. The helper in `replay-review.ts` only translates already-measured facts into concise explanatory copy and bounds the displayed sample.

## Evidence rules and limitations

- These labels are observations, not move grades. UTetris does not currently claim that a placement is best, brilliant, a mistake or a blunder.
- A line clear compacts rows. Therefore hole-count and height deltas are not attributed to a line-clearing placement.
- Hole count and maximum height are narrow board measurements; neither alone measures strategic quality, survivability, finesse or future queue compatibility.
- The move list is sampled only when a replay has more than 200 confirmed locks. Its displayed move number remains the original lock number.
- The selected board is the deterministic post-lock state, including the next active piece when the run continues.
- Existing placement alternatives are untimed geometric comparisons. They omit gravity, DAS/ARR timing and lock-delay constraints and must not be described as engine-best moves.
- Cheese downstack coaching remains replay-specific. Its one-, two- and three-piece witnesses are not move rankings and do not establish an optimal route.
- Imported replay files remain local to the browser. The review does not upload replay contents.
- CI and Chromium coverage do not establish physical iPhone or mobile Safari behaviour.

## Planned progression

The current slice establishes the move-list / board / coach interaction. The next useful increments are:

1. Add a selected-position comparison workspace that lets players switch between their observed landing and concrete alternative resulting boards, with the queue and resulting metrics visible together.
2. Add a guided retry from a replay-derived position, using the ordinary simulation and input controls. Record the retry separately from the original run and preserve exact scenario identity.
3. Identify key moments from defensible replay evidence (for example a line-clear opportunity, a blocked original-garbage opening or a verified route) and provide direct navigation to them.
4. Add a run-level progress graph only when its plotted values have clear, validated meanings. Do not invent an evaluation score or accuracy percentage.
5. Expand coaching explanations across stacking, downstacking, lookahead and finesse only when each observation has a meaningful evidence model.

Do not move on to finesse training while the downstack coaching priority and its completion standard remain outstanding.

## Validation

The helper has unit coverage for hole increases, hole reductions, stack-height changes, line-clear geometry exclusions and bounded sampling. Browser E2E asserts that seeded live Sprint and live Cheese runs expose the review list and that selecting a placement updates the tick position and selected state. The first review snapshot passed GitLab Beta pipeline [3244414388](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244414388): 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests. That snapshot included the live Sprint review but predates the live-Cheese integration and its E2E assertion. A final exact-head pipeline is therefore still required before the full current implementation is described as CI-validated.

The earlier position-balanced downstack evidence commit passed GitLab pipeline [3244391568](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244391568).
