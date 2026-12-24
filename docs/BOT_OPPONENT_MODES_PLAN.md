# Future Bot-Opponent and Multiplayer-Style Modes Research

**Status:** Researched future candidates; deferred until the first solo experience, simulation/replay foundations and bot harness are ready.  
**Research reviewed:** 2026-12-20

## Purpose and scope

UTetris is not planning live multiplayer. The owner has, however, confirmed a future interest in multiplayer-style rulesets played against computer-controlled opponents. This is a distinct scope from both ordinary solo time trials and networked PvP.

For UTetris, these modes should be local or otherwise single-user experiences: the player competes or cooperates with simulated opponents, without matchmaking, lobbies, live human sessions, network synchronisation or multiplayer tournaments. “Bot” means a deterministic or reproducibly seeded game-playing agent, not a scripted score generator.

This document records verified examples from published games. It is a research inventory and prioritisation proposal, not a commitment to copy their rules or presentation.

## Research findings: published formats

### Tetris Effect: Connected

The official Tetris Effect: Connected overview and support FAQ document four multiplayer formats and explicitly confirm CPU substitution for several of them:

| Published mode | Verified format | What a bot-enabled UTetris interpretation could mean |
|---|---|---|
| **Zone Battle** | One-on-one standard versus Tetris with the Zone time-stopping mechanic. | Player versus one bot, with garbage attacks and a Zone-like special system. This is a leading candidate, but the Zone rules must be independently specified. |
| **Score Attack** | One-on-one score comparison; no line attacks are exchanged. Winner is the higher score when both games end. | Player and bot play separate boards under the same seed/rules; compare score under a shared end condition. |
| **Classic Score Attack** | Score comparison with a classic rules profile; the official description notes no hard drop or Hold and immediate lock on contact. | A distinct legacy-rules bot challenge. Requires a separately versioned ruleset, not a cosmetic toggle. |
| **Connected** | One to three players cooperate against CPU-controlled bosses; Connected VS allows a player to control the boss. | A possible solo boss encounter only if UTetris later designs AI teammate support or a single-player boss format. The source does not establish that the original three-player cooperative experience is equivalent to a solo mode. |
| **Connected VS** | Three guardians versus a player-controlled boss in its human-versus-human form. | Not a direct target for a no-human-opponent product. A future AI boss could be considered as a distinct solo boss challenge. |

Sources: [official game overview](https://www.tetriseffect.game/connected/) and [official support FAQ](https://tetriseffect.game/support/). The FAQ says Zone Battle, Score Attack and Classic Score Attack can be 1P versus CPU in local multiplayer, and Connected supports 1–3 players versus CPU. This confirms that CPU opponents are an established way to practise these competitive rulesets; it does not mean every mode is designed as a polished single-player campaign.

### Puyo Puyo Tetris 2 and SEGA's Solo Arcade precedent

The official [Puyo Puyo Tetris 2 product page](https://tetris.com/products/video-game/puyo-puyo-tetris-2) lists six battle rulesets and states they can be played with two to four players or solo against AI:

- **Versus:** classic head-to-head play.
- **Big Bang:** race to clear preset Tetrimino/Puyo patterns.
- **Party:** item effects alter play while players compete for the highest score.
- **Skill Battle:** character teams, skills, HP/MP and item cards.
- **Fusion:** Puyos and Tetriminos fall together.
- **Swap:** two separate boards switch at set intervals.

These are verified published formats, but several depend on Puyo mechanics, character abilities, items or crossover rules. They are useful genre references, not recommended near-term UTetris work.

SEGA's official [Puyo Puyo Tetris mode overview](https://www.youtube.com/watch?v=KnU9mWOY87E) also documents **Solo Arcade**:
- **Battle:** replace human players with one to three CPU opponents.
- **Endurance:** fight a succession of CPU opponents in a one-on-one gauntlet and accumulate wins.
- **Challenge:** separate non-opponent solo challenges such as Sprint and Marathon.

This is a particularly useful precedent for separating a single-player CPU battle playlist from conventional solo challenges.

### Tetris 99

The official [Tetris 99 product page](https://tetris.com/products/video-game/tetris-99) documents **CPU Battle**, where the player battles 98 bots, alongside its 99-player battle-royale format. This demonstrates a bot-filled battle-royale structure. It is a much larger simulation and balancing problem than one opponent and should be treated as a distant, optional experiment—not an assumed requirement.

## Candidate UTetris bot-opponent modes

The following are product interpretations based on the documented examples above, not claims that UTetris already has these modes.

| Candidate | Core loop | Bot/system requirements | Priority |
|---|---|---|---|
| **Versus / Garbage Battle** | One player versus one bot; line clears and special clears send garbage; first to top out loses. | Independent board simulations, attack calculation, garbage queue/cancellation, deterministic event ordering, bot strategy and match replay. | Highest first bot-versus candidate. |
| **Zone Battle-style** | Versus battle with an additional charge-and-activate special mechanic. | All Versus requirements plus a fully specified special meter, activation window, effect, scoring and counterplay. | High, after basic Versus; the user's named example. |
| **Score Attack versus CPU** | Both sides play separate boards; no garbage exchange; compare scores at a defined finish. | Two simulations with matched rules/seed policy, fair finish conditions and bot score calibration. | High; simpler first opponent mode than attack battles. |
| **Classic Score Attack** | Score race using a distinct classic input/rotation/gravity/lock profile. | Separate classic ruleset and conformance vectors; bot trained or configured for that rules profile. | Medium; depends on classic mechanics specification. |
| **CPU Battle / Multi-bot Battle** | Player faces several CPU opponents in a shared battle. | Multiple bot instances, target selection, attack distribution, elimination and match pacing. | Medium/late; build only after one-versus-one is solid. |
| **Endurance Gauntlet** | Defeat successive bots, potentially with escalating skill profiles; track wins/streak. | Match reset/transition, opponent roster, difficulty progression and persistent session results. | Medium; a natural extension of one-versus-one. |
| **Boss / Co-op-inspired challenge** | Player faces a scripted boss encounter, potentially with AI support systems. | Boss phases/attacks, objective-based damage, encounter scripting and possibly AI teammate simulation. | Later; design as a solo-first encounter rather than assuming multiplayer Connected can be copied. |
| **Bot Battle Royale** | Player competes against a large field of bots until one remains. | Dozens of lightweight simulations or an abstracted opponent model, targeting, elimination, performance budget and robust balancing. | Very late / experimental. |
| **Big Bang / Party / Skill / Fusion / Swap-style variants** | Special puzzle-race, item, character-skill or mixed-game rulesets. | Additional mechanics and balancing; some require non-Tetris game systems. | Not currently recommended; retain as research references only. |

## Recommended implementation order

1. **Bot harness first, not a game mode.** Define a common bot interface, deterministic decision inputs, skill profiles, seeded reproducibility, time/compute budgets, and a benchmark corpus. Keep the bot from mutating the game state directly; it should emit ordinary legal input actions through the same simulation contract as a human.
2. **Score Attack versus one bot.** This validates a two-board match coordinator, opponent presentation, result handling and difficulty calibration without garbage attacks affecting the player's board.
3. **Basic Versus / Garbage Battle.** Add a separately tested attack protocol, pending garbage, cancellation, insertion timing, top-out and replay semantics.
4. **Zone Battle-style ruleset.** Add only after basic Versus is reliable. Specify an original UTetris special mechanic and test meter gain, activation, duration, line handling, counterplay and replay determinism. Do not clone Tetris Effect's exact implementation.
5. **Endurance Gauntlet and multiple CPU opponents.** Reuse the match coordinator and bot harness; add roster/difficulty progression and target selection.
6. **Classic Score Attack and boss encounters.** Treat each as a distinct ruleset/encounter contract with its own conformance evidence.
7. **Battle Royale bot field.** Consider only after performance profiling proves that many concurrent bots can run smoothly on target web and iPhone devices.

## Bot architecture and fairness requirements

- **One simulation truth:** bots use the same versioned deterministic simulation and legal input events as the player. No direct board edits or privileged hidden-state access unless a mode explicitly grants it.
- **Decision interface:** observation snapshot in; legal action or short action plan out. Separate strategy from simulation and rendering.
- **Determinism:** fixed seed, bot version, ruleset version and decision timing must reproduce the same match. If decisions depend on wall-clock timing, record the resulting inputs in the replay.
- **Difficulty means behaviour, not cheating:** vary planning horizon, evaluation quality, reaction delay and mistake model transparently. Do not secretly alter piece distributions, board state or attack resolution.
- **Human-practical opponents:** include understandable, learnable bot profiles rather than only engine-optimal play. Clearly label difficulty and behaviour.
- **Match protocol:** define attack tables, garbage cancellation/order, targeting, simultaneous top-outs, tie-breaks, round transitions and result calculation before implementation.
- **Replay and integrity:** record both player and bot inputs, bot identity/version, random seeds and mode/ruleset versions. Replay must independently reproduce both boards and the final result.
- **Device budget:** benchmark worst-case decision time and memory on browser and real iPhone hardware. Many bots must not degrade frame/input responsiveness.
- **Accessibility and trust:** no hidden adaptive difficulty in ranked-like results; if adaptation is used for practice, disclose it and keep it out of comparable records.
- **No network dependency:** bot matches should work offline and must not require accounts, matchmaking or a backend.

## Scope boundaries

This plan does not authorise live PvP, matchmaking, lobbies, networked real-time matches, multiplayer tournaments, paid services or deployment. Bot matches remain single-user sessions. Asynchronous solo leaderboards and validated replays remain a separate feature area.

## Sources

1. **Enhance — Tetris Effect: Connected, About the Game.** Official descriptions of Zone Battle, Score Attack, Classic Score Attack and Connected. https://www.tetriseffect.game/connected/
2. **Enhance — Tetris Effect: Connected Support FAQ.** Explicit player counts and CPU substitution details for Zone Battle, Score Attack, Classic Score Attack and Connected. https://tetriseffect.game/support/
3. **The Tetris Company / SEGA — Puyo Puyo Tetris 2.** Six battle rulesets and solo-against-AI availability. https://tetris.com/products/video-game/puyo-puyo-tetris-2
4. **SEGA — Puyo Puyo Tetris mode overview.** Solo Arcade Battle (1–3 CPU opponents), Endurance (successive CPU opponents) and Challenge. https://www.youtube.com/watch?v=KnU9mWOY87E
5. **The Tetris Company / Nintendo — Tetris 99.** CPU Battle against 98 bots. https://tetris.com/products/video-game/tetris-99
6. **Enhance — Tetris Effect: Connected Beginner's Community Guide.** Zone Battle rules and garbage-attack context. https://tetriseffect.game/beginners-community-guide/

Research reviewed 2026-12-20. Product rules and platform availability should be rechecked before implementation.

## Open-source bot and training ecosystem review

**Reviewed:** 2026-12-20. These projects are references and candidates, not dependencies approved for import. Licence, maintenance, runtime compatibility and ruleset compatibility must be checked again at the point of adoption.

### Bot engines and protocols

| Project | Verified characteristics | UTetris assessment |
|---|---|---|
| [Cold Clear](https://github.com/MinusKelvin/cold-clear) | Rust Tetris versus bot; Rust library and C API; MPL-2.0; repository archived on 2024-01-22. | Valuable algorithm/reference material, but archived. Any code reuse needs MPL-2.0 file-level obligations reviewed. |
| [Cold Clear 2](https://github.com/MinusKelvin/cold-clear-2) | Rewrite of Cold Clear; implements the Tetris Bot Protocol; multithreaded search, transposition-aware tree and MCTS-inspired expansion; dual Apache-2.0/MIT licensing. | Strongest current candidate to study for an optional external bot engine or protocol adapter. Do not integrate until its board/rules assumptions and browser/iPhone runtime costs are measured. |
| [thesilican/tetris-ai](https://github.com/thesilican/tetris-ai) | Rust workspace with game model, move generation, tree-search bot, perfect-clear finder and WebAssembly package. | Useful alternative for studying a compact Rust-to-WASM bot path and heuristic search. Verify repository licence before copying code. |
| [Zetris](https://github.com/ZetrisAI/Zetris) | MisaMino-based bot project for TETR.IO and Puyo Puyo Tetris. | Reference for bot behaviour and strength, not a proposed UTetris dependency; platform integration and licensing require separate review. |
| [ahmedrangel/tetrio-bot](https://github.com/ahmedrangel/tetrio-bot) | TypeScript custom-room bot using a modified ElTetris evaluator and Triangle.js. Its README requires an approved TETR.IO bot account. | Study its TypeScript integration/evaluator only. Do not connect UTetris to TETR.IO rooms or automate an ordinary player account. |

The Tetris Bot Protocol is a useful architectural seam: keep UTetris's deterministic simulation authoritative and expose a narrow observation/action adapter. A protocol adapter must not allow an engine to mutate the board directly or bypass legal input processing.

### TETR.IO data and integration boundaries

- [Official TETRA CHANNEL API](https://tetr.io/about/api/): public REST endpoints for player information, summaries, records and system data. It does not require an account or bot account. The official documentation asks clients to respect cache lifetimes, use an `X-Session-ID` for repeated related requests and keep request volume moderate (roughly one request per second as a general guideline).
- [Triangle.js](https://triangle.haelp.dev/): community TypeScript library. Its own disclaimer says it is not officially supported or endorsed by TETR.IO. The Tetra Channel API and standalone engine modules are open to general use, but its main-game API/client functionality requires an official bot account and may change without notice.
- [TETR.IO support policy](https://tetr.io/about/support/): the current support page says new bot-account requests are not being accepted. This makes a TETR.IO live-bot integration an unsuitable dependency or roadmap assumption.
- [Sup3rFire/awesome-tetrio](https://github.com/Sup3rFire/awesome-tetrio): useful discovery index, but last-updated metadata and individual projects should be checked; it is not an authoritative integration or policy source.

**Decision:** if UTetris later supports importing external TETR.IO progress, use only documented public TETRA CHANNEL endpoints, with explicit user consent, conservative caching, clear provenance and no collection of credentials. Treat records as external summary data, not as replay evidence. Do not depend on undocumented main-game endpoints, network protocol reverse engineering, client mods or bot accounts.

### Training, setup and community formats

| Project/resource | Verified use | UTetris assessment |
|---|---|---|
| [knewjade/sfinder-cpp](https://github.com/knewjade/sfinder-cpp) | C++ implementation of Solution Finder; MIT licence. | Strong candidate for offline generation/verification of perfect-clear setup content. It is a C++ tool, so browser integration would need a WASM build or generated content pipeline. |
| [knewjade/tetris-fumen](https://github.com/knewjade/tetris-fumen) | TypeScript/JavaScript-compatible encoder/decoder for community Fumen diagrams; decoder supports v110/v115 and encoder supports v115. | Strong future content-import/export candidate. Validate its board dimensions, piece encoding and spin/garbage metadata against UTetris's own rules before accepting imported puzzles. |
| [Tetris Downstack Puzzle](https://himitsuconfidential.github.io/downstack-practice/) | Browser practice with combo, combo-to-perfect-clear, quad, T-spin double and downstack objectives; includes retry, hint and answer affordances. | Useful product reference for focused drills and feedback. Rebuild the learning experience on UTetris's own simulation and content format rather than embedding an external game. |
| [Tetris Upstack Puzzle](https://himitsuconfidential.github.io/downstack-practice/upstack-practice.html) | Browser-based stack-building practice with round and hole settings. | Possible inspiration for future controlled stacking drills. |

### Recommended adoption sequence

1. **Now:** no external runtime dependency. Keep the current deterministic Sprint/replay architecture and use these repositories as design and algorithm references.
2. **Training content milestone:** prototype Fumen import in an isolated branch using a small, hand-verified corpus. Keep imported content untrusted until parsed, bounded and replay-validated.
3. **Perfect-clear content milestone:** evaluate sfinder-cpp as an offline content-generation tool. Benchmark generation time and verify every generated setup with UTetris's own simulation before publication.
4. **Bot foundation milestone:** define the UTetris bot observation/action contract and benchmark corpus. Compare a simple in-repo heuristic bot with Cold Clear 2 through a protocol adapter; measure decision latency, memory, determinism and iPhone feasibility before choosing an engine.
5. **Optional external progress import:** consider TETRA CHANNEL public records only when profile/progress import is an actual player-requested feature. Do not let external API access delay local replay-based analytics.

No repository has been cloned, no third-party code has been copied, and no dependency has been added by this review.
