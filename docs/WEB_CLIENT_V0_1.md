# Web client v0.1 — first playable Sprint

**Status:** implementation spike on `web/first-playable-sprint`; the previous exact head passed CircleCI core tests + production build. The latest UI polish commit `6748407a27549454adaa51b0cbb37b833800e34d` passed CircleCI core tests and the production build; browser/device review remains outstanding.

## Product slice

The first client exposes one complete local activity: a 40-line Sprint using `utetris.sprint40@0.1.0`. It is deliberately single-player and local-only. It does not imply account, cloud, leaderboard, replay-upload or ranked functionality.

## Runtime boundary

- The authoritative game state is `packages/sim-core/src/simulation.ts`.
- Browser cryptographic randomness creates a four-word run seed before simulation creation; no browser randomness enters tick transitions.
- Gameplay advances in integer 240 Hz ticks through `advanceSimulationTick`.
- The browser animation frame loop is presentation-only and batches zero or more exact simulation ticks. It does not alter gravity, lock timing, DAS/ARR or event order.
- Keyboard and touch inputs are normalised to the simulation's logical event types and ordered with monotonically increasing sequence numbers.
- The 20 visible rows are rendered from rows 20–39 of the 10 × 40 board. The remaining rows stay in simulation for spawn/hidden-row rules.
- A local personal-best value is stored on-device only.

## Interface

- Dark, high-contrast Sprint play surface with the supplied UTetris icon, hero and grid texture assets used as non-destructive references.
- Board, active piece, ghost landing guide, hold, five-piece queue, timer, line progress and session metrics.
- Keyboard and touch controls; pause, restart and terminal result states.
- Responsive desktop and narrow-screen layouts, with reduced-motion support.

## Validation / known gaps

- CircleCI passed the complete `npm test` suite and static browser build on the previous head. The latest restart/input/time-polish commit passed the exact-head CircleCI rerun.
- The browser client still requires a real browser interaction pass, keyboard focus review, mobile Safari touch testing and 240 Hz performance measurement on target iPhone hardware.
- Ruleset conformance, replay recording/playback UI, audio, onboarding, lessons, drills, analytics, authentication and sync are not included in this first slice.
- No deployment is performed by this change. Vercel remains the planned deployment destination once the app is ready and deployment is explicitly approved.
