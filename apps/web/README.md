# UTetris web client

The first browser client is a dependency-light, single-player Sprint surface built on the shared TypeScript simulation core.

## Commands

From the repository root:

- `npm install`
- `npm run dev` — Vite development server
- `npm run build` — production static bundle
- `npm test` — deterministic simulation suite plus web input, profile, progress and replay-capture tests

The app includes a local-only player profile with four selectable original avatars, a display name and Sprint progress/recent results stored on the current device. Finished runs can be exported as build-bound, locally verified replay JSON files. The app uses the browser's cryptographic random source only to create a run seed. All gameplay state transitions are performed by the shared deterministic simulation at its fixed 240 Hz tick rate. Rendering is frame-driven and does not determine game rules.

## Controls

- Left / Right arrows: horizontal movement
- Down: soft drop
- Space: hard drop
- Z / X (or Up): rotate
- C / Shift: hold
- Escape: pause
- Restart button above the playfield: restart the current run (confirmation required)

Touch controls are available on narrow screens. Personal-best time is stored locally on the current device; no account or server is involved.

## Current scope and limitations

This is an early playable client, not a ranked or online product. It has no account sync, cloud saves, replay upload, leaderboard, lesson system, sound, or native iPhone build. The visible playfield renders the 20 visible rows of the 10 × 40 simulation board. Ruleset conformance and real-device performance still require further validation.
