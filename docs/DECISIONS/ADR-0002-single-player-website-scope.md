# ADR-0002: Single-player website scope

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decision owner:** Project owner

## Context

The initial product brief described a competitive arena with ranked/unranked matches, matchmaking, tournaments and live player-versus-player features. The owner has since explicitly instructed that multiplayer must not be added to the website and that work should not continue on that area.

The product still needs a meaningful competitive dimension without live multiplayer gameplay.

## Decision

1. The UTetris website is a single-player experience.
2. Competition on the website is based on solo modes, drills, puzzles, personal bests, replay analysis, score validation and asynchronous leaderboards.
3. Live player-versus-player gameplay, matchmaking, lobbies, real-time match sessions and multiplayer tournaments are out of scope.
4. Do not research, design, implement or provision multiplayer infrastructure unless the owner explicitly changes this decision.
5. Optional solo bot practice may be considered later, but it is not a live multiplayer feature and is not a current implementation priority.
6. Existing product wording about multiplayer, matchmaking, ranked matches and multiplayer tournaments must be treated as superseded by this ADR.

## Consequences

- Remove match servers, realtime match transports, matchmaking queues, match-room state and multiplayer-specific operational requirements from the website architecture.
- Backend research should focus on accounts, learning content, progress, solo score validation, leaderboards and replay storage.
- Product success measures should focus on learning outcomes, solo challenge engagement, score integrity, replay usefulness and player improvement.
- The earlier equal-priority "learning and competition" direction is interpreted as learning and **solo competition**, not live PvP.
- If multiplayer is ever reconsidered, it requires a new explicit owner decision and a separate scope/architecture review.
