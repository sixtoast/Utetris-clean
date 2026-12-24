# Web Client Browser Validation Plan

**Scope:** UT-010 local-only Sprint web client  
**Baseline:** `main` at PR #90 merge commit `edb001fe64b99f7941e7379212e06c05a03c4b3a`  
**Status:** 17-test Chromium suite passes on PR #90 merge commit; responsive, pointer lifecycle, visibility, live Sprint-to-baseline and both Hold Swap drill outcomes are covered  
**Date:** 2026-12-20

## Validation boundary

The baseline CircleCI job runs `npm test` and `npm run build`. Those checks do not launch a browser. The separate Playwright Chromium E2E pilot reports success on exact PR #70 head `31769de14090af583e2b0546c92885c229a6fbb1` (both `ci/circleci: test` and `ci/circleci: browser-e2e`). The Node tests cover deterministic simulation and pure web modules; only the Playwright job exercises rendered browser interaction. The PR #70 merge commit `df59227e649ad988fe4375b0058e1047c5f60ef2`, PR #72 merge commit `20a1fa6cf73c7b106cce67152bbbc2cbe91e3f8a`, and PR #76 merge commit `53ea2817a083285bad17871a9c8f6ee3c239f374` all report successful Node/build and Chromium E2E CircleCI checks.

The Playwright suite is genuine Chromium browser E2E coverage, but it is not a substitute for manual desktop, mobile Safari/touch, accessibility or real-device acceptance.

## Browser test matrix

| ID | Area | Procedure | Expected result |
|---|---|---|---|
| WEB-001 | Initial load | Open the built app in a clean browser profile. | App renders without uncaught errors; board, objective, timer, controls and profile summary are visible. |
| WEB-002 | Start / pause | Start with the button; press Escape to pause and resume. | Status and overlay reflect each state; elapsed simulation time stops while paused. |
| WEB-003 | Keyboard movement | Use left/right, soft drop, Z/X, Space and C during a run. | Inputs map to the documented controls; browser scrolling is prevented only for game keys. |
| WEB-004 | Focus safety | Focus the profile name field and replay file input; type keys including Space, Enter and Escape. | Text/file controls remain usable; their keystrokes do not trigger gameplay. Escape closes the profile menu where appropriate. |
| WEB-005 | Touch controls | On a coarse-pointer/touch device, press and hold left/right and soft drop; tap rotate, hold and drop. | Pointer controls respond; releasing/cancelling a pointer clears held movement; soft drop respects its minimum tap interval. |
| WEB-006 | Restart | Restart an active run and cancel/accept the confirmation. | Cancel preserves the run; accept starts a fresh run and clears prior held input. |
| WEB-007 | Profile persistence | Change player name and avatar, reload the page. | Normalised name and selected avatar persist locally. |
| WEB-008 | Progress persistence | Complete or top out a run, reload and reopen profile. | Run totals, recent results and personal best persist and display consistently. |
| WEB-009 | Reset cancellation | Open profile, choose reset and cancel the confirmation. | No progress, personal best, name or avatar changes. |
| WEB-010 | Reset acceptance | With no active run, accept reset and reopen profile. | Run history, totals and personal best clear; name and avatar remain unchanged. |
| WEB-011 | Reset during active/paused run | Attempt reset during active play and while paused. | Reset is blocked; stored progress and personal best remain unchanged. |
| WEB-012 | Replay import | Import a valid replay, an invalid JSON file and a file over the size limit. | Valid replay is verified and inspectable; invalid/oversized files produce a clear status without breaking the page. |
| WEB-013 | Replay playback | Play, pause, step, reset and scrub a verified replay. | Board and tick position stay in sync; stepping is unavailable during continuous playback. |
| WEB-014 | Accessibility | Navigate all controls using keyboard only; inspect focus indicators, labels, live status and reduced viewport. | Controls are reachable and named; focus is visible; status updates are announced; no essential action requires pointer input. |
| WEB-015 | Responsive layout | Check 320px, 375px, tablet and desktop widths, portrait and landscape. | No clipped critical controls or horizontal page overflow; playfield remains usable. |
| WEB-016 | Runtime resilience | Reload during a run; test storage unavailable/private mode; switch tab and return. | No corrupt progress; app handles storage errors; active run pauses on hidden document. |

## Execution record

Record browser/version, OS/device, date, test ID, pass/fail, and a concise note for every failed or skipped case. Do not store personal profile data or replay contents in the report.

| Environment | Result | Evidence |
|---|---|---|
| Automated Node tests + Vite build (CircleCI) | Passed on baseline commit | GitHub combined status for `aee529b2c49ea58dacc263c64f0f2bae7e08ffdf` |
| Desktop browser manual matrix | Not run | Requires a browser session with the app served locally or a controlled preview |
| Mobile Safari / touch | Not run | Requires a physical iPhone/iPad or Safari test environment |
| Automated browser E2E | Ten-test Chromium suite passed on PR #76 merge commit `53ea2817a083285bad17871a9c8f6ee3c239f374` | Includes the nine-test baseline plus no-overflow/playfield-visibility checks at 375px phone, 768px tablet, 1280px desktop and 844×390 landscape. |

## Acceptance gate

UT-010 remains in progress until:
1. WEB-001 through WEB-016 have recorded outcomes; device-only cases may be explicitly marked blocked with the device limitation.
2. Automated browser tests cover the highest-risk flows (start/pause, keyboard focus isolation, profile persistence, reset confirmation/retention, replay import/playback).
3. A committed dependency lockfile exists and CircleCI passes on the exact PR head and subsequent merge commit.
4. Keyboard accessibility and mobile Safari/touch have been checked on real target environments.

Playwright 1.66.0 is selected for the limited Chromium pilot. Do not add additional browser engines, hosted browser providers or accessibility packages until the pilot's runtime, stability and CircleCI resource use have been measured.

## Automated Chromium pilot

- Added Playwright 1.66.0 tests in `apps/web/e2e/sprint.spec.ts` and a pinned Playwright Docker image `mcr.microsoft.com/playwright:v1.66.0-noble` for CircleCI.
- The pilot covers the highest-risk parts of WEB-002, WEB-004, WEB-007, WEB-009, WEB-010, WEB-011, WEB-012 and WEB-013. Replay import uses the independent 40-line golden fixture, converted to the canonical replay envelope with the exact current CI build ID.
- CI is configured for one Playwright worker on CircleCI's medium Docker resource class. The official Playwright CircleCI guidance uses this medium tier; the job is restricted to `main` and `web/*` branches to avoid running browser tests on unrelated branches.
- The genuine generated lockfile is committed as root `package-lock.json`; lockfile version 3 declares `@playwright/test@1.66.0` and `vite@8.4.4`. Both CircleCI jobs now use `npm ci --no-audit --no-fund`; temporary lockfile generation and artifact upload steps have been removed. The lockfile came from `package-lock 2.json` on `test/circleci-lockfile-artifact` and was committed in `b37b2d97b19454f93600be9bd1419359711af0d3`.
- This is Chromium automation only. Desktop manual checks, mobile Safari/touch, and the remaining responsive/accessibility/runtime cases still require execution in their target environments. Do not mark WEB-001–WEB-016 complete until recorded evidence exists.


## CI provider policy

CircleCI is the only configured CI provider. The legacy GitHub Actions workflow was removed because it still triggered on package.json and sim-core changes despite the exhausted Actions budget. Do not use GitHub Actions as a fallback or validation gate.


### First browser run: Escape focus regression

The initial Chromium execution produced six passing tests and one failure in WEB-002. The failure was reproducible from the test output: after clicking START SPRINT, the start button retained focus; its keydown handler stopped propagation for every key, so Escape never reached the window-level pause handler. The app remained RUNNING. The handler now stops propagation only for Enter and Space (the native button activation keys), allowing Escape to reach the game handler. The E2E test explicitly asserts that the start button retains focus before sending Escape. The corrected seven-test suite passed on the final PR #70 head and its merge commit.


## PR #70 merge-commit validation — 2026-12-20

- [x] PR #70 merged to `main` at `df59227e649ad988fe4375b0058e1047c5f60ef2`.
- [x] CircleCI `ci/circleci: test = success` on the exact merge commit.
- [x] CircleCI `ci/circleci: browser-e2e = success` on the exact merge commit; the seven-test Chromium suite is green.
- Manual desktop validation, mobile Safari/touch, keyboard-only accessibility review, and the remaining responsive/runtime matrix are still outstanding. Chromium CI does not establish those results.


## PR #72 narrow-viewport and accessible-control smoke tests

- Added a 320px viewport check for the accessible names and visibility of all seven touch controls, the local profile control and the live run status.
- Added a separate 320px layout check for document/body horizontal overflow and playfield visibility.
- These are Chromium smoke tests only. They do not establish keyboard-only accessibility, WCAG conformance, touch behaviour on a physical device, or Safari compatibility.
- First PR #72 browser run: eight of nine tests passed. The accessible-control test failed only when querying the profile `<summary>` as a button; Playwright did not expose that native summary as `role=button` in this browser context. The application already provides `aria-label="Open local player profile"` on the summary. The test now locates `summary.profile-chip` and independently asserts visibility and its computed accessible name, rather than imposing an incorrect role assumption.
- The 320px horizontal-overflow test passed in that run. The seven existing browser tests also passed. The next run exposed a second test-only locator ambiguity: the page has two legitimate `role=status` elements (`#run-status` and `#replay-import-status`). The assertion now targets `#run-status` explicitly. The corrected nine-test suite subsequently passed on PR #72's exact head and merge commit; both CircleCI jobs passed on merge SHA `20a1fa6cf73c7b106cce67152bbbc2cbe91e3f8a`.


**Current status update — 2026-12-20:** PR #72 is merged at `20a1fa6cf73c7b106cce67152bbbc2cbe91e3f8a`; both CircleCI jobs (`ci/circleci: test` and `ci/circleci: browser-e2e`) passed on that exact merge commit. The nine-test Chromium suite includes 320px accessible-control and overflow smoke tests. This is not a full accessibility, responsive, touch or Safari acceptance result.


## PR #76 responsive viewport smoke coverage — merged and validated

- Added a Chromium check for 375px phone, 768px tablet, 1280px desktop and 844×390 landscape viewports.
- At each size, the test checks document/body horizontal overflow and confirms the playfield remains visible.
- PR #76 exact head `aa19e3aa65ecd396ddba7f1e90f744cf0b4208a8` passed both CircleCI jobs: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- PR #76 was squash-merged to `main` at `53ea2817a083285bad17871a9c8f6ee3c239f374`; both CircleCI jobs independently passed on that exact merge commit.
- The resulting Chromium suite has ten tests. This is layout smoke coverage only; it does not validate visual quality, all intermediate widths, keyboard accessibility, physical touch, mobile Safari, or landscape interaction ergonomics.


## PR #78 — hidden-document runtime resilience smoke test

- Added a Chromium E2E case that simulates the document becoming hidden during an active Sprint and verifies the run pauses, the timer remains stable, and returning visibility does not silently resume play.
- The test then resumes explicitly through the existing start control.
- This validates the page visibility handler in Chromium; it does not test real operating-system backgrounding, mobile Safari, storage-denied/private mode, or reload recovery.
- Exact-head and post-merge CircleCI results are pending. No pass is claimed until both configured jobs report success on the relevant SHAs.


## PR #78 hidden-document resilience — merged and validated (2026-12-20)

- PR #78 merge commit: `7735ad2cbc703a16f7c8f79e7bf087dcab77f6b0`.
- CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both report success on this exact merge SHA.
- The added Chromium case simulates the document becoming hidden during an active Sprint, verifies PAUSED and a stable timer, then verifies visibility restoration does not auto-resume.
- This is simulated page visibility in Chromium, not real device backgrounding or mobile Safari. Storage-denied/private mode and reload recovery remain untested.


## PR #80 — pointer cancellation and lost pointer capture

- Added two Chromium E2E cases to the existing Playwright suite (14 tests total): a held horizontal control must stop moving the active piece after synthetic `pointercancel`, and after synthetic `lostpointercapture`.
- Both cases verify that the piece moves while the control is held, then remains at a stable board position after the release event.
- To make the synthetic event path deterministic, the tests stub the element's `setPointerCapture`; they do not exercise browser-generated pointer capture/loss or physical touch hardware.
- PR #80 head `acc6c33a8c18bd85c745dfa3aac1c543be85ebec` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`. PR #80 was squash-merged at `ea5297b526221f86c7b68b983c597af173163f7d`; both jobs also passed on that exact merge commit.
- This is automated Chromium regression coverage only. Physical touch, mobile Safari, real browser pointer-capture behaviour, manual desktop review and full keyboard accessibility remain unverified.


## PR #82 — fully visible piece baseline

- Added a guard to both pointer-release tests: wait until exactly four active board cells are visible before recording the piece's horizontal position.
- This prevents spawn-height visibility changes from being misread as movement after `pointercancel` or `lostpointercapture`.
- PR #82 merged at `009297dad695f45c2a3e69075658bbf81067824b`; CircleCI Node tests and Chromium browser E2E both passed on that exact merge commit.
- The suite contains 14 Chromium tests. The pointer lifecycle cases use synthetic pointer events and stub `setPointerCapture`; they are not physical-device touch tests and do not validate native pointer-capture delivery.
- Still outstanding: manual desktop visual/accessibility review, keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.

## Sprint Foundations replay-verification integration coverage

- The production finish path and the new integration test share `verifySprintFoundationsReplay`, which executes the captured replay against the exact simulation build, derives replay analytics and only then records the lesson outcome.
- The Node integration test uses the independently derived complete 40-line golden replay and checks the 40-line terminal result, analytics and baseline round-trip.
- Negative cases reject a mismatched expected result and a replay that has not reached a terminal state.
- This is Node-level integration coverage of the shared verification/recording path. It does not simulate a user completing a full live 40-line game in Chromium; that browser scenario remains outstanding.

## Live Sprint completion and baseline persistence E2E — merged and validated

- Added a Chromium test that starts the actual Sprint through the UI, seeds it with the independent golden fixture and schedules that fixture's canonical actions into the normal pending-input queue at their specified simulation ticks.
- The app's ordinary frame loop advances the live simulation, captures the terminal replay and runs the production verification-to-baseline path. The test asserts the 40-line completion, 100-piece result, baseline feedback, persisted baseline and local run history.
- The deterministic input seam is compiled only under Vite `--mode e2e`; ordinary development/production mode defines it as disabled. The test does not inject a terminal state or use replay-import playback.
- PR #86 head `c82c62bd9d98e22bf4915df071e6e77e3f731039` passed both CircleCI jobs. Merge commit `4c9299dfe214687e407cb6a2670c4d5e584105cc` also passed both jobs.
- This is deterministic browser integration coverage of the live run lifecycle, not human-speed keyboard input, manual usability, physical touch or mobile Safari validation. The E2E-only input seam is disabled in normal development/production builds.


## PR #86 — final live Sprint baseline validation

- PR #86 adds the fifteenth Chromium test: a seeded live 40-line Sprint started through the actual UI, advanced by the normal browser frame loop, then verified from its captured replay before the first Sprint Foundations baseline and local run history are persisted.
- The test uses the independent golden fixture's seed and tick-indexed canonical actions. It does not inject a terminal state or use replay-import playback.
- The deterministic input seam is compiled only in Vite `e2e` mode; normal development/production builds disable it.
- PR #86 head `c82c62bd9d98e22bf4915df071e6e77e3f731039`: CircleCI Node/build and Chromium E2E both passed.
- PR #86 merge `4c9299dfe214687e407cb6a2670c4d5e584105cc`: both CircleCI jobs passed on the exact merge commit.
- Remaining: human-speed keyboard and manual usability, physical touch/mobile Safari, manual desktop and keyboard-only accessibility, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #88 — replay-backed Hold Swap drill

- The replay inspector now includes a focused Hold Swap objective. Passing requires at least one HOLD transition confirmed by deterministic replay execution; a complete 40-line run is not required. A supplied expected result, when present, is checked separately.
- The shared replay inspection walks the simulation once and checks the before/after state around hold-input ticks. It does not count a HOLD input alone as success; it requires the hold-used flag to change, the prior active piece to occupy the hold slot and the run to remain active.
- On success, the drill identifies the stored piece and the newly active piece. If an imported replay contains no successful swap, it gives explicit instructions to retry. Partial replays can demonstrate a confirmed transition; when no expected result is supplied, the UI explicitly states that the terminal run outcome was not independently checked.
- Unit coverage includes successful, absent and repeated hold inputs. Chromium coverage asserts both no-swap guidance on the independently verified golden replay and the successful drill state using a one-tick partial replay.
- PR #88 head `95dc483eefbd9ce837c6bbc1a0df366a0fc84ee4`: both CircleCI jobs passed. Merge `cd60854676521076bb6c5c0f1b455f84571ef3aa`: both jobs passed on the exact merge SHA.
- PR #90 adds browser coverage for the successful swap outcome using a one-tick partial replay with no supplied expected result. The test verifies the UI clearly distinguishes replay execution from independent expected-result matching.
- Remaining manual/device acceptance gaps are unchanged: manual desktop and keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #90 — successful Hold Swap drill browser validation

- Added a Chromium E2E case that first imports the independent golden replay to obtain the current simulation build ID, then imports a one-tick partial replay containing a HOLD action.
- The test asserts the replay is executed against the current build, the drill passes because the canonical state shows a successful hold transition, and the feedback explicitly says no expected terminal result was supplied.
- This complements the existing golden-replay no-swap guidance case. The two tests cover both outcomes without claiming that a partial replay has an independently verified terminal result.
- PR #90 head `24d8306e4b812ab1092eac20efec10bdb257eea2`: both CircleCI jobs passed. Merge `edb001fe64b99f7941e7379212e06c05a03c4b3a`: both post-merge jobs passed on the exact merge SHA.
- The Chromium suite now contains 17 tests. Manual desktop/accessibility, human-speed keyboard, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.


## PR #96 — Rotation and Placement drill E2E

- The Rotation Fundamentals objective now requires two linked facts from deterministic replay execution: a non-O active piece changes orientation after a rotation, and that same piece is subsequently locked before HOLD or another piece replaces it.
- Success feedback identifies the rotation tick, piece, direction, orientation transition and lock tick. A rotation-only replay remains NOT YET and explains that orientation change alone is insufficient.
- Chromium E2E covers the successful rotated-piece lock and the rotation-only retry path; prior rotation tests were updated to assert the stronger requirement.
- PR #96 head `547010a7749444670d186471869a7946057ed413`: CircleCI Node/build and browser-E2E both passed. Merge commit `602559a497dbf7c3fc82d90e37a4b4168565c675`: both post-merge CircleCI jobs passed on the exact merge SHA.
- These cases use imported deterministic replay fixtures. They do not validate human-speed keyboard usability or physical-device input. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.


## PR #97 — replay-backed Line Clear drill

- Added `inspectReplayLineClears`, which walks deterministic playback tick by tick. It records evidence only when `piecesLocked` increases and `linesCleared` increases on the same tick; a hard-drop input or lock without a row clear cannot pass.
- The replay inspector now presents Line Clear Fundamentals. Success feedback identifies the clearing piece, lock step, number of lines added and cumulative line total. No-clear replays receive retry guidance.
- The UI separately discloses whether a supplied expected terminal result was verified; replay execution without an expected result is not described as full terminal-result verification.
- Unit tests cover positive evidence from the independent 40-line golden replay and a negative lock-without-clear replay.
- Chromium E2E covers both a golden replay that confirms line-clear evidence and a one-tick hard-drop replay that locks without clearing a line.
- PR #97 head `10351ea72610402deb439f7582e4cba271565f59`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed. Merge commit `1cba2ce40d2d33cfd75b6c7fe6974880e67c9109`: both post-merge checks passed on the exact merge SHA.
- Chromium suite count is 21 tests after the two new cases. These imported-replay tests do not validate human-speed input or physical-device behaviour.
- Remaining: manual desktop and keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #98 — Multi-line Clear drill browser validation

- Added `inspectReplayMultiLineClears`, which reuses line-clear replay inspection and filters for evidence where a single piece lock clears at least two rows.
- Multi-line Clear Fundamentals reports the piece, replay step, rows cleared in one placement and cumulative line total. A single-line clear or a lock without a line clear remains NOT YET.
- Unit coverage uses the independent 40-line golden replay and a negative lock-without-clear case. Chromium E2E covers both the positive golden replay and a no-clear replay.
- PR #98 exact head `9285f4589db58a67c84f997f32927e097947b1b9`: CircleCI Node/build and browser-E2E both passed. Merge commit `a5670b39e3d2fd4f915c94da8b7ea82817243e11` is on `main`; both post-merge CircleCI checks passed on that exact SHA.
- The suite contains 23 Chromium E2E tests after these two additions. The cases use imported deterministic replay fixtures; they do not validate human-speed input or physical-device behaviour.
- Remaining: manual desktop and keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #99 — Hard Drop drill browser validation

- Added `inspectReplayHardDrops`: a hard-drop press is evidence only when canonical playback also increases the locked-piece count on that same tick. Merely pressing hard drop is not a pass.
- Hard Drop Fundamentals reports the replay tick and piece on success; replays without a confirmed same-tick lock receive retry guidance.
- Added sim-core positive/negative tests and two Chromium E2E cases: a golden replay with verified hard-drop locks and a replay without hard-drop evidence.
- PR #99 exact head `438f664548eddf14c346a14ddff971c027ffb212`: CircleCI Node/build and browser-E2E both passed. Merge commit `b3608ae9c9678668b5a3fd19a4956c4eaeb2f6a0`: both post-merge CircleCI checks passed on that exact SHA.
- The Chromium suite now contains 25 tests. These cases use imported deterministic replays; they do not validate human-speed keyboard input or physical-device behaviour.
- Remaining: manual desktop and keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.

## PR #100 — Soft Drop replay drill

- Added two Chromium E2E cases: confirmed scheduled one-row descent passes; holding soft drop for fewer than the required ticks does not pass.
- Both tests wait for the golden replay import confirmation before extracting its simulation build ID.
- Exact PR head `3a5555982fa5aac38e8febe28f4a7f0129a66212`: CircleCI Node/build and Chromium E2E both passed.
- Merge commit `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`: post-merge checks still require confirmation. These tests exercise deterministic imported replay in Chromium, not human-speed input or physical-device behaviour.


## PR #100 — Soft Drop replay drill validation

- Added two Chromium E2E cases: a replay-confirmed scheduled one-row descent passes; holding soft drop for fewer than the required ticks does not pass. Unit tests additionally cover releasing soft drop before its first scheduled movement.
- Both browser tests wait for the golden replay import confirmation before reading its simulation build ID, preventing a stale-status race.
- Exact PR head `3a5555982fa5aac38e8febe28f4a7f0129a66212`: CircleCI Node/build and Chromium E2E both passed.
- Merge commit `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`: both post-merge CircleCI checks passed on the exact merge SHA.
- The Chromium E2E suite now contains 27 tests. These tests exercise deterministic imported replay in Chromium, not human-speed keyboard usability or physical-device behaviour.
- Remaining acceptance gaps: manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.
## PR #101 — DAS / ARR replay drill validation

- Added `inspectReplayHorizontalRepeats`. A repeat is accepted only when the canonical pre-step horizontal state says a scheduled repeat is due and the replayed active piece moves exactly one column on that tick, with no piece lock or active-piece replacement.
- DAS / ARR Fundamentals (DRILL 07) reports the tick, direction and source/destination columns. Immediate key-down movement is not accepted as a scheduled repeat; an early release receives retry guidance.
- Added three sim-core tests for due-repeat success, early release before the deadline and immediate key-down movement not counting. Added two Chromium E2E cases for confirmed repeat success and early release.
- PR #101 exact head `2017fb4c3e60f716bb7322c27016f41eb061d567`: CircleCI Node/build and browser-E2E both passed. Merge commit `fc3bf0a5c26f7d834c7d99acb2184afcced2b72f`: both post-merge checks passed on the exact merge SHA.
- The Chromium E2E suite now contains 29 tests. These are deterministic imported-replay tests, not human-speed keyboard usability or physical-device behaviour.
- Remaining acceptance gaps: manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #102 — Clean Stacking Fundamentals browser validation

- Drill 08 adds replay-inspector feedback for a placement whose board-hole count does not increase. A valid observation requires one piece lock, no line clear on that tick and a non-increasing hole count; line-clearing placements are excluded.
- Added two Chromium E2E cases: a replay with a confirmed clean placement passes, and a replay without a placement does not pass. The three corresponding sim-core tests cover clean placement, hole creation rejection and line-clear exclusion.
- PR #102 exact head `849897a30ba00903bf412a592b6c147a822cf9a4` passed both CircleCI jobs. Merge commit `5af8a4a4bb9b3c7a5c88ae50220dfe381d136b12` also passed both post-merge CircleCI jobs.
- The Chromium suite contains 31 tests after the two new cases. This count is the successful CI suite result, not a claim of manual testing.
- This is deterministic imported-replay validation. It does not establish human-speed keyboard usability, manual desktop accessibility, physical touch/mobile Safari or device performance.
- Remaining acceptance gaps: manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #104 — Finesse placement evidence validation

- PR #104 adds sim-core replay segmentation from initial spawn or successful HOLD replacement through confirmed lock. Each segment retains the starting state/board and ordered replay-event slice so later analysis can compare the observed placement with a ruleset-specific reference.
- Exact locked cells are exposed only for an unambiguous non-line-clearing board delta containing exactly four newly occupied cells. Line-clear compaction, same-tick HOLD/lock ambiguity and unexpected deltas are reported as unavailable rather than guessed.
- Added a basic one-tick hard-drop placement fixture and unit cases for confirmed lock, HOLD replacement, unresolved placement and same-tick HOLD/lock ambiguity.
- PR #104 exact head `f542879f7727d985ecb365173e0a5c760a8de381`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed. Merge commit `6618da43cee0ee358d179b74a462df8b3a2be177`: both checks also passed on the exact merge SHA.
- No browser UI or manual input/device validation was added. This is deterministic replay-analysis unit coverage; it does not establish human-speed keyboard usability, mobile Safari/touch behaviour or accessibility.
- Existing manual acceptance gaps remain: desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## PR #106 and replay-path fixture follow-up

- PR #106 adds sim-core geometry/locking fixtures only; both CircleCI test and browser-E2E checks passed on its exact PR head and exact merge SHA `ee6892b81ad5b929a0bbb7fe1fd474c6f55eeac7`.
- The follow-up replay-path fixture branch adds unit-level replay segmentation assertions only. It does not change browser UI or E2E scenarios, so no new browser acceptance claim is made by that work.
- Existing manual acceptance gaps remain: desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.


## Automatic live Sprint analysis — 2026-12-20

- Extended the existing live Sprint Chromium E2E scenario to verify that a completed run's already-verified replay analytics appear without manual export/import, and that the result overlay's VIEW RUN ANALYSIS action navigates to the inspector.
- Playback controls and imported-replay drill panels remain hidden for the live analytics-only view; importing a replay restores the playback and drill experience.
- This is deterministic Chromium browser coverage. It does not establish human-speed keyboard usability, physical touch/mobile Safari behaviour, or device performance.
- Exact PR-head and merge-SHA CircleCI `test` and `browser-e2e` checks are required before marking the change validated.


### PR #157 current CI result — 2026-12-20

- The updated PR head `cb762a7454a7ea725abc1b0cf329bb6bda135741` passed both CircleCI `test` and `browser-e2e` checks.
- This validates the deterministic Chromium E2E scenario only; it does not establish physical iPhone, mobile Safari, touch ergonomics or real-device performance.
- PR #157 remains unmerged pending exact-head review and merge; post-merge checks are still required.


## PR #158 — live Sprint line-clear coaching — 2026-12-20

- A completed or partial live Sprint already passes through deterministic replay verification. The new increment runs the existing line-clear inspector against that captured replay and exposes the first confirmed placement that increased the line total.
- The insight is grounded in a piece lock and a positive line-count delta on that lock; it does not infer success from a hard-drop/input count or label the player’s skill.
- The live Sprint view shows this single core insight. Imported replays continue to expose the full drill set and playback controls.
- The existing seeded live Sprint Chromium scenario now asserts that the line-clear drill is visible, reports a confirmed pass, and includes replay-backed feedback.
- CircleCI exact-PR-head and post-merge checks are pending. No local test run, manual browser review, physical iPhone/mobile Safari/touch or deployment validation is claimed.
