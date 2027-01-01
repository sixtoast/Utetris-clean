# FOUR Reference Research

**Reviewed:** 29 December 2026  
**Primary source:** https://four.lol/  
**Repository:** sixtoast/Utetris-clean  
**Purpose:** Preserve FOUR as a long-term reference library for UTetris training, mechanics education and future solo modes. This is a research synthesis, not an implementation specification.

## Scope and review method

Reviewed the FOUR homepage and its complete visible top-level catalogue: 60 topic pages across Openers, Methods, Mid-game, Stacking, Perfect Clears, SRS, Tetris Effect and Misc, plus the About page (61 linked pages in total). The homepage is the catalogue index: https://four.lol/ . Page inventory and findings below cover all of those linked topics. Some pages are explicitly marked as works in progress; some material is visual and depends on diagrams, embedded video or linked Fumen sequences. The text review therefore does not claim to have independently replayed every visual sequence or validated every probability.

FOUR describes itself as a fan-made guide to modern official Guideline Tetris, written by davdav1233 and cosin307, with contributions and source material credited to community players and authors. Its About page says content is all rights reserved and may not be redistributed or adapted without permission. **Do not copy FOUR's prose, diagrams, screenshots, Fumen sequences, videos, or other media into UTetris.** Use the research only to identify concepts, formulate independently authored teaching goals, and design our own canonical tests and visualisations. Seek permission and review terms before any direct reuse. Source: https://four.lol/about/

## Executive findings for UTetris

1. **FOUR is a valuable breadth map.** It covers much more than finesse: opening-bag decisions, T-Spin mechanics, SRS kicks, mid-game stacking, donations, skimming, Tetris timing, 4-Wide, perfect-clear sequences, and Tetris Effect: Connected-specific boss mechanics.
2. **Teach recognition and decisions, not just named templates.** Many pages explain when a shape is useful, what queue conditions it needs, how it can be continued, and how it can be cleaned up. This supports a training system built around board-state recognition, piece-queue reasoning, alternatives, and consequences.
3. **A setup is not a universal best move.** FOUR repeatedly describes dependencies, soft-drop requirements, delayed attacks, awkward cleanup, risky overhangs, and situations where freestyle or a different setup is better. UTetris coaching must show trade-offs and avoid calling a template optimal without a stated objective and evidence.
4. **Separate mechanical legality from strategic quality.** Exact placement, SRS kick selection, T-Spin classification, line-clear/attack outcome, stack quality, queue compatibility, and execution speed are distinct dimensions.
5. **Use the source as a curriculum map, not a porting target.** FOUR assumes modern Guideline behaviour and specific control conventions. UTetris must verify every move, kick, spin classification, line-clear result and input sequence through versioned sim-core and its own handling settings.
6. **Respect content rights.** FOUR's own About page prohibits redistribution and adaptation without permission. No assets, diagrams, Fumen, code, or text were copied.

## Topic synthesis

### 1. Openers and first-bag decisions

FOUR's opener material is organised around early-piece dependencies rather than a single universal opener. Its practical overview compares TKI, DT Cannon, MKO, PCO, C-Spin and Hachispin according to early bag patterns. Dedicated pages also cover BT Cannon, Mr. T-Spin's STD, Albatross, Gamushiro, New DT Cannon, Sailboat, Single Double PC, Triple Triple PC, Black Tea Cannon and Viper.

Key findings:
- TKI is presented as a fast early-I TSD opener, with a relatively low/clean field and freestyle follow-ups. Its strength includes the ability to continue into TSDs or downstack; its follow-up depends on queue and chosen variation.
- DT Cannon is a TSD then TST pattern, commonly selected with early L/S or J/L dependencies. The page highlights quick first-bag execution in its common orientation, but a slower two-bag setup and a large later attack.
- MKO has a possible PC continuation but also T-Spin alternatives; it needs stronger stacking judgement and may otherwise require skimming.
- PCO and Grace System are first-PC approaches with different hold/piece dependencies and published success percentages. Those percentages are source claims for stated assumptions, not universal guarantees.
- Hachispin, Mr. T-Spin's STD, Albatross, BT Cannon and other openers each trade bag coverage, setup speed, soft drops, risk, stack cleanliness and continuation flexibility.
- Several opener pages explicitly recommend switching to freestyle when a prescribed continuation is unavailable. A template should be a starting plan, not a blind commitment.

UTetris application:
- Later create an opener learning path that begins with piece-order recognition and a small set of robust options, not a memorisation dump.
- Show the required early pieces, hold assumptions, setup moves, expected attack/clear, resulting board, continuation branches, failure/escape options and known drawbacks.
- Include a “why not this opener?” comparison for overlapping bag sequences.
- Validate queue coverage with deterministic 7-bag enumeration; report the exact bag/hold assumptions and denominator for every percentage.
- Do not prioritise a large opener catalogue before the player can stack, downstack and understand basic T-Spins.

Pages: https://four.lol/openers/practical-openers/ ; https://four.lol/openers/tki/ ; https://four.lol/openers/hachispin/ ; https://four.lol/openers/mko/ ; https://four.lol/openers/mr-tspin/ ; https://four.lol/openers/albatross/ ; https://four.lol/openers/gamushiro/ ; https://four.lol/openers/new-dt-cannon/ ; https://four.lol/openers/sailboat/ ; https://four.lol/openers/sd-pc/ ; https://four.lol/openers/tt-pc/ ; https://four.lol/openers/black-tea-cannon/ ; https://four.lol/openers/viper/

### 2. Mid-game methods and T-Spin pattern recognition

The Methods catalogue includes T-Spin Triple (TST), Triple Double (TST→TSD), DT Cannon, Fractal, Imperial Cross, Parapet, Kaidan, STMB Cave, STSD, Shachiku Train, Polymer T-Spins, Yoshihiro SD and Anchor Set.

Key findings:
- TST recognition is described through several visual families: notches, two-step stairs, S/Z-assisted shapes, and conversions from existing TSDs. A TST is not automatically the best response to every notch; a TSD or another conversion can leave a better stack.
- Triple Double is a TST→TSD sequence. Its value depends on maintaining Back-to-Back and having a suitable notch/field; its setup is related to TST recognition but has distinct structural requirements.
- Fractals are TSD→TSD patterns and are connected to repeating L/S/J/Z stacking. They are useful when a T is not expected soon.
- Donations temporarily cover holes/columns so a later T-Spin or clear can uncover them. They can preserve clean lines and improve piece efficiency, but can also worsen a stack if used carelessly.
- Parapet and Kaidan are examples of donation techniques with distinct structural purposes: preserving underlying lines versus correcting stack parity.
- STMB Cave uses a floating/air TSD shape around a three-wide gap and can be combined with other structures. The page also describes related Cut Copy and Magic Key concepts.
- STSD produces two TSDs; its base and overhang have explicit structural requirements. The page describes Boomerang recovery, Trinity conversions and double-TST follow-ups.
- Polymer T-Spins groups Iso-, Neo- and Fin-TSDs. These are not interchangeable: kick behaviour, spin classification and cleanup differ. In particular, the page distinguishes a Neo-TSD mini classification from a regular TSD and discusses Fin-TSD cleanup.
- Yoshihiro SD and Anchor Set are niche/legacy or situational patterns, not beginner priorities. Anchor Set can preserve B2B without a soft drop in some contexts but commits the player to a longer Tetris follow-up.

UTetris application:
- Build a visual recognition curriculum from common shapes to conversions and donations.
- For each technique, teach: prerequisite board pattern, queue dependencies, placement order, kick/rotation requirement, resulting line clears, cleanup, failure modes and a simpler alternative.
- Build “same board, different plan” drills where the player compares TSD/TST/skimming/downstack options and sees the resulting board rather than being told one template name.
- Store all lesson examples as UTetris-authored deterministic fixtures. Re-execute each fixture through sim-core and assert exact final cells, spin classification, lines cleared, B2B state and residue.
- Keep uncommon patterns as optional advanced lessons.

Pages: https://four.lol/methods/tspin-triple/ ; https://four.lol/methods/triple-double/ ; https://four.lol/methods/dt-cannon/ ; https://four.lol/methods/fractal/ ; https://four.lol/methods/imperial-cross/ ; https://four.lol/methods/parapet/ ; https://four.lol/methods/kaidan/ ; https://four.lol/methods/stmb/ ; https://four.lol/methods/stsd/ ; https://four.lol/methods/shachiku-train/ ; https://four.lol/methods/polymer-tspin/ ; https://four.lol/methods/yoshihiro/ ; https://four.lol/methods/anchor-set/

### 3. Finesse and situational finesse

FOUR's main Finesse page describes a conventional 2-step movement model. It gives general principles for using wall charge/DAS and a corrective tap, choosing rotation order when leaving a gap beside a wall, and selecting rotation direction relative to the desired final position. It then gives per-piece horizontal and vertical routes for O, T/J/L, S/Z and I pieces. It explicitly encourages practising interactively rather than memorising a large table in one sitting, and points to Tetresse and Jstris finesse-fault practice.

The separate Situational Finesse page describes alternate-orientation routes for vertical S and I placements. It labels the topic miscellaneous and says it is theoretical. This is not a validated general-purpose route set.

Critical applicability:
- The route tables assume a specific SRS and DAS/wall-charge handling model. They are not directly portable to UTetris.
- UTetris source audit already recorded in FINESSE_GUIDE_RESEARCH.md: 240 simulation ticks/second; fresh horizontal key-down moves immediately; DAS 40 ticks (~166.7 ms); ARR 8 ticks (~33.3 ms); releasing the active direction while the opposite remains held starts a fresh DAS interval without immediate movement. This differs from zero-ARR wall movement assumptions.
- FOUR's common 2-step framing and route tables should be treated as a hypothesis to compare against a declared UTetris input-cost model, not as proof that every route is minimal in UTetris.
- Its interactive practice recommendation aligns with the UTetris decision to separate exact placement, repeatable taught technique and proven minimum-input finesse.

UTetris application:
- Keep current Lessons 01–02 described as guided exact-placement examples, not optimal finesse.
- After exact-head validation, extend foundational placements across all seven pieces and useful target offsets using canonical simulation.
- Later add wall charge/tap-back, orientation-specific routes, and situational routes only when exhaustive bounded search or a transparent route comparison supports them under UTetris's exact handling contract.
- Trainer feedback should distinguish wrong target, correct target via a different route, taught-route consistency, and proven non-minimal input sequence.
- Consider an optional finesse-fault mode that records unnecessary or avoidable inputs without punishing a player for reaching the correct target.

Pages: https://four.lol/mid-game/finesse/ ; https://four.lol/mid-game/situational-finesse/

### 4. Stacking, Tetris timing, and combos

FOUR's Stacking section covers LST Stacking, Tetris counting, ST Stacking and 4-Wide.

Key findings:
- LST repeats L/S-based structures around TSDs and is presented as a practical method for both versus and Ultra. It has a denser structure and higher efficiency ceiling than ST stacking, but needs queue awareness and adaptation.
- ST stacking repeats S/Z props and is presented mainly as an Ultra training pattern. It trains preview use and efficient stacking, but the site says the method itself is not suited to multiplayer because accumulated lines are not cleared quickly.
- The Tetris page teaches “counting to four”: recognising when a small number of pieces can complete an existing well rather than building a Tetris from an empty field. It also covers combinations such as T-Spin Singles with O/L pieces to clean up and progress toward a Tetris.
- 4-Wide leaves a four-column channel with residual blocks and chains single-line clears into combos. The page compares centre and side variants, discusses opening and subsequent-bag construction, and notes alternative residual counts. It says six-residual has high combo potential, while four-residual is harder and commonly associated with bots.
- The page's attack-efficiency numbers are tied to specific modern Guideline versus settings. They must not be applied to UTetris unless our garbage/attack table matches.

UTetris application:
- Add preview/lookahead exercises that ask the player to plan a small number of pieces ahead, beginning with safe “count to four” decisions and simple parity/flat-stack preservation.
- LST/ST and 4-Wide should be optional advanced modes or guided drills, not foundational requirements.
- Use these techniques to inform later bot difficulty profiles and pattern-recognition challenges.
- If implementing combo modes, declare the attack table and garbage ruleset. Never import the source's attack values as constants without ruleset verification.

Pages: https://four.lol/stacking/lst/ ; https://four.lol/stacking/tetris/ ; https://four.lol/stacking/st/ ; https://four.lol/stacking/4-wide/ ; https://four.lol/misc/all-6-residuals/

### 5. Perfect clears and multi-bag planning

The Perfect Clears section covers PCO, Grace System, ILSZ, second through seventh PC patterns, DPC, and Sakana's TSD→PC patterns.

Key findings:
- A 4-height PC consumes 10 minos; because a 7-bag contains seven pieces, consecutive 4-height PCs create leftovers that must be tracked across bags and hold.
- FOUR organises later PC patterns by the number of the PC in a chain, leftover pieces, hold state and current/next bag. This is a strong example of curriculum progression from first PC into multi-bag planning.
- It distinguishes patterns that are 100% under stated assumptions from probabilistic coverage. Some tables are intentionally not comprehensive and point to external solvers/guides for broader coverage.
- DPC describes a repeated 8-height PC→TSD→PC cycle under specific piece/hold conditions; its success rates depend on exact pattern coverage.
- The pages explicitly show trade-offs between ease of memorisation, coverage percentage, piece-order dependencies and follow-up quality.

UTetris application:
- A later PC trainer should be generated from a deterministic bag/hold state and use a solver or enumerator to validate all claimed solutions.
- Expose coverage honestly: number of queues tested, number solved, hold assumptions, bag boundaries, and whether a pattern set is exhaustive.
- Teach first PC before second/third PC chains. Do not dump advanced consecutive-PC tables on beginners.
- Preserve alternative solutions when they lead to different residues or extra T-Spins; the “clear” is not the only strategic outcome.

Pages: https://four.lol/perfect-clears/opener/ ; https://four.lol/perfect-clears/grace-system/ ; https://four.lol/perfect-clears/ILSZ/ ; https://four.lol/perfect-clears/2nd/ ; https://four.lol/perfect-clears/3rd/ ; https://four.lol/perfect-clears/4th/ ; https://four.lol/perfect-clears/5th/ ; https://four.lol/perfect-clears/6th/ ; https://four.lol/perfect-clears/7th/ ; https://four.lol/perfect-clears/dpc/ ; https://four.lol/perfect-clears/sakanas-tsd-pc/

### 6. SRS, kicks and spin recognition

FOUR's SRS section includes a kick overview, T-Spin detection, and per-piece kick demonstrations for T, J, L, S, Z and I.

Key findings:
- The kick overview explains the ordered test sequence: try the normal rotation, then test alternate offsets in order; accept the first collision-free candidate; if none succeeds, rotation fails.
- The piece-specific pages demonstrate that kicks are directional and piece-specific. Some routes are common in actual play; others are uncommon or easy to forget.
- T has special classification interactions. The page describes the three-corner condition, the facing-corner distinction between full spins and minis, and exceptions for specific final kick tests. Exact rules vary between game implementations and must be checked against UTetris's own T-Spin detection.
- I kicks are described as particularly unintuitive and clockwise/counter-clockwise sequences are not symmetric. The S/Z pages are marked work in progress.
- Several kick examples are linked to downstacking, correcting misdrops, creating overhangs, and specific TSD/TST techniques. This connects SRS knowledge to broader board play rather than treating kicks as isolated trivia.

UTetris application:
- Build an interactive SRS lesson later that shows start pose, attempted rotation, each failed kick candidate, the accepted candidate and final pose. Use the actual canonical kick table and test order.
- Add tests for all rotation transitions and relevant wall/floor/stack collision cases, with explicit piece and rotation-state fixtures.
- Add a separate T-Spin detection lesson that exposes the rule checks and exceptions in plain language. Verify it against sim-core's actual classification, not FOUR's wording alone.
- Use kick demonstrations in recovery/downstack lessons as well as T-Spin lessons.
- Mark external diagrams as references only; create original UTetris visuals from engine data.

Pages: https://four.lol/srs/kicks-overview/ ; https://four.lol/srs/t-spin/ ; https://four.lol/srs/t-kicks/ ; https://four.lol/srs/j-kicks/ ; https://four.lol/srs/l-kicks/ ; https://four.lol/srs/s-kicks/ ; https://four.lol/srs/z-kicks/ ; https://four.lol/srs/i-kicks/



### 7. Puyo Puyo Tetris-specific notes and tools

FOUR's Puyo Puyo Tetris page is a separate ruleset reference, not standard Guideline Tetris. It records Tetris-vs-Puyo attack-gauge conversion, nuisance-Puyo thresholds, combo/attack batching, garbage insertion behaviour, Puzzle League progression/rating labels, and PC-version notes. It also lists community tools for replay extraction, board/queue editing, next-piece visualisation, scoring and training bots such as Cold Clear and Zetris.

UTetris application:
- Do not import its attack tables, garbage conversion, hole-change probabilities, rank labels or VSync advice into UTetris core; these are Puyo Puyo Tetris/version/platform-specific and may be dated.
- The useful general product pattern is the ecosystem around a game: replay tooling, editable deterministic practice positions, queue visualisers, score analysis and bots. UTetris already has replay capture/review and bot research; the page reinforces those as future player tools, not as dependencies to copy.
- If UTetris ever adds a Puyo-like crossover or a special garbage mode, specify it as an isolated ruleset with its own engine tests, attack table and replay version.

Page: https://four.lol/mid-game/puyo-puyo-tetris/

### 8. Tetris Effect: Connected-specific material

The site also includes Tetris Effect All Clear Mode solutions and a long boss-abilities guide for Tetris Effect: Connected. The latter documents boss-specific and area-shared attacks, their effects on the player's board/pieces, and suggested survival responses. Examples include altered fields, hold restrictions, unusual/unstable pieces, and other mode-specific effects.

This material is **not a Guideline Tetris rules reference**. It may be useful much later if UTetris explores a distinct solo challenge mode with changing rules or boss-like modifiers, but it must not influence the core engine or standard Sprint without a separately specified ruleset. Any inspiration must be implemented as original UTetris mechanics and tested as a separate mode.

Pages: https://four.lol/tetris-effect/all-clear/ ; https://four.lol/tetris-effect/boss-abilities/

### 9. Miscellaneous and experimental topics

The Misc catalogue includes 4-Wide 6-residual patterns and situational finesse alongside niche opener/method material already catalogued above. The 6-residual page references a high-combo example and external base data. Situational finesse is theoretical and explicitly not recommended for beginners. Sailboat, Single Double PC, Triple Triple PC, Black Tea Cannon, Sakana's TSD→PC and Viper are also marked miscellaneous or not beginner priorities on their pages.

UTetris application:
- Keep these as research references and advanced optional content.
- Do not make an advanced technique a mandatory skill gate unless player evidence demonstrates its value.
- Clearly label theoretical, work-in-progress, niche, mode-specific and ruleset-dependent material.

## Full top-level catalogue reviewed

The following is the visible FOUR homepage catalogue (60 topic pages; PCO is cross-listed under Openers and Perfect Clears). This inventory is retained so future UTetris work can locate the relevant source without re-discovering the site.

- **Openers:** Practical Tetris Openers; TKI; DT Cannon; Perfect Clear Opener; Hachispin; MKO; C-Spin; BT Cannon; Mr. T-Spin's STD; Albatross.
- **Methods:** T-Spin Triple; Triple Double; DT Cannon; Fractal; Imperial Cross; Parapet; Kaidan; STMB Cave; STSD; Shachiku Train; Polymer T-Spins; Yoshihiro SD; Anchor Set.
- **Mid-game:** Finesse; Donation; Puyo Puyo Tetris notes; Skimming.
- **Stacking:** LST Stacking; Tetris; ST Stacking; 4-Wide.
- **Perfect Clears:** PCO; Grace System; 2nd PC; DPC; 7th PC; ILSZ; 4th PC; 3rd PC; 5th PC; 6th PC.
- **SRS:** Kicks Overview; T-Spin; T Kicks; J Kicks; L Kicks; S Kicks; Z Kicks; I Kicks.
- **Tetris Effect:** All Clear Mode Solutions; Boss Abilities.
- **Misc:** Gamushiro Stacking; New DT Cannon; Sailboat; Single Double PC; Triple Triple PC; Black Tea Cannon; 4-Wide 6-Residual Patterns; Situational Finesse; Sakana's TSD→PC; Viper.
- **About:** Website authorship, attribution and content-rights statement.

## Research quality, caveats and limitations

- FOUR's About page states the website is fan-made, focused on modern official Guideline Tetris, and reserves all rights to its content. Treat it as a community-authored technical guide, not an official Tetris rules authority.
- The homepage/footer shows a 2018–2022 copyright range. Pages were accessible during this review, but the date range means freshness should not be assumed. Re-check source pages before relying on a detail for implementation.
- Some pages are marked work in progress (notably S/Z/I kick pages) or theoretical (situational finesse). These are not complete specifications.
- Many examples are diagrams, Fumen, videos or external links. The text-only web review cannot establish that every visual sequence was independently replayed or every percentage independently recomputed.
- Opener and PC percentages are conditional on exact queue, hold and ruleset assumptions. Do not copy percentages into UTetris without independently enumerating the same state space and documenting the denominator.
- FOUR describes modern Guideline strategies, not UTetris-specific handling. Its DAS/wall-charge, rotation, spin detection, attack and line-clear timing assumptions must be reconciled with the UTetris ruleset.
- This review is a structured paraphrase and index. No FOUR text, images, diagrams, code, Fumen, videos or assets were copied into the repository.

## Recommended UTetris priority mapping

| Priority | Research-informed application | Gate |
|---|---|---|
| Current | Finish validating isolated Finesse Foundations lessons on exact branch head | Focused unit test, build and keyboard/touch E2E |
| After current gate | Seven-piece open-field placement set; then wall/tap-back and route comparison under UTetris handling | Canonical sim-core fixtures and explicit input-cost model |
| Existing earlier priority | Complete Downstack coaching to its documented acceptance standard | Real-player replay evidence, human review and device validation remain outstanding |
| Later core training | SRS kick visualiser and T-Spin classification lesson | Canonical kick/spin tests and original engine-derived visuals |
| Later training | Stacking, Tetris counting, donation and skimming decision drills | Board/queue fixtures and outcome comparisons |
| Later strategy | TKI/DT/PCO opener recognition, then advanced opener branches | Exhaustive queue/hold coverage and honest success rates |
| Advanced solo modes | LST/ST/4-Wide, PC chains, TST/TD puzzles, optional challenge modifiers | Separate ruleset where needed; avoid delaying core playability |

## Source register

Primary source and catalogue:
- FOUR homepage: https://four.lol/
- FOUR About / authorship / rights: https://four.lol/about/

The topic-specific source URLs are listed under each section above. Those pages should be re-opened when a concrete mechanic or curriculum feature is being implemented, and findings should be verified against current UTetris source and tests.
