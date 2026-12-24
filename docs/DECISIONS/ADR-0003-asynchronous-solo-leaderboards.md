# ADR-0003: Asynchronous solo leaderboards

- **Status:** Accepted
- **Date:** 2026-12-19
- **Decision owner:** Project owner (decision delegated to the assistant; recommendation accepted as the project default)

## Context

ADR-0002 defines UTetris as a single-player website and explicitly keeps asynchronous leaderboards in scope. The remaining product question was whether global rankings should be retained. Removing them would make the product more purely self-improvement focused; retaining them provides a competitive goal without introducing live multiplayer.

## Decision

1. Retain **asynchronous solo leaderboards and global rankings** as an in-scope product capability. They are secondary to learning, practice and personal improvement; they do not change the single-player scope.
2. A leaderboard entry represents a completed solo run. Players never meet, race or interact in a live match through this feature.
3. A ranked board must compare like with like. Its identity must include the solo mode, ruleset ID and version, scoring definition/version, and every gameplay setting that can materially affect the result. Incompatible runs must not share a board.
4. Global rankings may be offered for supported, validated boards. Regional or event-specific views are optional filters/boards, not substitutes for the global ranking.
5. Ranked submissions must be validated by replaying the submitted canonical event/action record through the authoritative, versioned simulation. A client-reported score alone is never sufficient.
6. Local/offline personal-best tracking should remain available where feasible. An offline result must not appear on a ranked online board until it has been submitted and successfully validated.
7. Public ranking is opt-in. Users choose a public display handle; private account details (real name, email, precise location and other non-public profile data) must never appear on leaderboard pages or public score endpoints.
8. Start with a simple, transparent ranking policy per mode (for example, fastest valid time for a time trial, highest valid score for a score challenge). Publish tie-break rules and challenge windows. Do not combine unlike performance metrics into an opaque universal rating.
9. Score anomalies may be flagged for review. Weak heuristics alone must not trigger automatic bans or irreversible penalties. Rate limits, duplicate-submission protection, auditability and an appeal/review path are required before public ranked launch.
10. Leaderboards and time-limited solo challenges must not block the first playable solo engine or learning experience. Launch ranked boards only after deterministic replay validation, privacy controls and basic abuse handling pass their release gates.
11. This decision does not authorise live PvP, matchmaking, lobbies, realtime match state, multiplayer tournaments, or multiplayer infrastructure. ADR-0002 remains in force.

## Consequences

- The data model must version board definitions and retain enough replay/event evidence to reproduce a submitted result.
- Score validation is a core integrity boundary, not a cosmetic post-processing step.
- Product design should foreground personal bests and improvement history, with rankings as an optional comparison.
- Leaderboard visibility and profile publication require explicit user controls.
- Architecture and hosting work remains limited to solo gameplay, learning, accounts, progress, replay storage, score validation and asynchronous result publication.
- The first 40-line Sprint-style mode remains only a proposed engine-spike target; this ADR does not decide its mechanics or ruleset.
