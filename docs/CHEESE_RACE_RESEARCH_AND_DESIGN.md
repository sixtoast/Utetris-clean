# Cheese Race research and UTetris 100L design

**Research checked:** 2026-12-23  
**Implementation:** PR [#257](https://github.com/sixtoast/UTetris/pull/257), merged to `main` as `4455beb4bea3840b34a6e9685b58d80f18137ce9`.

## What established sources say

| Source | Findings relevant to practice | Limits |
|---|---|---|
| [Jstris official guide](https://jstris.jezevec10.com/about) | Cheese Race is a single-player downstack mode focused on clearing garbage efficiently. The listed lengths are 10, 18, 100 and infinite lines. | The public guide describes the objective and mode variants, not the complete internal garbage-generation/refill algorithm. |
| [TETRIS-FAQ Cheese guide](https://winternebs.github.io/TETRIS-FAQ/cheese/) | Describes 100L Cheese as clearing 100 lines of cheese with as few pieces as possible. Beginner advice stresses not blocking upcoming holes; intermediate advice recommends using previews to plan several pieces ahead and keeping the stack clean. | Community-authored guidance, not a formal rules specification. Its historical block-count skill bands are not used as UTetris rating thresholds. |
| [Tetris Effect Beginner's Community Guide](https://www.tetriseffect.game/beginners-community-guide/) | Describes clean stacking as maintaining a flat, accommodating stack with few dependencies on a particular piece. Its downstack section emphasises considering what remains after a line clear, not merely the number of lines cleared. | General learning guidance; it does not specify Jstris Cheese rules. |
| [Jstris guide source repository](https://github.com/jezevec10/jstris-guide/blob/master/guide.md) | Independently exposes the same public description of 10L, 18L, 100L and infinite Cheese Race variants. | Still a user-facing mode description, not an engine contract. |

## Product conclusions

1. **100L is an established practice format**, not a UTetris-invented lesson. It belongs alongside the already implemented 10L and 18L short formats.
2. Cheese practice is principally about efficient downstacking: reading garbage holes, preserving access to upcoming holes, making placements that leave useful follow-ups, and using the preview queue to plan ahead.
3. Clean stacking remains a prerequisite. The Tetris Effect guide's emphasis on accommodating stacks and low piece-dependency supports keeping clean stacking in the training progression.
4. A fixed board puzzle can illustrate one recognition problem, but it cannot replace a continuing 100L run with a changing board and piece queue.
5. The cited public material does **not** document the precise refill algorithm used internally by Jstris. UTetris must describe its own implementation honestly rather than claim exact Jstris parity.

## UTetris 100L rules introduced by PR #257

These are explicit UTetris design choices, not claims about Jstris internals:

- The board remains 10 columns by 40 rows; the mode does not attempt to place 100 garbage rows on the board at once.
- A seeded, versioned generator creates a complete sequence of 100 garbage-hole positions.
- The initial field contains 10 rows. Ten rows is the default starting depth; the existing 10L and 18L formats remain separate short challenges.
- When a line containing original-garbage provenance is cleared, that original-garbage row advances the objective and one queued row is inserted from the bottom. A multi-line clear advances and feeds by the corresponding number of rows, capped at the 100-row target.
- A line made only from player-placed blocks does not advance the original-garbage objective and does not feed a replacement row. This preserves the provenance-based counting model already used by UTetris Cheese.
- Garbage provenance moves with the board and is retained for replay verification. Hidden-row top-out is checked after the refill.
- The 100L challenge has its own generator version and replay descriptor. Existing 10L/18L replay descriptors remain unchanged.

## Useful evidence and metrics

The simulation/replay result records elapsed ticks, pieces locked, original garbage rows cleared and original garbage cells cleared. These allow later reporting of time and piece efficiency without inventing skill bands. A future coaching layer should use the actual replay board, queue and placements to explain missed holes, blocked routes and avoidable dependencies; it must not claim a move was optimal unless a separate, validated strategy model supports that claim.

## Validation and limitations

The deterministic 100L implementation is merged in PR #257. CircleCI `test` and `browser-e2e` both passed on its exact main merge commit, `4455beb4bea3840b34a6e9685b58d80f18137ce9`. The subsequent documentation-only PR #258 is also merged; its new main commit is undergoing its own post-merge CircleCI checks.

Current coverage is deliberately distinguished by layer:

- Simulation tests cover deterministic queue generation, provenance-preserving refill, multi-line refill, player-built clears that do not advance progress, refill top-out and completion on the hundredth original-garbage row.
- Browser E2E covers selecting and starting the 100L mode, the bounded initial field, and a deterministic terminal top-out run whose replay is captured and verified.
- The current browser E2E does **not** yet demonstrate a complete successful 100L player run from the normal initial field through the final result screen. The simulation completion test uses a prepared near-complete state; it is not a substitute for that full player journey.
- Manual desktop acceptance and physical iPhone/mobile Safari validation remain outstanding. Automated browser checks do not establish physical-device usability.

The 100L build was unintentionally deployed to Cloudflare Pages production during the PR #257 merge. Production auto-deployment has since been disabled and verified; preview deployments remain enabled. Vercel's free daily deployment rate limit is exceeded. No further production deployment or rollback is claimed.

The implementation is a UTetris-specific deterministic 100L downstack challenge inspired by the established Cheese Race objective. Exact compatibility with Jstris' hidden implementation has not been established.


## Further community research: how players actually practise downstacking

**Additional research checked:** 2026-12-23

| Source | Practice guidance | Product implication and limitation |
|---|---|---|
| [How to Tetris — Mastering Downstacking](https://howtotetris.com/14-mastering-downstacking-bookd/) | Explicitly argues that garbage-hole permutations make fixed, memorisable solutions unsuitable as the main training method. It recommends freestyle adaptation to changing holes, using Cheese modes such as 10L, 18L and 100L, keeping the stack relatively flat and connected, and avoiding placements that leave residue over the next hole. It also discusses continuing downstack combos where the resulting field stays workable. | Strong support for variable live Cheese practice and replay review of the player's own decisions. Its broader competitive advice about T-spins, back-to-back and attack efficiency must not be treated as a requirement for UTetris's current solo Cheese ruleset. |
| [Hard Drop — Anonymous's Downstacking Guide](https://harddrop.com/wiki/Anonymous%27s_Downstacking_Guide) | Recommends deliberately practising efficient downstacking rather than assuming ordinary play is enough. It suggests 10-line dig race practice and building awareness of consecutive garbage holes while avoiding covering future holes. | Supports short, repeatable Cheese attempts as focused practice. The guide is community-authored and its advice is not a formal scoring standard. |
| [Tetris Effect: Connected — Beginner's Community Guide](https://www.tetriseffect.game/beginners-community-guide/) | Advises players to consider what the board looks like after the clear, not only the number of lines cleared; it points to Purify as a dedicated practice mode. | Reinforces post-clear board quality as a coaching explanation. Purify is a different mode and is not evidence that UTetris should copy its rules. |
| [How to Tetris — Downstacking](https://howtotetris.com/downstacking/) and [Downstacking and Combos](https://howtotetris.com/downstacking-and-combos/) | Discusses keeping the stack joined, minimising coverage of future holes, and recognising when the field is too awkward for a clean downstack sequence. | These are strategic heuristics, not deterministic rules. UTetris must show the relevant board/queue evidence and avoid labelling every covered hole or single clear as a mistake. |

### Practice conclusions for UTetris

1. **Do not build a memorisation curriculum for arbitrary garbage patterns.** The number and arrangement of holes, the coloured stack above them and the next-piece queue create too many changing situations. Fixed scenarios may be useful for explaining a narrow concept, but they cannot stand in for adaptable downstack practice.
2. **Make Cheese the core repeatable practice environment.** 10L supports short focused attempts; 18L adds a longer short-format challenge; 100L supports sustained practice. The existing same-seed retry and fresh-seed challenge actions serve different purposes: controlled comparison versus exposure to a new pattern.
3. **Teach decisions through the player's own run.** Useful review questions include: what did the clear leave behind; did the placement obstruct the next visible garbage hole; did the next piece have a reachable clear; and did another reachable landing preserve more immediate options? The last question is only a local comparison, not proof of a strategically superior move.
4. **Do not optimise one simplistic number.** Pieces per garbage row, lines per piece, or number of immediate clears cannot independently grade downstack quality. A choice may deliberately spend pieces to open a later route, preserve a combo, stabilise the field or survive. Any future metric needs a declared objective and compatible challenge context.
5. **Keep strategic guidance conditional.** "Keep the stack connected", "avoid covering the next hole" and "consider the post-clear field" are useful heuristics, but not absolute rules. Coaching should point to the actual board, upcoming pieces and consequences, and explain uncertainty.
6. **No new static downstack puzzle is justified by this research.** The next meaningful work should improve the live Cheese and replay-review learning loop using actual player-generated runs. A dedicated scenario should be added only when it represents a clearly defined, recognised practice objective and has a defensible comparison method.

### Current UTetris coverage against this research

- Live Cheese displays current original-garbage openings and inspects immediate geometric clears, plus bounded two-/three-piece setup witnesses using the actual upcoming pieces.
- Replay review reports the next piece's immediate clear opportunities and compares the actual landing with a deterministic sample of alternative reachable landings for their immediate next-piece clear options.
- These searches are **untimed geometric analyses**. They do not model DAS/ARR timing, lock-delay feasibility, HOLD alternatives or a complete strategic objective. A bounded search finding no witness does not prove no route exists.
- UTetris therefore has useful explanatory evidence, but does not yet have a validated downstack grade, optimal-route solver, or adaptive downstack lesson. The user-facing language must preserve those boundaries.

