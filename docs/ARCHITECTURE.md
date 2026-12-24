# UTetris Architecture

**Status:** Provisional architecture baseline v0.3  
**Decision posture:** The website's single-player scope is accepted. Domain boundaries are architectural guardrails; frameworks and providers remain undecided pending research and a working prototype.

## 1. Architectural goals

1. One trusted, deterministic simulation core for web, iPhone, replay analysis, training and optional solo bots.
2. Explicit, versioned rulesets and input profiles.
3. Reproducible replays, scores and analysis.
4. A single-player website; no live player-versus-player gameplay or multiplayer infrastructure.
5. R0-friendly development and hosting, with clear cost ceilings.
6. Separation of game domain, product services and presentation.
7. No paid AI or proprietary hosted game engine dependency for core functionality.
8. Portability and maintainability for a novice/small team.

## 2. Logical system

```text
Web client                         Native iPhone client
    |                                      |
    +----------- shared domain contracts--+
                         |
                  Application API
             /           |            \
        Identity      Player data    Content/progression
                         |
                 Solo play / drills
                         |
                 Shared simulation
                         |
                  Event / replay store
                         |
                 Training and analysis
                         |
                 Optional solo bot
```

This is a logical model, not a requirement to deploy each box separately. Begin with a modular application and split services only when measured load or reliability justifies it.

## 3. Domain boundaries

### Game core
Pure deterministic logic:
- board representation and piece geometry;
- randomiser and queue generation;
- spawn, hold and buffering;
- movement, rotation and collision;
- locking, gravity and lock resets;
- line clears and game-over;
- scoring, combo, back-to-back and other supported solo scoring;
- canonical event generation.

No UI, database, network or platform-specific imports.

### Ruleset and input profiles
A ruleset is a named, versioned collection of exact mechanics:
- board dimensions and hidden rows;
- randomiser and preview/hold behaviour;
- rotation system and kick data;
- spawn rules, gravity, lock delay and reset behaviour;
- soft/hard drop and buffering;
- scoring, combo, B2B and spin detection;
- supported solo modes and permitted actions.

Input profile separately defines key mapping, DAS/ARR/repeat semantics, touch/controller mapping and timing interpretation. Do not conflate a game's mechanics with an individual player's control settings.

Guideline-derived games, TETR.IO, Jstris and NES-style implementations are not interchangeable. Compatibility requires evidence and conformance tests for each supported version.

### Input layer
Translate keyboard, touch or controller input into canonical timestamped actions. Preserve enough event detail for deterministic replay while respecting privacy. Do not assume a keyboard repeat model maps identically to touch or controller input.

### Training engine
A drill definition contains board state, queue/seed, ruleset version, allowed actions, objective, evaluation rubric, time/attempt limits and content version. Attempts must be reproducible and comparable.

### Replay and analysis
Replay metadata includes ruleset/version, engine build, initial state, randomiser seed/state where appropriate, timestamped actions/events, result and integrity metadata. Analysis results store algorithm version, objective, assumptions and confidence. Old analysis must not silently change when an algorithm is updated.

### Solo score validation
Personal-best and leaderboard submissions should be validated against a named mode, ruleset and metric definition. Use deterministic replay/event verification where technically feasible. Do not claim that a client-side score is trusted merely because it was submitted over HTTPS. This does not require a live match server.

## 4. Client/game technology options

Candidates to benchmark:
- **TypeScript shared core + web app + React Native/Expo:** likely low-friction for a small team and shared language; validate frame timing, input latency and native integration.
- **Portable systems-language core (e.g. Rust) + WebAssembly + native bridge:** strong domain isolation and performance potential; adds toolchain and bridge complexity.
- **Godot:** open-source 2D engine with web/mobile export potential; evaluate web build size, browser performance, iOS workflow and integration with a separate web product UI.
- **Unity:** mature editor and multi-platform game tooling; evaluate licensing/terms, build size, web runtime constraints and whether a game engine is excessive for a 2D board game.
- **Separate Swift and web implementations:** not preferred because rule drift and duplicated testing become likely.

No engine is selected. “Premium” visual quality does not automatically imply Unity; it is mainly a product design, rendering, animation, typography and interaction quality requirement. A small benchmark should test the same simulation and input workload on desktop browser and a real iPhone.

## 5. Backend and persistence

Prefer a modular monolith initially:
- authentication/profile;
- curriculum/content;
- progress and drill attempts;
- personal-best and asynchronous leaderboard submissions;
- replay metadata and storage;
- optional puzzle/content publishing with moderation.

PostgreSQL is a strong relational candidate for users, progress, scores and content metadata. Store larger replay payloads in object storage when needed.

Compare providers on:
- current pricing and quotas;
- compute sleep/limits and cold starts;
- database size and connection caps;
- storage/egress charges;
- regional availability and latency from South Africa;
- backups, export and migration paths;
- operational complexity.

No database, auth or hosting provider is selected by this document. Realtime multiplayer transports, matchmaking services and match-room infrastructure are not required and must not be added to the website architecture.

## 6. Web and iPhone experience

- Web is the primary first-class product surface, not merely an admin site.
- iPhone app should use the same ruleset, lesson and account contracts.
- The game board/input surface may be rendered with a specialised game view while menus, lessons and dashboards use normal platform UI.
- Offline practice can store drills and attempts locally, then sync idempotently.
- Touch control is optional and must be validated for accuracy, latency and ergonomics. Support keyboard/controller where platform policies and hardware allow.
- Website gameplay is single-player. No live PvP, matchmaking, lobbies or real-time match sessions.

## 7. Data model (conceptual)

- User, Profile, PrivacyPreference
- Ruleset, RulesetVersion, InputProfile
- Skill, SkillPrerequisite, Lesson, LessonVersion
- DrillDefinition, DrillVersion, DrillAttempt
- SoloSession, SoloScore, PersonalBest, LeaderboardEntry
- Replay, AnalysisRun, AnalysisFinding, MetricDefinition
- Puzzle, PuzzleVersion, PuzzleAttempt
- BotProfile, BotModelVersion (future; solo play only)
- Report, ModerationAction (if public user-generated content is enabled)

Every result references ruleset/mode/version and metric definition. Avoid naked aggregate metrics without formula and context.

## 8. API boundaries (illustrative)

- `GET /v1/rulesets`
- `GET /v1/curriculum`
- `GET /v1/skills/{skillId}`
- `POST /v1/drill-attempts`
- `GET /v1/users/{userId}/progress`
- `POST /v1/solo-sessions`
- `POST /v1/scores/validate`
- `GET /v1/leaderboards/{modeId}`
- `GET /v1/replays/{replayId}`
- `POST /v1/replays/{replayId}/analysis`
- `POST /v1/puzzles` (future, with validation/moderation)

These are conceptual contracts, not implemented endpoints. Do not add match, matchmaking or live realtime gameplay endpoints.

## 9. South African considerations

- Use telemetry and volunteer playtests to measure latency from Gauteng and other likely player regions.
- Compare available hosting regions and routing before choosing a local or international server. Local hosting is not automatically cheaper or faster end-to-end.
- Design currency fields for ISO currency codes and integer minor units; use ZAR if a store is ever introduced.
- Keep locale strings separate from UI code. UK English is the initial language; additional South African languages are later options.
- Do not collect precise location for regional leaderboards; country/region selection can be user-controlled.

## 10. Security, privacy and integrity

- Prefer a reputable managed identity provider or well-reviewed auth implementation; never store plaintext passwords.
- Validate score submissions and replay integrity; distinguish verified results from unverified local results.
- Rate limits, validation, authorisation and secure session handling.
- Private replay/profile access checks and data export/deletion.
- Audit logs for score corrections and moderation actions.
- Abuse reporting and blocking before public user-generated content.
- Obfuscating RNG is not a security boundary. Protect secrets and validate authoritative score outcomes.

## 11. Testing

- Unit tests for each ruleset mechanic.
- Golden vectors for rotations, kicks, line clears and scoring.
- Property-based tests for board invariants and collision.
- Determinism tests: same engine/ruleset version + seed + actions = same events and final state.
- Replay round-trip and migration tests.
- Cross-client conformance.
- Score submission tampering and replay-integrity tests.
- Accessibility and real-device performance.
- Security tests for authorisation, replay access and data integrity.

## 12. Decision gates

Do not commit to a final framework, database vendor or hosting provider until:
1. current repository state and deployment constraints are inspected;
2. research compares current free-tier and technical trade-offs;
3. a technical spike benchmarks shared simulation and iPhone input;
4. migration/export paths and expected costs are documented.

The firm architectural commitment is a portable, deterministic, versioned game core shared by training, solo play, replay analysis and future optional solo bots.

## Deployment preference (owner instruction)

The owner has requested **Vercel as the deployment platform when UTetris reaches a deployable stage**. Treat this as the preferred deployment target, not as a claim that the application is ready or that a project has been provisioned. Before the first deployment, verify current Vercel plan limits, supported framework/build configuration, available regions, environment-variable handling, preview-deployment behaviour and any costs. Start with a non-production preview deployment after the application builds and tests pass. Do not enable paid features or incur charges without explicit owner approval. Keep the application portable enough to permit an alternative deployment target if Vercel's free tier or regional performance proves unsuitable.
