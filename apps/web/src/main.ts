import {
  createSimulation,
  advanceSimulationTickWithTransitions,
  createCheeseSimulation,
  createCheeseRaceSimulation,
  getSimulationResult,
  RULESET_ID,
  RULESET_VERSION,
  RANDOMISER_VERSION,
  TICK_RATE,
  type SimulationEvent,
  type SimulationState,
} from "../../../packages/sim-core/src/simulation.ts";
import { collides, hardDrop, movePiece } from "../../../packages/sim-core/src/board.ts";
import { CHEESE_GARBAGE_GENERATOR_VERSION, CHEESE_RACE_GARBAGE_GENERATOR_VERSION } from "../../../packages/sim-core/src/cheese-garbage.ts";
import { NORMAL_GRAVITY_INTERVAL_TICKS, SOFT_DROP_INTERVAL_TICKS } from "../../../packages/sim-core/src/drop-timing.ts";
import { PIECE_MASKS, createSpawnState, pieceCells, type PieceState } from "../../../packages/sim-core/src/pieces.ts";
import { getPreviewPieces } from "../../../packages/sim-core/src/queue.ts";
import { rotatePiece } from "../../../packages/sim-core/src/rotation.ts";
import { advanceTickWithTerminalCutoff, controlTapReleaseTick, keyboardDownInput, keyboardUpInput, shouldIgnoreGameKeyboardTarget, shouldPreventDefaultKeyboardCode, stampPendingEvents, type PendingInput } from "./input.ts";
import { filterProfileNameInput, normalizeProfileName, parseLocalProfile, serializeLocalProfile } from "./profile.ts";
import { parseLocalProgress, recordLocalRun, serializeLocalProgress, startLocalRun, summariseRecentRuns } from "./progress.ts";
import { createReplayPlayback, type ReplayPlaybackSession, type ReplayPlaybackSnapshot, type ReplayRecord } from "../../../packages/sim-core/src/replay.ts";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";
import { buildPartialReplayRecord, buildReplayRecord } from "./replay-capture.ts";
import { parseReplayText, MAX_REPLAY_FILE_BYTES } from "./replay-import.ts";
import { deriveReplayAnalytics } from "../../../packages/sim-core/src/replay-analytics.ts";
import { inspectReplayHoldSwaps, inspectReplayRotationPlacements, inspectReplayLineClears, inspectReplayMultiLineClears, inspectReplayHardDrops, inspectReplaySoftDrops, inspectReplayHorizontalRepeats, inspectReplayCleanStackPlacements } from "../../../packages/sim-core/src/replay-drills.ts";
import { inspectReplayPlacementOpportunities } from "../../../packages/sim-core/src/replay-placement-opportunity.ts";
import { inspectReplayStacking, measureStackingBoard, type ReplayStackingObservation } from "../../../packages/sim-core/src/replay-stacking.ts";
import { buildReplayRunReview, describeDownstackRecoveryRoute, describeDownstackRouteStage, findAdjacentReplayKeyMoment, findReplayMoveNumber, matchesObservedDownstackContinuation, type ReplayKeyMoment, type ReplayMoveReview, type ReplayDownstackKeyMomentEvidence } from "./replay-review.ts";
import { createCoachFeedbackEntry, createCoachFeedbackExport, type CoachFeedbackAssessment, type CoachFeedbackEntry } from "./replay-review-feedback.ts";
import { executeDownstackRouteWithSimulation, inspectGarbageOpenings, inspectNextPieceGarbageOpportunities, inspectTwoPieceSetupRoutes, inspectThreePieceRecoveryRoute, inspectReplayDownstackOpportunities, type DownstackRouteStep } from "../../../packages/sim-core/src/replay-downstack.ts";
import { isReplayStepDisabled } from "./replay-controls.ts";
import { DEFAULT_SPRINT_FOUNDATIONS_PROGRESS, parseSprintFoundationsProgress, serializeSprintFoundationsProgress } from "./sprint-foundations.ts";
import { parsePracticeProgress, recordPracticeAttempt, serializePracticeProgress, summariseComparablePracticeAttempts, summariseDownstackPracticeWindow, recommendPracticeRepeat, PRACTICE_RECOMMENDATION_SAMPLE_SIZE, PRACTICE_RECOMMENDATION_FAILURE_THRESHOLD, type PracticeExerciseId, type PracticeAttemptOutcome } from "./practice-progress.ts";
import { getPracticeScenario } from "./practice-scenarios.ts";
import { createCompleteTheLineScenario, createFourLineWellScenario, createReplayDownstackScenario, createReplayPlacementScenario, evaluateTrainingScenarioObjective, type PreparedTrainingScenario, type ReplayPlacementScenario } from "./training-scenarios.ts";
import { verifySprintFoundationsReplay } from "./sprint-foundations-verification.ts";

declare const __UTETRIS_SIMULATION_BUILD_ID__: string;
declare const __UTETRIS_E2E_MODE__: boolean;
import heroImage from "../../../assets/incoming/IMG_2387.jpeg";
import gridTexture from "../../../assets/incoming/IMG_2388.jpeg";
import appIcon from "../../../assets/incoming/IMG_2386.png";
import avatarA from "../../../assets/incoming/IMG_2392.png";
import avatarB from "../../../assets/incoming/IMG_2393.png";
import avatarC from "../../../assets/incoming/IMG_2394.png";
import avatarD from "../../../assets/incoming/IMG_2395.png";

const ROOT = document.querySelector<HTMLDivElement>("#app");
if (!ROOT) throw new Error("UTetris app root is missing");

const DEFAULT_SEED = ["12345678", "9abcdef0", "0badc0de", "c001d00d"] as const;
type GameMode = "sprint" | "cheese";
let currentMode: GameMode = "sprint";
let cheeseGarbageHeight: 10 | 18 | 100 = 10;
const BEST_KEY = "utetris.sprint40.personal-best.v1";
const PROFILE_KEY = "utetris.local-profile.v1";
const PROGRESS_KEY = "utetris.local-progress.v1";
const SPRINT_FOUNDATIONS_KEY = "utetris.sprint-foundations.v1";
const PRACTICE_PROGRESS_KEY = "utetris.practice-progress.v1";
const AVATAR_IMAGES = [avatarA, avatarB, avatarC, avatarD] as const;

function readLocalProfile() {
  try { return parseLocalProfile(localStorage.getItem(PROFILE_KEY)); }
  catch { return parseLocalProfile(null); }
}
const localProfile = readLocalProfile();
function readLocalProgress() {
  try { return parseLocalProgress(localStorage.getItem(PROGRESS_KEY)); }
  catch { return parseLocalProgress(null); }
}
let localProgress = readLocalProgress();
function readSprintFoundationsProgress() {
  try { return parseSprintFoundationsProgress(localStorage.getItem(SPRINT_FOUNDATIONS_KEY)); }
  catch { return parseSprintFoundationsProgress(null); }
}
let sprintFoundationsProgress = readSprintFoundationsProgress();
let practiceProgress = (() => {
  try { return parsePracticeProgress(localStorage.getItem(PRACTICE_PROGRESS_KEY)); }
  catch { return parsePracticeProgress(null); }
})();
let sprintFoundationsFeedback = "";
const TICK_MS = 1000 / TICK_RATE;
const SIMULATION_BUILD_ID = __UTETRIS_SIMULATION_BUILD_ID__;
const MAX_REPLAY_DURATION_TICKS = 1_000_000;

ROOT.innerHTML = `
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="UTetris home">
        <img class="brand-mark" src="${appIcon}" alt="" />
        <span>U<span class="brand-accent">T</span>ETRIS</span>
      </a>
      <div class="topbar-centre"><span class="live-dot"></span> SOLO TRAINING <span class="topbar-divider">/</span> <span id="topbar-mode-label">SPRINT 40L</span></div>
      <details id="profile-menu" class="profile-menu">
        <summary class="profile-chip" aria-label="Open local player profile">
          <img id="profile-avatar" class="profile-avatar" src="${AVATAR_IMAGES[localProfile.avatarIndex]}" alt="" />
          <span id="profile-name">PLAYER</span><span class="profile-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div class="profile-panel">
          <label for="profile-name-input">PLAYER NAME</label>
          <input id="profile-name-input" type="text" maxlength="16" autocomplete="nickname" spellcheck="false" value="PLAYER" />
          <div class="avatar-picker" role="group" aria-label="Choose player avatar">
            ${AVATAR_IMAGES.map((src, index) => `<button type="button" data-avatar-index="${index}" aria-label="Choose avatar ${index + 1}" aria-pressed="${index === localProfile.avatarIndex}"><img src="${src}" alt="" /></button>`).join("")}
          </div>
          <div class="profile-progress" aria-label="Local training progress">
            <div class="profile-progress-heading">LOCAL PROGRESS</div>
            <div class="profile-progress-grid">
              <div><strong id="profile-runs">0</strong><small>RUNS</small></div>
              <div><strong id="profile-clears">0</strong><small>CLEARS</small></div>
              <div><strong id="profile-lines">0</strong><small>LINES</small></div>
              <div><strong id="profile-pieces">0</strong><small>PIECES</small></div>
            </div>
            <div id="profile-recent-summary" class="profile-recent-summary" aria-label="Recent run summary"></div>
            <div id="profile-recent-runs" class="profile-recent-runs" aria-label="Recent runs"></div>
          </div>
          <div class="profile-data-actions">
            <button id="reset-training-data" type="button">RESET TRAINING DATA</button>
            <p>Clears run history, totals, personal best and lesson baseline. Keeps your name and avatar.</p>
          </div>
          <small>Saved on this device only · No account required</small>
        </div>
      </details>
    </header>

    <main class="main-content">
      <section class="intro-row">
        <div>
          <div class="eyebrow">THE FUNDAMENTALS START HERE</div>
          <h1>Find your <span>flow state.</span></h1>
          <p id="intro-copy" class="intro-copy">Forty lines. One clean run. Your next personal best starts now.</p>
        </div>
        <div class="mode-controls"><div class="mode-switch" role="group" aria-label="Game mode"><button id="mode-sprint-button" class="mode-choice is-selected" type="button" aria-pressed="true">SPRINT</button><button id="mode-cheese-button" class="mode-choice" type="button" aria-pressed="false">CHEESE</button></div><div id="cheese-length-switch" class="mode-switch cheese-length-switch" role="group" aria-label="Cheese race length" hidden><button id="cheese-10-button" class="mode-choice is-selected" type="button" aria-pressed="true">10L</button><button id="cheese-18-button" class="mode-choice" type="button" aria-pressed="false">18L</button><button id="cheese-100-button" class="mode-choice" type="button" aria-pressed="false">100L</button></div><div class="mode-pill"><span class="mode-icon">▦</span><span><strong id="mode-pill-title">SPRINT</strong><small id="mode-pill-subtitle">40 LINES</small></span></div></div>
      </section>

      <section id="game-layout" class="game-layout" aria-label="Sprint game">
        <aside class="left-rail">
          <div class="panel stat-panel">
            <div class="panel-label">RUN TIME <span class="tiny-live">LIVE</span></div>
            <div id="timer" class="timer-value">00:00<span>.00</span></div>
            <div class="stat-divider"></div>
            <div class="stat-pair"><span>PERSONAL BEST</span><strong id="personal-best">--:--.--</strong></div>
            <div class="stat-pair"><span>PIECES PLACED</span><strong id="pieces-locked">0</strong></div>
          </div>
          <div class="panel hold-panel">
            <div class="panel-heading"><span>HOLD</span><kbd>C</kbd></div>
            <div id="hold-piece" class="mini-piece empty-hold"><span>EMPTY</span></div>
          </div>
          <div class="panel objective-panel">
            <div class="panel-label" id="objective-heading">YOUR OBJECTIVE</div>
            <div class="objective-number"><span id="lines-cleared">0</span><small> / <span id="objective-total">40</span></small></div>
            <div class="progress-track"><div id="progress-fill" class="progress-fill"></div></div>
            <div class="objective-foot"><span id="objective-unit">LINES CLEARED</span><strong id="progress-percent">0%</strong></div>
          </div>
        </aside>

        <div class="board-column">
          <div class="board-topline"><span>PLAYFIELD</span><span class="board-seed">RULESET <b id="board-ruleset">SPRINT40 · V0.1</b></span><button id="restart-button" class="text-button" type="button" disabled>↻ RESTART</button></div>
          <div class="board-frame">
            <div id="board" class="game-board" role="img" aria-label="Tetris playfield"></div>
            <div id="game-overlay" class="game-overlay">
              <div class="overlay-card">
                <div class="overlay-kicker">UTETRIS / SOLO MODE</div>
                <h2 id="overlay-title">Ready when<br />you are.</h2>
                <p id="overlay-copy">Clear 40 lines as quickly as you can. Every run is local and deterministic.</p>
                <button id="start-button" class="primary-button">START SPRINT <span>→</span></button>
                <button id="overlay-export-replay-button" class="secondary-button" type="button" hidden>EXPORT REPLAY ↓</button>
                <button id="new-challenge-button" class="secondary-button" type="button" hidden>NEW CHALLENGE ↻</button>
                <button id="view-analysis-button" class="secondary-button" type="button" hidden>VIEW RUN ANALYSIS ↓</button>
                <div class="overlay-controls" aria-label="Keyboard controls">← → MOVE · ↓ SOFT DROP<br />Z ↶ · X / ↑ ↷ ROTATE<br />SPACE HARD DROP · C HOLD · ESC PAUSE</div>
                <div class="overlay-hint">PRESS ENTER TO BEGIN</div>
              </div>
            </div>
          </div>
          <div class="board-foot"><span><i class="legend-dot active-dot"></i> ACTIVE PIECE</span><span><i class="legend-dot ghost-dot"></i> LANDING GUIDE</span><span id="garbage-legend" class="garbage-legend" hidden><i class="legend-dot garbage-dot"></i> ORIGINAL GARBAGE</span><span>10 × 20 VISIBLE</span></div>
          <section id="downstack-live-coach" class="downstack-live-coach" aria-live="off" hidden>
            <div class="downstack-live-heading"><strong id="downstack-live-title">CURRENT PIECE</strong><span id="downstack-live-count"></span></div>
            <p id="downstack-live-advice"></p>
            <p id="downstack-live-openings"></p>
            <p id="downstack-live-example"></p>
            <p id="downstack-live-setup"></p>
            <small>Untimed geometric landing search only. It does not account for DAS/ARR, gravity timing, lock delay or HOLD.</small>
          </section>
        </div>

        <aside class="right-rail">
          <div class="panel next-panel">
            <div class="panel-heading"><span>NEXT</span><span class="queue-count">5 PIECES</span></div>
            <div id="next-pieces" class="next-list"></div>
          </div>
          <div class="panel quick-stats">
            <div class="panel-label">SESSION DATA</div>
            <div class="stat-pair"><span>TICK RATE</span><strong>240 Hz</strong></div>
            <div class="stat-pair"><span>LINES LEFT</span><strong id="lines-left">40</strong></div>
            <div class="stat-pair"><span>RUN STATUS</span><strong id="run-status" class="status-ready" role="status" aria-live="polite">READY</strong></div>
            <button id="pause-button" class="pause-run-button" type="button" aria-label="Pause Sprint run" aria-pressed="false" disabled>PAUSE RUN</button>
          </div>
          <div class="tip-card"><span class="tip-spark">✦</span><div><strong>BUILD WITH INTENT</strong><p>Look ahead. Keep your stack low. Make every placement count.</p></div></div>
        </aside>
      </section>

      <section class="controls-section" id="controls">
        <div class="controls-heading"><div><div class="eyebrow">YOUR INPUT, YOUR RHYTHM</div><h2>Controls</h2></div><span class="controls-note">KEYBOARD + TOUCH</span></div>
        <div class="controls-grid">
          <div class="control-group"><span class="control-group-label">MOVE</span><div class="key-row"><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></div><small>Move left · Soft drop · Move right</small></div>
          <div class="control-group"><span class="control-group-label">ROTATE</span><div class="key-row"><kbd>Z</kbd><kbd>X / ↑</kbd></div><small>Counter-clockwise · Clockwise</small></div>
          <div class="control-group"><span class="control-group-label">ACTIONS</span><div class="key-row"><kbd>SPACE</kbd><kbd>C</kbd><kbd>ESC</kbd></div><small>Hard drop · Hold · Pause</small></div>
        </div>
        <div class="touch-controls" aria-label="Touch controls">
          <div class="touch-row"><button data-control="left" aria-label="Move left">←</button><button data-control="soft_drop" aria-label="Soft drop">↓</button><button data-control="right" aria-label="Move right">→</button></div>
          <div class="touch-row"><button data-action="rotate_counter_clockwise" aria-label="Rotate counter-clockwise">↶</button><button data-action="rotate_clockwise" aria-label="Rotate clockwise">↷</button></div>
          <div class="touch-row"><button data-action="hold" class="touch-secondary" aria-label="Hold piece">HOLD</button><button data-action="hard_drop" class="touch-drop" aria-label="Hard drop piece">DROP ↓</button></div>
        </div>
      </section>

      <section id="sprint-foundations" class="foundations-section panel" aria-labelledby="sprint-foundations-title">
        <div class="replay-inspector-heading">
          <div><div class="eyebrow">LEARN WITH VERIFIED RESULTS</div><h2 id="sprint-foundations-title">Sprint Foundations</h2></div>
          <span class="controls-note">LESSON 01 · BASELINE</span>
        </div>
        <p class="replay-inspector-copy">Build a measurable starting point. Complete a 40-line Sprint and UTetris will verify its replay before saving your first-clear baseline on this device.</p>
        <div id="sprint-foundations-steps" class="foundations-steps">
          <div><strong>01 · PLAY</strong><span>Complete a full 40-line Sprint.</span></div>
          <div><strong>02 · VERIFY</strong><span>Your recorded run is replayed against this simulation build.</span></div>
          <div><strong>03 · COMPARE</strong><span>Later clears are compared with your original clear time.</span></div>
        </div>
        <div id="sprint-foundations-status" class="foundations-status" role="status" aria-live="polite">BASELINE NOT SET</div>
        <div class="foundations-steps" aria-labelledby="hold-practice-title">
          <div><strong id="hold-practice-title">PRACTICE · HOLD SWAP</strong><span>Learn to store your current piece and bring the held piece into play. Only a confirmed simulation state change completes the exercise.</span><strong>WHAT THIS TRAINS</strong><span>Executing a successful HOLD exchange and recognising which piece becomes active.</span><strong>WHAT IT DOES NOT ASSESS</strong><span>Whether HOLD was the best strategic choice, queue planning, or overall piece-management skill.</span></div>
        </div>
        <div class="foundations-actions">
          <button id="start-hold-practice" class="primary-button" type="button">PRACTISE HOLD</button>
          <button id="return-to-sprint" type="button" class="secondary-button">RETURN TO SPRINT</button>
        </div>
        <p id="hold-practice-status" class="foundations-status" role="status" aria-live="polite">NOT STARTED</p>
        <p id="hold-practice-feedback" class="foundations-feedback">Use C or the HOLD control while a piece is active. UTetris will verify the actual before-and-after state.</p>
        <div class="foundations-steps" aria-labelledby="rotation-practice-title">
          <div><strong id="rotation-practice-title">PRACTICE · ROTATE AND PLACE</strong><span>Rotate the active piece, then lock that same piece. A rotation input alone is not enough.</span><strong>WHAT THIS TRAINS</strong><span>Executing a rotation and carrying the rotated piece through to a confirmed lock.</span><strong>WHAT IT DOES NOT ASSESS</strong><span>Finesse, optimal rotation choice, wall-kick understanding across situations, or placement quality.</span></div>
        </div>
        <div class="foundations-actions">
          <button id="start-rotation-practice" class="primary-button" type="button">PRACTISE ROTATION</button>
          <button id="return-to-sprint-rotation" type="button" class="secondary-button">RETURN TO SPRINT</button>
        </div>
        <p id="rotation-practice-status" class="foundations-status" role="status" aria-live="polite">NOT STARTED</p>
        <p id="rotation-practice-feedback" class="foundations-feedback">Use Z, X / ↑ or the rotate touch controls, then hard drop or otherwise lock the rotated piece. UTetris will verify the rotation and subsequent placement from replay state.</p>
        <div class="practice-history" aria-labelledby="practice-history-title">
          <div class="practice-history-heading"><strong id="practice-history-title">YOUR PRACTICE HISTORY</strong><span>THIS DEVICE ONLY</span></div>
          <div id="practice-history-rows" class="practice-history-rows" aria-live="polite"></div>
          <p class="practice-history-note">Shows repeatability only for the current fixed scenario version. Pass rate excludes abandoned and unverified attempts; completion times include verified passes only. This is practice evidence, not a skill rating.</p>
          <p id="practice-coaching-recommendation" class="practice-history-note" role="status" aria-live="polite"></p>
        </div>
        <div class="foundations-steps" aria-labelledby="complete-line-title">
          <div><strong id="complete-line-title">LESSON · COMPLETE THE LINE</strong><span>Start from a prepared board, identify the four-cell gap, then clear the row with the active I piece.</span><strong>WHAT THIS TRAINS</strong><span>Reading a simple board state and matching a piece to a specific line-clear opportunity.</span><strong>OBJECTIVE</strong><span>Clear the bottom row with the I piece.</span></div>
        </div>
        <div class="foundations-actions">
          <button id="start-complete-line" class="primary-button" type="button">START LINE-CLEAR LESSON</button>
          <button id="start-four-line-well" class="secondary-button" type="button">START FOUR-LINE WELL LESSON</button>
          <button id="complete-line-hint" class="secondary-button" type="button" disabled>REVEAL NEXT HINT</button>
          <button id="complete-line-return" class="secondary-button" type="button">RETURN TO SPRINT</button>
        </div>
        <p id="complete-line-status" class="foundations-status" role="status" aria-live="polite">NOT STARTED</p>
        <p id="complete-line-feedback" class="foundations-feedback">The board will show six filled cells and a four-cell gap. The I piece is already aligned above it.</p>
        <p id="sprint-foundations-feedback" class="foundations-feedback">Your first verified clear becomes the fixed baseline. Failed or partial runs never replace it.</p>
      </section>

      <section id="replay-inspector" class="replay-inspector panel" aria-labelledby="replay-inspector-title">
        <div class="replay-inspector-heading">
          <div><div class="eyebrow">YOUR RUN, YOUR DATA</div><h2 id="replay-inspector-title">Replay inspector</h2></div>
          <span class="controls-note">LOCAL VALIDATION</span>
        </div>
        <p class="replay-inspector-copy">Every completed Sprint is replay-verified and checked against the training drills below automatically. Import a saved UTetris JSON replay when you want to inspect another run. Files stay on this device.</p>
        <button id="export-replay-button" class="secondary-button" type="button" hidden>EXPORT REPLAY ↓</button>
        <label class="replay-file-label" for="replay-file-input">CHOOSE REPLAY FILE</label>
        <input id="replay-file-input" class="replay-file-input" type="file" accept=".json,application/json" />
        <p id="replay-import-status" class="replay-import-status" role="status" aria-live="polite">No replay selected. Maximum file size: 2 MB.</p>
        <div id="replay-import-result" class="replay-import-result" hidden>
          <div class="replay-result-summary" id="replay-result-summary"></div>
          <div id="replay-playback-controls" class="replay-playback-controls">
            <button id="replay-play-button" type="button" disabled>PLAY</button>
            <button id="replay-step-button" type="button" disabled>STEP +1</button>
            <button id="replay-reset-button" type="button" disabled>RESET</button>
            <span id="replay-tick-position">TICK 0 / 0</span>
          </div>
          <label id="replay-scrub-label" class="replay-scrub-label" for="replay-scrub">SCRUB REPLAY</label>
          <input id="replay-scrub" class="replay-scrub" type="range" min="0" max="1" value="0" step="1" disabled />
          <div id="replay-result-board-wrap" class="replay-result-board-wrap"><span class="control-group-label">REPLAY PLAYFIELD · VISIBLE 20 ROWS</span><div id="replay-result-board" class="replay-result-board" role="img" aria-label="Replay final board"></div></div>
          <section id="replay-coach-visual-summary" class="replay-coach-visual-summary" aria-labelledby="replay-coach-visual-title" hidden>
            <p id="replay-coach-run-recap" class="replay-coach-run-recap"></p>
            <div id="replay-coach-run-metrics" class="replay-coach-run-metrics" aria-label="Whole-run performance summary"></div>
            <div class="replay-coach-visual-heading"><span class="eyebrow">YOUR RUN REVIEW</span><h3 id="replay-coach-visual-title">Reviewing your run</h3><p id="replay-coach-visual-copy"></p></div>
            <div class="replay-coach-next-step"><strong>WHAT TO TRY</strong><p id="replay-coach-visual-next"></p></div>
            <div id="replay-coach-visual-boards" class="replay-coach-visual-boards" aria-label="Your placement compared with a possible alternative"></div>
            <div id="replay-coach-route-demo" class="replay-coach-route-demo" hidden aria-label="Coach's multi-piece demonstration"></div>
            <p class="replay-coach-visual-caveat">The comparison shows reachable board outcomes and the next piece's options. It does not automatically make an alternative the best move.</p>
            <div class="replay-coach-visual-actions">
              <button id="replay-coach-jump" class="secondary-button" type="button">SHOW THIS MOVE</button>
              <button id="replay-coach-practice" class="primary-button" type="button" hidden>PRACTISE THIS CLEAR ROUTE</button>
            </div>
            <p id="replay-coach-practice-note" class="replay-coach-visual-caveat" hidden>Practice starts from the board after the highlighted move and uses the replay's actual upcoming pieces.</p>
          </section>
          <section id="replay-move-review" class="replay-move-review" aria-labelledby="replay-move-review-title" hidden>
            <div class="replay-move-review-heading"><div><span class="eyebrow">INTERACTIVE COACHING</span><h3 id="replay-move-review-title">Move-by-move review</h3></div><span id="replay-move-review-count" class="controls-note"></span></div>
            <div class="replay-move-review-coach" aria-live="polite">
              <span id="replay-move-review-label">SELECT A PLACEMENT</span>
              <strong id="replay-move-review-headline">Choose a move to inspect its board state.</strong>
              <p id="replay-move-review-explanation">Select any placement below to jump the replay board to that moment and see what changed.</p>
              <div class="replay-move-review-metrics"><span>HOLES <b id="replay-move-review-holes">—</b></span><span>MAX HEIGHT <b id="replay-move-review-height">—</b></span></div>
              <button id="replay-move-review-retry" class="secondary-button replay-move-review-retry" type="button" disabled>RETRY THIS PLACEMENT</button>
            </div>
            <div id="replay-key-moment-nav" class="replay-key-moment-nav" hidden>
              <span class="eyebrow">KEY MOMENTS</span>
              <div class="replay-key-moment-controls">
                <button id="replay-key-moment-previous" class="secondary-button" type="button" disabled>← PREVIOUS</button>
                <span id="replay-key-moment-status" aria-live="polite">NO KEY MOMENT SELECTED</span>
                <button id="replay-key-moment-next" class="secondary-button" type="button" disabled>NEXT →</button>
              </div>
              <div id="replay-key-moment-list" class="replay-key-moment-list" role="group" aria-label="All key moments in this run"></div>
              <p id="replay-key-moment-detail" class="replay-key-moment-detail" hidden></p>
            </div>
            <div id="replay-move-review-list" class="replay-move-review-list" role="group" aria-label="Piece placement review"></div>
            <section id="replay-move-review-alternatives" class="replay-move-review-alternatives" aria-label="Selected placement alternatives" hidden>
              <div class="replay-move-review-alternatives-heading"><span class="eyebrow">POSITION COMPARISON</span><strong id="replay-move-review-alternatives-title">Compare the resulting boards</strong></div>
              <p id="replay-move-review-alternatives-note"></p>
              <div id="replay-move-review-alternatives-boards" class="replay-move-review-alternatives-boards"></div>
            </section>
            <p class="replay-move-review-footnote">These are replay-measured observations, not move grades. A line clear changes row geometry, so hole and height differences are not attributed to that lock. Use the board and queue to judge the wider position.</p>
            <section id="replay-coach-feedback" class="replay-coach-feedback" aria-labelledby="replay-coach-feedback-title">
              <div class="replay-coach-feedback-heading"><div><span class="eyebrow">OPTIONAL HUMAN REVIEW</span><h4 id="replay-coach-feedback-title">Was this explanation useful and correct?</h4></div><span id="replay-coach-feedback-count" class="controls-note">0 REVIEWS</span></div>
              <p class="replay-coach-feedback-copy">Review the selected explanation, not the player. Feedback stays in memory until you export it; it is not uploaded or saved. The export includes the coaching text and your assessment, but excludes replay data, board/queue state, seeds and generated player/profile identifiers. Notes are exported exactly as written, so do not include names or personal details.</p>
              <div class="replay-coach-feedback-fields">
                <label for="replay-coach-feedback-assessment">ASSESSMENT</label>
                <select id="replay-coach-feedback-assessment">
                  <option value="">CHOOSE AN ASSESSMENT</option>
                  <option value="accurate">Accurate</option>
                  <option value="unclear">Unclear</option>
                  <option value="misleading">Misleading</option>
                  <option value="unsupported">Unsupported by the replay</option>
                </select>
                <label for="replay-coach-feedback-note">NOTE · OPTIONAL · MAX 500 CHARACTERS</label>
                <textarea id="replay-coach-feedback-note" rows="2" maxlength="500" placeholder="What evidence supports your assessment?"></textarea>
              </div>
              <div class="replay-coach-feedback-actions">
                <button id="replay-coach-feedback-save" class="secondary-button" type="button" disabled>ADD REVIEW</button>
                <button id="replay-coach-feedback-export" class="secondary-button" type="button" disabled>EXPORT JSON ↓</button>
                <button id="replay-coach-feedback-clear" class="secondary-button" type="button" disabled>CLEAR REVIEWS</button>
              </div>
              <p id="replay-coach-feedback-status" class="replay-coach-feedback-status" role="status" aria-live="polite">Select a placement to review its explanation.</p>
            </section>
          </section>
          
          <details id="replay-advanced-analysis" class="replay-advanced-details">
            <summary>ADVANCED ANALYSIS · METRICS AND ROUTE EVIDENCE</summary>
            <div id="replay-analytics" class="replay-analytics" aria-label="Replay analytics"></div>
          </details>
          <section id="das-arr-drill" class="hold-drill" aria-labelledby="das-arr-drill-title" hidden>
            <div class="eyebrow">DRILL 07 · REPLAY-BACKED</div>
            <h3 id="das-arr-drill-title">DAS / ARR fundamentals</h3>
            <p class="hold-drill-objective">Objective: hold LEFT or RIGHT until a scheduled horizontal repeat actually moves the active piece. A key-down or immediate first step alone does not pass.</p>
            <div id="das-arr-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="das-arr-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <section id="clean-stack-drill" class="hold-drill" aria-labelledby="clean-stack-drill-title" hidden>
            <div class="eyebrow">DRILL 08 · REPLAY-BACKED</div>
            <h3 id="clean-stack-drill-title">Hole avoidance</h3>
            <p class="hold-drill-objective">Objective: avoid increasing buried empty cells on non-line-clearing placements. This is one narrow stacking observation, not a complete judgement of board quality.</p>
            <div id="clean-stack-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="clean-stack-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <details id="replay-advanced-placement" class="replay-advanced-details">
            <summary>ADVANCED PLACEMENT ANALYSIS</summary>
            <section id="placement-continuation" class="hold-drill" aria-labelledby="placement-continuation-title" hidden>
              <div class="eyebrow">ANALYSIS · REPLAY-BACKED</div>
              <h3 id="placement-continuation-title">Next-piece continuation</h3>
              <p class="hold-drill-objective">See how many untimed geometric landing outcomes the next preview piece had after a placement, compared with alternative current-piece placements. This is immediate flexibility evidence, not a move-quality score.</p>
              <div id="placement-continuation-status" class="hold-drill-status" role="status" aria-live="polite"></div>
              <p id="placement-continuation-feedback" class="hold-drill-feedback"></p>
              <div id="placement-board-comparison" class="placement-board-comparison" aria-label="Resulting board comparison"></div>
            </section>
          </details>
          <section id="soft-drop-drill" class="hold-drill" aria-labelledby="soft-drop-drill-title" hidden>
            <div class="eyebrow">DRILL 06 · REPLAY-BACKED</div>
            <h3 id="soft-drop-drill-title">Soft drop fundamentals</h3>
            <p class="hold-drill-objective">Objective: hold SOFT DROP until the active piece descends by one row. A key press alone is not enough; replay state must confirm controlled movement.</p>
            <div id="soft-drop-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="soft-drop-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <section id="hard-drop-drill" class="hold-drill" aria-labelledby="hard-drop-drill-title" hidden>
            <div class="eyebrow">DRILL 05 · REPLAY-BACKED</div>
            <h3 id="hard-drop-drill-title">Hard drop fundamentals</h3>
            <p class="hold-drill-objective">Objective: use HARD DROP to lock an active piece. The replay must confirm a hard-drop input and a piece-lock increase on the same tick.</p>
            <div id="hard-drop-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="hard-drop-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <section id="multi-line-clear-drill" class="hold-drill" aria-labelledby="multi-line-clear-drill-title" hidden>
            <div class="eyebrow">DRILL 04 · REPLAY-BACKED</div>
            <h3 id="multi-line-clear-drill-title">Multi-line clear fundamentals</h3>
            <p class="hold-drill-objective">Objective: clear at least two rows with one piece placement. The replay must confirm a single lock increased the line total by two or more.</p>
            <div id="multi-line-clear-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="multi-line-clear-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <section id="line-clear-drill" class="hold-drill" aria-labelledby="line-clear-drill-title" hidden>
            <div class="eyebrow">DRILL 03 · REPLAY-BACKED</div>
            <h3 id="line-clear-drill-title">Line clear fundamentals</h3>
            <p class="hold-drill-objective">Objective: place a piece that clears at least one line. Import a replay to verify the lock and line-count change.</p>
            <div id="line-clear-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="line-clear-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <section id="rotation-drill" class="hold-drill" aria-labelledby="rotation-drill-title" hidden>
            <div class="eyebrow">DRILL 02 · REPLAY-BACKED</div>
            <h3 id="rotation-drill-title">Rotation fundamentals</h3>
            <p class="hold-drill-objective">Objective: rotate an active piece, then lock that same piece. Import a replay to verify both actions changed the simulation state.</p>
            <div id="rotation-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="rotation-drill-feedback" class="hold-drill-feedback"></p>
          </section>
          <section id="hold-swap-drill" class="hold-drill" aria-labelledby="hold-swap-drill-title" hidden>
            <div class="eyebrow">DRILL 01 · REPLAY-BACKED</div>
            <h3 id="hold-swap-drill-title">Hold swap fundamentals</h3>
            <p class="hold-drill-objective">Objective: make one successful HOLD swap. Import a replay to confirm the before-and-after simulation state.</p>
            <div id="hold-swap-drill-status" class="hold-drill-status" role="status" aria-live="polite"></div>
            <p id="hold-swap-drill-feedback" class="hold-drill-feedback"></p>
          </section>

        </div>
      </section>
      <footer class="footer"><span>UTETRIS <b>·</b> PLAY. LEARN. IMPROVE.</span><span>LOCAL SOLO SESSION <b>·</b> NO ACCOUNT REQUIRED</span></footer>
    </main>
  </div>
`;

const boardElement = getElement<HTMLDivElement>("board");
const gameLayoutElement = getElement<HTMLElement>("game-layout");
const liveDownstackCoach = getElement<HTMLElement>("downstack-live-coach");
const liveDownstackTitle = getElement<HTMLElement>("downstack-live-title");
const liveDownstackCount = getElement<HTMLElement>("downstack-live-count");
const liveDownstackAdvice = getElement<HTMLElement>("downstack-live-advice");
const liveDownstackOpenings = getElement<HTMLElement>("downstack-live-openings");
const liveDownstackSetup = getElement<HTMLElement>("downstack-live-setup");
const liveDownstackExample = getElement<HTMLElement>("downstack-live-example");
const overlay = getElement<HTMLDivElement>("game-overlay");
const startButton = getElement<HTMLButtonElement>("start-button");
const overlayExportReplayButton = getElement<HTMLButtonElement>("overlay-export-replay-button");
const newChallengeButton = getElement<HTMLButtonElement>("new-challenge-button");
const sprintModeButton = getElement<HTMLButtonElement>("mode-sprint-button");
const cheeseModeButton = getElement<HTMLButtonElement>("mode-cheese-button");
const cheeseLengthSwitch = getElement<HTMLDivElement>("cheese-length-switch");
const cheese10Button = getElement<HTMLButtonElement>("cheese-10-button");
const cheese18Button = getElement<HTMLButtonElement>("cheese-18-button");
const cheese100Button = getElement<HTMLButtonElement>("cheese-100-button");
const modePillTitle = getElement<HTMLElement>("mode-pill-title");
const modePillSubtitle = getElement<HTMLElement>("mode-pill-subtitle");
const topbarModeLabel = getElement<HTMLElement>("topbar-mode-label");
const introCopyElement = getElement<HTMLElement>("intro-copy");
const boardRulesetElement = getElement<HTMLElement>("board-ruleset");
const objectiveTotalElement = getElement<HTMLElement>("objective-total");
const objectiveUnitElement = getElement<HTMLElement>("objective-unit");
const overlayTitle = getElement<HTMLHeadingElement>("overlay-title");
const overlayCopy = getElement<HTMLParagraphElement>("overlay-copy");
const timerElement = getElement<HTMLDivElement>("timer");
const profileMenu = getElement<HTMLDetailsElement>("profile-menu");
const profileNameElement = getElement<HTMLElement>("profile-name");
const profileAvatarElement = getElement<HTMLImageElement>("profile-avatar");
const profileNameInput = getElement<HTMLInputElement>("profile-name-input");
const avatarButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-avatar-index]")];
const profileRunsElement = getElement<HTMLElement>("profile-runs");
const profileClearsElement = getElement<HTMLElement>("profile-clears");
const profileLinesElement = getElement<HTMLElement>("profile-lines");
const profilePiecesElement = getElement<HTMLElement>("profile-pieces");
const profileRecentRunsElement = getElement<HTMLDivElement>("profile-recent-runs");
const profileRecentSummaryElement = getElement<HTMLDivElement>("profile-recent-summary");
const resetTrainingDataButton = getElement<HTMLButtonElement>("reset-training-data");
const sprintFoundationsStatus = getElement<HTMLElement>("sprint-foundations-status");
const sprintFoundationsFeedbackElement = getElement<HTMLElement>("sprint-foundations-feedback");
const startHoldPracticeButton = getElement<HTMLButtonElement>("start-hold-practice");
const returnToSprintButton = getElement<HTMLButtonElement>("return-to-sprint");
const holdPracticeStatusElement = getElement<HTMLElement>("hold-practice-status");
const holdPracticeFeedbackElement = getElement<HTMLElement>("hold-practice-feedback");
const startRotationPracticeButton = getElement<HTMLButtonElement>("start-rotation-practice");
const returnToSprintRotationButton = getElement<HTMLButtonElement>("return-to-sprint-rotation");
const rotationPracticeStatusElement = getElement<HTMLElement>("rotation-practice-status");
const rotationPracticeFeedbackElement = getElement<HTMLElement>("rotation-practice-feedback");
const startCompleteLineButton = getElement<HTMLButtonElement>("start-complete-line");
const startFourLineWellButton = getElement<HTMLButtonElement>("start-four-line-well");
const completeLineHintButton = getElement<HTMLButtonElement>("complete-line-hint");
const completeLineReturnButton = getElement<HTMLButtonElement>("complete-line-return");
const completeLineStatusElement = getElement<HTMLElement>("complete-line-status");
const completeLineFeedbackElement = getElement<HTMLElement>("complete-line-feedback");
const placementBoardComparisonElement = getElement<HTMLDivElement>("placement-board-comparison");
const practiceHistoryRowsElement = getElement<HTMLDivElement>("practice-history-rows");
const practiceCoachingRecommendationElement = getElement<HTMLElement>("practice-coaching-recommendation");
profileNameElement.textContent = localProfile.name;
profileNameInput.value = localProfile.name;
profileAvatarElement.src = AVATAR_IMAGES[localProfile.avatarIndex];
renderPracticeHistory();

function renderLocalProgress(): void {
  profileRunsElement.textContent = String(localProgress.runsStarted);
  profileClearsElement.textContent = String(localProgress.runsCompleted);
  profileLinesElement.textContent = String(localProgress.totalLinesCleared);
  profilePiecesElement.textContent = String(localProgress.totalPiecesPlaced);

  const recent = localProgress.recentRuns;
  const summary = summariseRecentRuns(recent);
  profileRecentSummaryElement.replaceChildren();
  if (summary.sampleSize === 0) {
    const empty = document.createElement("span");
    empty.className = "profile-run-empty";
    empty.textContent = "NO RECENT RESULTS";
    profileRecentSummaryElement.append(empty);
  } else {
    const metrics: [string, string][] = [
      ["CLEAR RATE", `${summary.clears}/${summary.sampleSize}`],
      ["AVG CLEAR", summary.averageClearTicks === null ? "—" : formatTime(summary.averageClearTicks)],
      ["BEST CLEAR", summary.bestClearTicks === null ? "—" : formatTime(summary.bestClearTicks)],
    ];
    for (const [label, value] of metrics) {
      const item = document.createElement("div");
      item.className = "profile-recent-metric";
      const caption = document.createElement("span");
      caption.textContent = label;
      const metric = document.createElement("strong");
      metric.textContent = value;
      item.append(caption, metric);
      profileRecentSummaryElement.append(item);
    }
    const note = document.createElement("p");
    note.className = "profile-recent-note";
    note.textContent = `Last ${summary.sampleSize} recorded runs · clear times use completed runs only.`;
    profileRecentSummaryElement.append(note);
  }

  profileRecentRunsElement.replaceChildren();
  for (const run of recent) {
    const row = document.createElement("div");
    row.className = "profile-run";
    const status = document.createElement("span");
    status.className = run.status === "complete" ? "profile-run-complete" : "profile-run-failed";
    status.textContent = run.status === "complete" ? "CLEAR" : "TOP OUT";
    const result = document.createElement("span");
    result.textContent = `${run.linesCleared}L · ${run.piecesLocked}P · ${formatTime(run.elapsedTicks)}`;
    row.append(status, result);
    profileRecentRunsElement.append(row);
  }
  if (recent.length === 0) {
    const empty = document.createElement("span");
    empty.className = "profile-run-empty";
    empty.textContent = "NO RUNS RECORDED YET";
    profileRecentRunsElement.append(empty);
  }
}

function renderSprintFoundations(): void {
  const baseline = sprintFoundationsProgress.baseline;
  sprintFoundationsStatus.textContent = baseline
    ? `BASELINE SET · ${formatTime(baseline.elapsedTicks)}`
    : "BASELINE NOT SET";
  if (sprintFoundationsFeedback) {
    sprintFoundationsFeedbackElement.textContent = sprintFoundationsFeedback;
  } else if (baseline) {
    sprintFoundationsFeedbackElement.textContent =
      `First clear: ${formatTime(baseline.elapsedTicks)} across ${baseline.piecesLocked} pieces. ${sprintFoundationsProgress.completedAttempts} verified clear(s) recorded; later attempts are compared with this original time.`;
  } else {
    sprintFoundationsFeedbackElement.textContent =
      "Your first verified clear becomes the fixed baseline. Failed or partial runs never replace it.";
  }
}

function renderPracticeHistory(): void {
  practiceHistoryRowsElement.replaceChildren();
  const exercises: [Exclude<PracticeExerciseId, "downstack">, string][] = [
    ["hold-swap", "HOLD SWAP"],
    ["rotation-placement", "ROTATE AND PLACE"],
  ];
  const repeatPrompts: string[] = [];
  const evidenceGaps: string[] = [];
  for (const [exercise, label] of exercises) {
    const scenario = getPracticeScenario(exercise);
    const summary = summariseComparablePracticeAttempts(
      practiceProgress, exercise, scenario.id, scenario.version,
    );
    const recommendation = recommendPracticeRepeat(
      practiceProgress, exercise, scenario.id, scenario.version,
    );
    const row = document.createElement("div");
    row.className = "practice-history-row";
    const name = document.createElement("strong");
    name.textContent = label;
    const detail = document.createElement("span");
    if (summary.completedAttempts === 0) {
      const excluded = [
        summary.unverified > 0 ? `${summary.unverified} UNVERIFIED` : "",
        summary.abandoned > 0 ? `${summary.abandoned} ABANDONED` : "",
      ].filter(Boolean).join(" · ");
      detail.textContent = excluded
        ? `NO COMPLETED ATTEMPTS · ${excluded}`
        : "NOT PRACTISED";
    } else {
      const rate = Math.round(summary.passRatePercent ?? 0);
      const best = summary.bestPassTicks === null ? "" : ` · BEST ${formatTime(summary.bestPassTicks)}`;
      const average = summary.averagePassTicks === null ? "" : ` · AVG PASS ${formatTime(summary.averagePassTicks)}`;
      const abandoned = summary.abandoned > 0 ? ` · ${summary.abandoned} ABANDONED` : "";
      const unverified = summary.unverified > 0 ? ` · ${summary.unverified} UNVERIFIED` : "";
      detail.textContent = `${summary.passes}/${summary.completedAttempts} PASSED · ${rate}%${best}${average}${abandoned}${unverified}`;
    }
    if (recommendation.status === "repeat-exercise") {
      repeatPrompts.push(`REPEAT ${label}: ${recommendation.failures} OF YOUR LAST ${recommendation.completedAttempts} COMPLETED ATTEMPTS DID NOT MEET THIS EXERCISE'S OBJECTIVE.`);
    } else if (recommendation.status === "insufficient-evidence") {
      evidenceGaps.push(`${label}: ${recommendation.completedAttempts}/${PRACTICE_RECOMMENDATION_SAMPLE_SIZE} COMPARABLE COMPLETED ATTEMPTS`);
    }
    row.append(name, detail);
    practiceHistoryRowsElement.append(row);
  }
  const downstackAttempts = practiceProgress.attempts.filter((attempt) => attempt.exercise === "downstack");
  if (downstackAttempts.length > 0) {
    const row = document.createElement("div");
    row.className = "practice-history-row";
    const name = document.createElement("strong");
    name.textContent = "REPLAY DOWNSTACK";
    const detail = document.createElement("span");
    const positions = new Set(downstackAttempts.map((attempt) => attempt.scenarioKey)).size;
    const passes = downstackAttempts.filter((attempt) => attempt.outcome === "passed").length;
    const failures = downstackAttempts.filter((attempt) => attempt.outcome === "failed").length;
    const abandoned = downstackAttempts.filter((attempt) => attempt.outcome === "abandoned").length;
    const unverified = downstackAttempts.filter((attempt) => attempt.outcome === "unverified").length;
    const attemptLabel = downstackAttempts.length === 1 ? "ATTEMPT" : "ATTEMPTS";
    const positionLabel = positions === 1 ? "POSITION" : "POSITIONS";
    detail.textContent = `${downstackAttempts.length} ${attemptLabel} · ${positions} EXACT ${positionLabel} · ${passes} PASSED · ${failures} FAILED · ${abandoned} ABANDONED · ${unverified} UNVERIFIED`;
    row.append(name, detail);
    practiceHistoryRowsElement.append(row);

    const windowLabels = [
      { window: 1 as const, label: "DIRECT CLEAR" },
      { window: 2 as const, label: "TWO-PIECE SETUP" },
      { window: 3 as const, label: "THREE-PIECE RECOVERY" },
    ];
    const generatorLabels = [
      { version: CHEESE_GARBAGE_GENERATOR_VERSION, target: 10, label: "CHEESE 10L" },
      { version: CHEESE_GARBAGE_GENERATOR_VERSION, target: 18, label: "CHEESE 18L" },
      { version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION, target: 100, label: "CHEESE RACE 100L" },
    ];
    for (const generator of generatorLabels) {
      for (const item of windowLabels) {
        const summary = summariseDownstackPracticeWindow(practiceProgress, item.window, {
          rulesetId: RULESET_ID,
          rulesetVersion: RULESET_VERSION,
          randomiserVersion: RANDOMISER_VERSION,
          garbageGeneratorVersion: generator.version,
          garbageRowsTarget: generator.target,
        });
        if (summary.attempts === 0) continue;
        const evidenceRow = document.createElement("div");
        evidenceRow.className = "practice-history-row";
        evidenceRow.dataset.downstackWindowHistory = String(item.window);
        evidenceRow.dataset.downstackGeneratorVersion = generator.version;
        evidenceRow.dataset.downstackTargetRows = String(generator.target);
        const evidenceName = document.createElement("strong");
        evidenceName.textContent = generator.label + " · " + item.label;
        const evidenceDetail = document.createElement("span");
        if (summary.completedAttempts === 0) {
          const excluded = [
            summary.abandoned > 0 ? summary.abandoned + " ABANDONED" : "",
            summary.unverified > 0 ? summary.unverified + " UNVERIFIED" : "",
          ].filter(Boolean).join(" · ");
          evidenceDetail.textContent = excluded ? "NO COMPLETED ATTEMPTS · " + excluded : "NO VERIFIED ATTEMPTS";
        } else {
          const rate = Math.round(summary.passRatePercent ?? 0);
          evidenceDetail.textContent =
            summary.passes + "/" + summary.completedAttempts + " PASSED · " + rate + "% · " +
            summary.distinctSeeds + " SEEDS · " + summary.distinctPositions + " POSITIONS · " +
            "EARLIEST RETAINED COMPLETED PER POSITION " + summary.positionFirstPasses + "/" + summary.positionFirstCompletedAttempts +
            (summary.abandoned > 0 ? " · " + summary.abandoned + " ABANDONED" : "") +
            (summary.unverified > 0 ? " · " + summary.unverified + " UNVERIFIED" : "");
        }
        evidenceRow.append(evidenceName, evidenceDetail);
        practiceHistoryRowsElement.append(evidenceRow);
      }
    }
  }
  practiceCoachingRecommendationElement.textContent = repeatPrompts.length > 0
    ? `NEXT PRACTICE · ${repeatPrompts.join(" ")} This prompt is limited to these exact exercise objectives; it is not a wider skill assessment.`
    : `NO REPEAT PROMPT YET · ${evidenceGaps.join(" · ") || "Recent comparable attempts do not meet the repeat rule."} A prompt requires at least ${PRACTICE_RECOMMENDATION_FAILURE_THRESHOLD} unsuccessful results in the ${PRACTICE_RECOMMENDATION_SAMPLE_SIZE} most recent comparable completed attempts. Abandoned attempts are excluded; this is not a skill rating.`;
  if (practiceProgress.attempts.some((attempt) => attempt.exercise === "downstack")) {
    practiceCoachingRecommendationElement.textContent +=
      " Downstack samples are grouped by witness window and Cheese garbage generator across distinct seeds. They are descriptive attempt evidence, not a general skill rating.";
  }
}

function renderDownstackPositionHistory(element: HTMLElement, scenarioKey: string): void {
  const summary = summariseComparablePracticeAttempts(
    practiceProgress, "downstack", "replay-downstack", 1, scenarioKey,
  );
  const recommendation = recommendPracticeRepeat(
    practiceProgress, "downstack", "replay-downstack", 1, scenarioKey,
  );
  const abandoned = summary.abandoned > 0 ? ` · ${summary.abandoned} ABANDONED` : "";
  const unverified = summary.unverified > 0 ? ` · ${summary.unverified} UNVERIFIED` : "";
  const best = summary.bestPassPlacements === null || summary.bestPassPlacements === undefined
    ? ""
    : ` · BEST ${summary.bestPassPlacements} PIECE(S)`;
  if (summary.completedAttempts === 0) {
    element.textContent = `THIS EXACT POSITION · NOT PRACTISED YET${abandoned}${unverified}`;
    return;
  }
  element.textContent = `THIS EXACT POSITION · ${summary.passes}/${summary.completedAttempts} PASSED · ${summary.failures} FAILED${best}${abandoned}${unverified}`;
  if (recommendation.status === "repeat-exercise") {
    element.textContent += ` · REPEAT THIS EXACT POSITION: ${recommendation.failures} OF YOUR LAST ${recommendation.completedAttempts} COMPLETED ATTEMPTS DID NOT CLEAR ORIGINAL GARBAGE.`;
  } else if (recommendation.status === "insufficient-evidence") {
    element.textContent += ` · ${recommendation.completedAttempts}/${PRACTICE_RECOMMENDATION_SAMPLE_SIZE} COMPARABLE COMPLETED ATTEMPTS`;
  }
}

function describeDownstackPracticeHistory(scenarioKey: string): string {
  const summary = summariseComparablePracticeAttempts(
    practiceProgress, "downstack", "replay-downstack", 1, scenarioKey,
  );
  const recommendation = recommendPracticeRepeat(
    practiceProgress, "downstack", "replay-downstack", 1, scenarioKey,
  );
  if (summary.completedAttempts === 0) {
    const excluded = [
      summary.abandoned > 0 ? summary.abandoned + " abandoned" : "",
      summary.unverified > 0 ? summary.unverified + " unverified" : "",
    ].filter(Boolean).join(" and ");
    return "No completed attempts on this exact position yet." +
      (excluded ? " " + excluded + " attempt(s) are excluded from repeat guidance." : "");
  }
  const best = summary.bestPassPlacements === null || summary.bestPassPlacements === undefined
    ? ""
    : " Best pass: " + summary.bestPassPlacements + " piece(s).";
  const result = "This exact position: " + summary.passes + "/" +
    summary.completedAttempts + " completed attempts passed; " + summary.failures + " failed." + best;
  if (recommendation.status === "repeat-exercise") {
    return result + " Repeat this exact position: " + recommendation.failures +
      " of your last " + recommendation.completedAttempts + " completed attempts did not clear original garbage.";
  }
  if (recommendation.status === "insufficient-evidence") {
    return result + " " + recommendation.completedAttempts +
      "/" + PRACTICE_RECOMMENDATION_SAMPLE_SIZE + " comparable completed attempts.";
  }
  return result + " These recent attempts do not currently trigger a repeat prompt.";
}

function refreshDownstackPositionHistory(): void {
  for (const element of replayAnalyticsElement.querySelectorAll<HTMLElement>("[data-downstack-position-history]")) {
    const scenarioKey = element.dataset.downstackPositionHistory;
    if (scenarioKey) renderDownstackPositionHistory(element, scenarioKey);
  }
}

function savePracticeProgress(): void {
  try { localStorage.setItem(PRACTICE_PROGRESS_KEY, serializePracticeProgress(practiceProgress)); }
  catch { /* Practice remains usable when local storage is unavailable. */ }
}

function recordPracticeOutcome(exercise: Exclude<PracticeExerciseId, "downstack">, outcome: PracticeAttemptOutcome): void {
  const scenario = getPracticeScenario(exercise);
  practiceProgress = recordPracticeAttempt(practiceProgress, {
    exercise,
    outcome,
    scenarioId: scenario.id,
    scenarioVersion: scenario.version,
    elapsedTicks: simulation?.elapsedTicks ?? 0,
    finishedAt: Date.now(),
  });
  savePracticeProgress();
  renderPracticeHistory();
}

function recordDownstackPracticeOutcome(outcome: PracticeAttemptOutcome): void {
  if (!simulation || completeLineScenario?.id !== "replay-downstack") return;
  const scenario = completeLineScenario;
  const objective = evaluateTrainingScenarioObjective(scenario, completeLineInitialLines, simulation);
  practiceProgress = recordPracticeAttempt(practiceProgress, {
    exercise: "downstack",
    outcome,
    scenarioId: "replay-downstack",
    scenarioVersion: scenario.version,
    scenarioKey: scenario.scenarioKey,
    elapsedTicks: simulation.elapsedTicks,
    finishedAt: Date.now(),
    placementsUsed: Math.max(0, simulation.piecesLocked - scenario.initialState.piecesLocked),
    garbageRowsCleared: objective.progress,
  });
  savePracticeProgress();
  renderPracticeHistory();
  refreshDownstackPositionHistory();
}

function abandonActivePractice(): void {
  if (holdPracticeActive) {
    recordPracticeOutcome("hold-swap", "abandoned");
    holdPracticeActive = false;
  } else if (rotationPracticeActive) {
    recordPracticeOutcome("rotation-placement", "abandoned");
    rotationPracticeActive = false;
  } else if (completeLineTrainingActive && completeLineScenario?.id === "replay-downstack") {
    recordDownstackPracticeOutcome("abandoned");
    completeLineTrainingActive = false;
  }
}

function saveSprintFoundationsProgress(): boolean {
  try {
    localStorage.setItem(SPRINT_FOUNDATIONS_KEY, serializeSprintFoundationsProgress(sprintFoundationsProgress));
    return true;
  } catch { /* Local storage may be disabled in private browsing. */ return false; }
}

function saveLocalProgress(): void {
  try { localStorage.setItem(PROGRESS_KEY, serializeLocalProgress(localProgress)); }
  catch { /* Local storage may be disabled in private browsing. */ }
}

function saveLocalProfile(): void {
  try { localStorage.setItem(PROFILE_KEY, serializeLocalProfile(localProfile)); }
  catch { /* Local storage may be disabled in private browsing. */ }
}

profileNameInput.addEventListener("input", () => {
  profileNameInput.value = filterProfileNameInput(profileNameInput.value);
  localProfile.name = normalizeProfileName(profileNameInput.value);
  profileNameElement.textContent = localProfile.name;
  saveLocalProfile();
});
profileNameInput.addEventListener("change", () => {
  profileNameInput.value = localProfile.name;
});

document.addEventListener("pointerdown", (event) => {
  if (profileMenu.open && !profileMenu.contains(event.target as Node)) profileMenu.open = false;
});

renderLocalProgress();
renderSprintFoundations();
renderModeSelection();

for (const button of avatarButtons) {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.avatarIndex);
    if (!Number.isInteger(index) || index < 0 || index >= AVATAR_IMAGES.length) return;
    localProfile.avatarIndex = index;
    profileAvatarElement.src = AVATAR_IMAGES[index];
    for (const avatarButton of avatarButtons) {
      avatarButton.setAttribute("aria-pressed", String(Number(avatarButton.dataset.avatarIndex) === index));
    }
    saveLocalProfile();
  });
}
const nextElement = getElement<HTMLDivElement>("next-pieces");
const holdElement = getElement<HTMLDivElement>("hold-piece");
const bestElement = getElement<HTMLElement>("personal-best");
const linesElement = getElement<HTMLElement>("lines-cleared");
const progressFill = getElement<HTMLDivElement>("progress-fill");
const progressPercent = getElement<HTMLElement>("progress-percent");
const statusElement = getElement<HTMLElement>("run-status");
const pauseButton = getElement<HTMLButtonElement>("pause-button");
const restartButton = getElement<HTMLButtonElement>("restart-button");
const exportReplayButton = getElement<HTMLButtonElement>("export-replay-button");
const viewAnalysisButton = getElement<HTMLButtonElement>("view-analysis-button");
const replayInspector = getElement<HTMLElement>("replay-inspector");
const replayFileInput = getElement<HTMLInputElement>("replay-file-input");
const replayImportStatus = getElement<HTMLElement>("replay-import-status");
const replayImportResult = getElement<HTMLDivElement>("replay-import-result");
const replayResultSummary = getElement<HTMLDivElement>("replay-result-summary");
const replayPlaybackControls = getElement<HTMLDivElement>("replay-playback-controls");
const replayScrubLabel = getElement<HTMLLabelElement>("replay-scrub-label");
const replayResultBoardWrap = getElement<HTMLDivElement>("replay-result-board-wrap");
const replayResultBoard = getElement<HTMLDivElement>("replay-result-board");
const replayAnalyticsElement = getElement<HTMLDivElement>("replay-analytics");
const replayCoachVisualSummary = getElement<HTMLElement>("replay-coach-visual-summary");
const replayCoachRunRecap = getElement<HTMLElement>("replay-coach-run-recap");
const replayCoachRunMetrics = getElement<HTMLDivElement>("replay-coach-run-metrics");
const replayCoachVisualTitle = getElement<HTMLElement>("replay-coach-visual-title");
const replayCoachVisualCopy = getElement<HTMLElement>("replay-coach-visual-copy");
const replayCoachVisualNext = getElement<HTMLElement>("replay-coach-visual-next");
const replayCoachVisualBoards = getElement<HTMLDivElement>("replay-coach-visual-boards");
const replayCoachRouteDemo = getElement<HTMLDivElement>("replay-coach-route-demo");
const replayCoachJumpButton = getElement<HTMLButtonElement>("replay-coach-jump");
const replayCoachPracticeButton = getElement<HTMLButtonElement>("replay-coach-practice");
const replayCoachPracticeNote = getElement<HTMLElement>("replay-coach-practice-note");
let replayCoachFocusTick: number | null = null;
let replayCoachRouteDemoTimer: number | null = null;
const replayMoveReviewElement = getElement<HTMLElement>("replay-move-review");
const replayMoveReviewCount = getElement<HTMLElement>("replay-move-review-count");
const replayMoveReviewList = getElement<HTMLDivElement>("replay-move-review-list");
const replayMoveReviewLabel = getElement<HTMLElement>("replay-move-review-label");
const replayMoveReviewHeadline = getElement<HTMLElement>("replay-move-review-headline");
const replayMoveReviewExplanation = getElement<HTMLElement>("replay-move-review-explanation");
const replayMoveReviewHoles = getElement<HTMLElement>("replay-move-review-holes");
const replayMoveReviewHeight = getElement<HTMLElement>("replay-move-review-height");
const replayMoveReviewRetryButton = getElement<HTMLButtonElement>("replay-move-review-retry");
const replayKeyMomentNav = getElement<HTMLElement>("replay-key-moment-nav");
const replayKeyMomentPrevious = getElement<HTMLButtonElement>("replay-key-moment-previous");
const replayKeyMomentNext = getElement<HTMLButtonElement>("replay-key-moment-next");
const replayKeyMomentStatus = getElement<HTMLElement>("replay-key-moment-status");
const replayKeyMomentList = getElement<HTMLDivElement>("replay-key-moment-list");
const replayKeyMomentDetail = getElement<HTMLElement>("replay-key-moment-detail");
let replayKeyMoments: ReplayKeyMoment[] = [];
let replayMoveReviewEntries: ReplayMoveReview[] = [];
let replayMoveReviewSelectedTick: number | null = null;
let replayPlacementContinuationResults: ReturnType<typeof inspectReplayPlacementOpportunities> = [];
const replayMoveReviewAlternatives = getElement<HTMLElement>("replay-move-review-alternatives");
const replayMoveReviewAlternativesTitle = getElement<HTMLElement>("replay-move-review-alternatives-title");
const replayMoveReviewAlternativesNote = getElement<HTMLElement>("replay-move-review-alternatives-note");
const replayMoveReviewAlternativesBoards = getElement<HTMLDivElement>("replay-move-review-alternatives-boards");
const replayCoachFeedbackAssessment = getElement<HTMLSelectElement>("replay-coach-feedback-assessment");
const replayCoachFeedbackNote = getElement<HTMLTextAreaElement>("replay-coach-feedback-note");
const replayCoachFeedbackSave = getElement<HTMLButtonElement>("replay-coach-feedback-save");
const replayCoachFeedbackExport = getElement<HTMLButtonElement>("replay-coach-feedback-export");
const replayCoachFeedbackClear = getElement<HTMLButtonElement>("replay-coach-feedback-clear");
const replayCoachFeedbackCount = getElement<HTMLElement>("replay-coach-feedback-count");
const replayCoachFeedbackStatus = getElement<HTMLElement>("replay-coach-feedback-status");
const replayCoachFeedbackByTick = new Map<number, CoachFeedbackEntry>();
const holdDrillElement = getElement<HTMLElement>("hold-swap-drill");
const holdDrillStatusElement = getElement<HTMLElement>("hold-swap-drill-status");
const holdDrillFeedbackElement = getElement<HTMLElement>("hold-swap-drill-feedback");
const rotationDrillElement = getElement<HTMLElement>("rotation-drill");
const lineClearDrillElement = getElement<HTMLElement>("line-clear-drill");
const multiLineClearDrillElement = getElement<HTMLElement>("multi-line-clear-drill");
const hardDropDrillElement = getElement<HTMLElement>("hard-drop-drill");
const cleanStackDrillElement = getElement<HTMLElement>("clean-stack-drill");
const cleanStackDrillStatusElement = getElement<HTMLElement>("clean-stack-drill-status");
const cleanStackDrillFeedbackElement = getElement<HTMLElement>("clean-stack-drill-feedback");
const placementContinuationElement = getElement<HTMLElement>("placement-continuation");
const placementContinuationStatusElement = getElement<HTMLElement>("placement-continuation-status");
const placementContinuationFeedbackElement = getElement<HTMLElement>("placement-continuation-feedback");
const dasArrDrillElement = getElement<HTMLElement>("das-arr-drill");
const dasArrDrillStatusElement = getElement<HTMLElement>("das-arr-drill-status");
const dasArrDrillFeedbackElement = getElement<HTMLElement>("das-arr-drill-feedback");
const softDropDrillElement = getElement<HTMLElement>("soft-drop-drill");
const softDropDrillStatusElement = getElement<HTMLElement>("soft-drop-drill-status");
const softDropDrillFeedbackElement = getElement<HTMLElement>("soft-drop-drill-feedback");
const hardDropDrillStatusElement = getElement<HTMLElement>("hard-drop-drill-status");
const hardDropDrillFeedbackElement = getElement<HTMLElement>("hard-drop-drill-feedback");
const multiLineClearDrillStatusElement = getElement<HTMLElement>("multi-line-clear-drill-status");
const multiLineClearDrillFeedbackElement = getElement<HTMLElement>("multi-line-clear-drill-feedback");
const lineClearDrillStatusElement = getElement<HTMLElement>("line-clear-drill-status");
const lineClearDrillFeedbackElement = getElement<HTMLElement>("line-clear-drill-feedback");
const rotationDrillStatusElement = getElement<HTMLElement>("rotation-drill-status");
const rotationDrillFeedbackElement = getElement<HTMLElement>("rotation-drill-feedback");
const replayPlayButton = getElement<HTMLButtonElement>("replay-play-button");
const replayStepButton = getElement<HTMLButtonElement>("replay-step-button");
const replayResetButton = getElement<HTMLButtonElement>("replay-reset-button");
const replayTickPosition = getElement<HTMLElement>("replay-tick-position");
const replayScrub = getElement<HTMLInputElement>("replay-scrub");
let replayPlayback: ReplayPlaybackSession | null = null;
let replayPlaybackSnapshot: ReplayPlaybackSnapshot | null = null;
let replayPlaybackRunning = false;
let replayPlaybackAccumulator = 0;
let replayPlaybackPreviousFrameTime: number | null = null;

function renderReplayPlayback(snapshot: ReplayPlaybackSnapshot): void {
  replayPlaybackSnapshot = snapshot;
  replayScrub.max = String(snapshot.durationTicks);
  replayScrub.value = String(snapshot.processedTicks);
  replayTickPosition.textContent = `TICK ${snapshot.processedTicks.toLocaleString()} / ${snapshot.durationTicks.toLocaleString()}`;
  replayPlayButton.disabled = snapshot.isAtEnd;
  replayPlayButton.textContent = replayPlaybackRunning ? "PAUSE" : "PLAY";
  replayStepButton.disabled = isReplayStepDisabled(snapshot.isAtEnd, replayPlaybackRunning);
  replayResetButton.disabled = snapshot.processedTicks === 0;
  replayScrub.disabled = false;
  const ghostCells = new Set(
    snapshot.state.status === "active"
      ? pieceCells(hardDrop(snapshot.state.board, snapshot.state.activePiece))
          .filter((cell) => cell.y >= 20)
          .map((cell) => `${cell.x},${cell.y}`)
      : [],
  );
  const activeCells = new Set(
    snapshot.state.status === "active"
      ? pieceCells(snapshot.state.activePiece)
          .filter((cell) => cell.y >= 20)
          .map((cell) => `${cell.x},${cell.y}`)
      : [],
  );
  // Interpolate the visible piece between deterministic grid steps. This is
  // presentation-only: the replay state and all recorded events remain discrete.
  let fallProgress = 0;
  if (
    snapshot.state.status === "active" &&
    // Gravity retains a nearly-full accumulator while grounded so it can retry
    // immediately after support is removed. Do not render that retained time
    // as downward movement into an occupied cell.
    movePiece(snapshot.state.board, snapshot.state.activePiece, 0, 1)
  ) {
    if (snapshot.state.dropTiming.softDropHeld && snapshot.state.dropTiming.softDropNextTick !== null) {
      const elapsed = SOFT_DROP_INTERVAL_TICKS -
        (snapshot.state.dropTiming.softDropNextTick - (snapshot.processedTicks - 1));
      fallProgress = Math.max(0, Math.min(1, elapsed / SOFT_DROP_INTERVAL_TICKS));
    } else {
      fallProgress = snapshot.state.dropTiming.normalGravityElapsedTicks / NORMAL_GRAVITY_INTERVAL_TICKS;
    }
  }
  replayResultBoard.replaceChildren();
  const fallingCells: HTMLElement[] = [];
  for (let rowIndex = 0; rowIndex < 20; rowIndex += 1) {
    const row = snapshot.finalBoard[rowIndex + 20];
    for (let x = 0; x < 10; x += 1) {
      const cell = document.createElement("i");
      const cellValue = row[x];
      const key = `${x},${rowIndex + 20}`;
      cell.className = cellValue === 1 ? "replay-board-cell is-locked" : "replay-board-cell";
      if (ghostCells.has(key) && !activeCells.has(key) && cellValue === 0) cell.classList.add("is-ghost");
      if (activeCells.has(key)) {
        cell.classList.add("is-active", `piece-${snapshot.state.activePiece.type}`);
        fallingCells.push(cell);
      }
      replayResultBoard.append(cell);
    }
  }
  const firstCell = replayResultBoard.firstElementChild as HTMLElement | null;
  const rowPitch = firstCell ? firstCell.getBoundingClientRect().height + 2 : 0;
  for (const cell of fallingCells) {
    cell.style.transform = `translateY(${(rowPitch * fallProgress).toFixed(3)}px)`;
  }
  replayResultBoard.setAttribute(
    "aria-label",
    `Replay playfield at tick ${snapshot.processedTicks} of ${snapshot.durationTicks}`,
  );
  syncReplayMoveReview(snapshot);
}

function renderReplayMoveReview(
  observations: readonly ReplayStackingObservation[],
  downstackEvidence: readonly ReplayDownstackKeyMomentEvidence[] = [],
): void {
  const runReview = buildReplayRunReview(observations, downstackEvidence);
  replayMoveReviewEntries = runReview.placements;
  replayKeyMoments = runReview.keyMoments;
  replayKeyMomentNav.hidden = replayKeyMoments.length === 0;
  replayKeyMomentStatus.textContent = replayKeyMoments.length + " EVIDENCE-BASED MOMENTS";
  replayKeyMomentList.replaceChildren();
  for (const moment of replayKeyMoments) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "replay-key-moment-item";
    button.dataset.keyMomentTick = String(moment.tick);
    button.dataset.keyMomentMove = String(moment.moveNumber);
    button.setAttribute("aria-label", "Jump to move " + moment.moveNumber + ": " + moment.label);
    const heading = document.createElement("strong");
    heading.textContent = "MOVE " + moment.moveNumber + " · " + moment.label;
    const detail = document.createElement("span");
    detail.textContent = moment.detail;
    button.append(heading, detail);
    button.addEventListener("click", () => {
      if (!replayPlayback) return;
      replayPlaybackRunning = false;
      replayPlaybackAccumulator = 0;
      replayPlaybackPreviousFrameTime = null;
      replayPlayButton.textContent = "PLAY";
      renderReplayPlayback(replayPlayback.seek(moment.tick + 1));
      replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    replayKeyMomentList.append(button);
  }
  replayMoveReviewSelectedTick = null;
  replayCoachFeedbackByTick.clear();
  replayCoachFeedbackAssessment.value = "";
  replayCoachFeedbackNote.value = "";
  replayCoachFeedbackStatus.textContent = "Select a placement to review its explanation.";
  syncCoachFeedbackControls(null);
  replayMoveReviewRetryButton.disabled = true;
  replayMoveReviewAlternatives.hidden = true;
  replayMoveReviewAlternativesBoards.replaceChildren();
  replayMoveReviewList.replaceChildren();
  replayMoveReviewElement.hidden = replayMoveReviewEntries.length === 0;
  replayMoveReviewCount.textContent = replayMoveReviewEntries.length === observations.length
    ? observations.length + " / " + observations.length + " PLACEMENTS REVIEWED"
    : replayMoveReviewEntries.length + " / " + observations.length + " PLACEMENTS SHOWN · ALL KEY MOMENTS CHECKED";
  replayMoveReviewLabel.textContent = "SELECT A PLACEMENT";
  replayMoveReviewHeadline.textContent = "Choose a move to inspect its board state.";
  replayMoveReviewExplanation.textContent = "Select any placement below to jump the replay board to that moment and see what changed.";
  replayMoveReviewHoles.textContent = "—";
  replayMoveReviewHeight.textContent = "—";

  for (const entry of replayMoveReviewEntries) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "replay-move-review-entry";
    button.dataset.reviewTick = String(entry.tick);
    const keyMoment = replayKeyMoments.find(moment => moment.tick === entry.tick);
    if (keyMoment) {
      button.dataset.keyMoment = "true";
      button.dataset.keyMomentKind = keyMoment.kind;
    }
    button.setAttribute("aria-pressed", "false");
    const number = document.createElement("span");
    number.className = "replay-move-review-number";
    number.textContent = String(entry.moveNumber).padStart(2, "0");
    const piece = document.createElement("strong");
    piece.className = "replay-move-review-piece piece-" + entry.lockedPiece.type;
    piece.textContent = entry.lockedPiece.type;
    const label = document.createElement("span");
    label.className = "replay-move-review-tag";
    label.textContent = entry.insight.label;
    button.append(number, piece, label);
    button.addEventListener("click", () => {
      if (!replayPlayback) return;
      replayPlaybackRunning = false;
      replayPlaybackAccumulator = 0;
      replayPlaybackPreviousFrameTime = null;
      replayPlayButton.textContent = "PLAY";
      renderReplayPlayback(replayPlayback.seek(entry.tick + 1));
      replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    replayMoveReviewList.append(button);
  }
  syncReplayMoveReview(replayPlaybackSnapshot);
}

function syncReplayMoveReview(snapshot: ReplayPlaybackSnapshot | null): void {
  if (!snapshot || replayMoveReviewEntries.length === 0) return;
  let selected: ReplayMoveReview | null = null;
  for (const entry of replayMoveReviewEntries) {
    if (entry.tick < snapshot.processedTicks) selected = entry;
    else break;
  }
  const nextSelectedTick = selected?.tick ?? null;
  const currentMomentIndex = replayKeyMoments.findIndex(moment => moment.tick === nextSelectedTick);
  const previousMoment = findAdjacentReplayKeyMoment(replayKeyMoments, snapshot.processedTicks, "previous");
  const nextMoment = findAdjacentReplayKeyMoment(replayKeyMoments, snapshot.processedTicks, "next");
  replayKeyMomentPrevious.disabled = !previousMoment;
  replayKeyMomentNext.disabled = !nextMoment;
  const activeMoment = currentMomentIndex >= 0 ? replayKeyMoments[currentMomentIndex] : nextMoment;
  replayKeyMomentStatus.textContent = currentMomentIndex >= 0
    ? "KEY MOMENT " + (currentMomentIndex + 1) + " OF " + replayKeyMoments.length + " · " + replayKeyMoments[currentMomentIndex]!.label
    : nextMoment
      ? "NEXT: MOVE " + nextMoment.moveNumber + " · " + nextMoment.label
      : "END OF KEY MOMENTS · " + replayKeyMoments.length + " FOUND";
  replayKeyMomentDetail.textContent = activeMoment?.detail ?? "";
  replayKeyMomentDetail.hidden = !activeMoment;
  if (nextSelectedTick === replayMoveReviewSelectedTick) return;
  replayMoveReviewSelectedTick = nextSelectedTick;
  syncCoachFeedbackControls(selected);
  for (const button of replayMoveReviewList.querySelectorAll<HTMLButtonElement>("[data-review-tick]")) {
    const active = Number(button.dataset.reviewTick) === replayMoveReviewSelectedTick;
    button.classList.toggle("is-selected", active);
    button.setAttribute("aria-pressed", String(active));
  }
  if (!selected) {
    replayMoveReviewLabel.textContent = "BEFORE FIRST LOCK";
    replayMoveReviewHeadline.textContent = "The opening position";
    replayMoveReviewExplanation.textContent = "Advance the replay or select a placement to inspect the board after a piece locks.";
    replayMoveReviewHoles.textContent = "—";
    replayMoveReviewHeight.textContent = "—";
    replayMoveReviewRetryButton.disabled = true;
    return;
  }
  replayMoveReviewLabel.textContent = "PLACEMENT " + selected.moveNumber + " · TICK " + selected.tick;
  replayMoveReviewHeadline.textContent = selected.insight.headline;
  replayMoveReviewExplanation.textContent = selected.insight.explanation;
  replayMoveReviewHoles.textContent = selected.insight.holesText;
  replayMoveReviewHeight.textContent = selected.insight.heightText;
  replayMoveReviewRetryButton.disabled = false;
  replayMoveReviewRetryButton.dataset.reviewTick = String(selected.tick);
  renderReplayMoveReviewAlternatives(selected);
}

function syncCoachFeedbackControls(selected: ReplayMoveReview | null): void {
  const saved = selected ? replayCoachFeedbackByTick.get(selected.tick) : undefined;
  replayCoachFeedbackAssessment.value = saved?.assessment ?? "";
  replayCoachFeedbackNote.value = saved?.note ?? "";
  const hasSelection = selected !== null;
  const hasReviews = replayCoachFeedbackByTick.size > 0;
  replayCoachFeedbackSave.disabled = !hasSelection;
  replayCoachFeedbackExport.disabled = !hasReviews;
  replayCoachFeedbackClear.disabled = !hasReviews;
  replayCoachFeedbackCount.textContent = replayCoachFeedbackByTick.size + " REVIEW" + (replayCoachFeedbackByTick.size === 1 ? "" : "S");
}

function selectedCoachFeedbackMove(): ReplayMoveReview | null {
  if (replayMoveReviewSelectedTick === null) return null;
  return replayMoveReviewEntries.find(entry => entry.tick === replayMoveReviewSelectedTick) ?? null;
}

function renderReplayMoveReviewAlternatives(selected: ReplayMoveReview | null): void {
  replayMoveReviewAlternatives.hidden = false;
  replayMoveReviewAlternativesBoards.replaceChildren();
  if (!selected) {
    replayMoveReviewAlternatives.hidden = true;
    return;
  }
  const evidence = replayPlacementContinuationResults.find(result => result.tick === selected.tick);
  if (!evidence) {
    replayMoveReviewAlternativesTitle.textContent = "Alternative comparison not sampled";
    replayMoveReviewAlternativesNote.textContent =
      "This move is outside the bounded 12-position alternative search. The replay board and measured coaching above remain available.";
    return;
  }
  const continuation = evidence.continuation;
  if (!continuation?.observedPlacement) {
    replayMoveReviewAlternativesTitle.textContent = "No safe comparison for this placement";
    replayMoveReviewAlternativesNote.textContent =
      evidence.status === "held-piece-not-assessed"
        ? "HOLD changed the active piece during this tick, so the untimed starting-piece comparison is not applicable."
        : evidence.status === "blocked-start"
          ? "The starting position was blocked; no candidate comparison was produced."
          : "The observed landing did not match the bounded untimed candidate set, so no alternative is presented.";
    return;
  }

  replayMoveReviewAlternativesTitle.textContent = "Your landing vs alternative landings";
  replayMoveReviewAlternativesNote.textContent =
    "The next " + continuation.nextPiece + " piece had " +
    continuation.observedPlacement.landingCount +
    " untimed geometric landing outcomes after your placement. Alternatives below show the lowest and highest immediate counts found; neither is a quality score.";
  const observed = continuation.observedPlacement;
  const candidates = [
    { label: "YOUR PLACEMENT", candidate: observed },
    { label: "FEWEST NEXT OPTIONS", candidate: continuation.minimumAlternative },
    { label: "MOST NEXT OPTIONS", candidate: continuation.maximumAlternative },
  ];
  const unique = candidates.filter((item, index, all) =>
    all.findIndex(other => other.candidate.x === item.candidate.x
      && other.candidate.y === item.candidate.y
      && other.candidate.orientation === item.candidate.orientation) === index,
  );
  for (const item of unique) {
    const panel = document.createElement("article");
    panel.className = "replay-move-review-alternative";
    const heading = document.createElement("strong");
    heading.textContent = item.label;
    const metrics = measureStackingBoard(Uint8Array.from(item.candidate.resultingBoard));
    const detail = document.createElement("span");
    detail.textContent =
      "Column " + (item.candidate.x + 1) +
      " · orientation " + item.candidate.orientation +
      " · " + item.candidate.landingCount + " next-piece outcomes" +
      " · " + metrics.holes + " holes · max height " + metrics.maxHeight;
    const grid = document.createElement("div");
    grid.className = "replay-move-review-alternative-board";
    for (let y = 20; y < 40; y += 1) {
      for (let x = 0; x < 10; x += 1) {
        const cell = document.createElement("i");
        cell.className = "replay-move-review-alternative-cell";
        if (item.candidate.resultingBoard[y * 10 + x] === 1) cell.classList.add("is-filled");
        grid.append(cell);
      }
    }
    panel.append(heading, detail, grid);
    replayMoveReviewAlternativesBoards.append(panel);
  }
}

function renderCoachRouteDemonstration(
  route: readonly DownstackRouteStep[] | null,
  sourceTick: number | null,
  startingState: SimulationState | null = null,
  noRouteMessage: string | null = null,
  matchesActualContinuation = false,
): void {
  if (replayCoachRouteDemoTimer !== null) {
    window.clearInterval(replayCoachRouteDemoTimer);
    replayCoachRouteDemoTimer = null;
  }
  replayCoachRouteDemo.replaceChildren();
  const hasRoute = route !== null && route.length >= 2;
  replayCoachRouteDemo.hidden = !hasRoute && !noRouteMessage;
  if (!route || route.length < 2) {
    if (noRouteMessage) {
      const heading = document.createElement("div");
      heading.className = "replay-coach-route-heading";
      const title = document.createElement("strong");
      title.textContent = "MULTI-PIECE ROUTE CHECK";
      const explanation = document.createElement("p");
      explanation.id = "replay-coach-route-search-status";
      explanation.textContent = noRouteMessage;
      heading.append(title, explanation);
      replayCoachRouteDemo.append(heading);
    }
    return;
  }

  type RouteFrame = {
    board: Uint8Array;
    garbageMask: Uint8Array;
    activePiece: PieceState | null;
    move: number;
    action: string;
  };
  const frames: RouteFrame[] = [];
  const execution = startingState
    ? executeDownstackRouteWithSimulation(startingState, route)
    : null;
  const routeCanBeReplayed = execution?.status === "executable";
  const routeExecutionFailure = execution?.status === "not-executable"
    ? execution.reason
    : startingState
      ? "The canonical simulation could not verify this route."
      : "No exact starting simulation state was available.";

  if (routeCanBeReplayed && startingState && execution.status === "executable") {
    frames.push({
      board: startingState.board.slice(),
      garbageMask: startingState.garbageMask?.slice() ?? new Uint8Array(startingState.board.length),
      activePiece: { ...startingState.activePiece },
      move: 1,
      action: "SPAWN",
    });
    let previousPose = { ...startingState.activePiece };
    let previousLinesCleared = startingState.linesCleared;
    for (const frame of execution.frames) {
      const completedPlacements = frame.state.piecesLocked - startingState.piecesLocked;
      const move = Math.min(route.length, Math.max(1, completedPlacements + (frame.lockedPiece ? 0 : 1)));
      const garbageMask = frame.state.garbageMask?.slice() ?? new Uint8Array(frame.state.board.length);
      if (frame.lockedPiece) {
        const lines = frame.state.linesCleared - previousLinesCleared;
        previousLinesCleared = frame.state.linesCleared;
        frames.push({
          board: frame.state.board.slice(),
          garbageMask,
          activePiece: null,
          move,
          action: lines > 0 ? "LOCKED · CLEARED " + lines + " LINE" + (lines === 1 ? "" : "S") : "LOCKED",
        });
        if (move < route.length && frame.state.status === "active") {
          frames.push({
            board: frame.state.board.slice(),
            garbageMask: garbageMask.slice(),
            activePiece: { ...frame.state.activePiece },
            move: move + 1,
            action: "SPAWN",
          });
        }
        previousPose = { ...frame.state.activePiece };
        continue;
      }

      const pose = frame.state.activePiece;
      if (
        pose.type !== previousPose.type ||
        pose.orientation !== previousPose.orientation ||
        pose.x !== previousPose.x ||
        pose.y !== previousPose.y
      ) {
        const action = pose.type !== previousPose.type ? "SPAWN"
          : pose.orientation !== previousPose.orientation ? "ROTATE"
          : pose.x < previousPose.x ? "MOVE LEFT"
          : pose.x > previousPose.x ? "MOVE RIGHT"
          : "DROP";
        frames.push({
          board: frame.state.board.slice(),
          garbageMask,
          activePiece: { ...pose },
          move,
          action,
        });
      }
      previousPose = { ...pose };
    }
  }


  const heading = document.createElement("div");
  heading.className = "replay-coach-route-heading";
  const title = document.createElement("strong");
  title.textContent = matchesActualContinuation && routeCanBeReplayed
    ? "WATCH THE ROUTE THAT MATCHED YOUR NEXT " + route.length + " LOCKS"
    : routeCanBeReplayed ? "WATCH THE COACH'S VERIFIED ROUTE" : "COACH'S ROUTE · GEOMETRIC WITNESS";
  const intro = document.createElement("p");
  intro.id = "replay-coach-route-intro";
  intro.textContent = matchesActualContinuation && routeCanBeReplayed
    ? "Starting from tick " + (sourceTick ?? "—") + ", every placement in this route matches the next " + route.length + " actual locks in your replay. The route also passes canonical tick simulation, including gravity, input timing, SRS, lock delay and line clears. This confirms what happened, not that it was the best, safest or fastest choice."
    : routeCanBeReplayed
      ? "Starting from tick " + (sourceTick ?? "—") + ", this route was executed through the same deterministic tick engine as the game. Gravity, soft-drop timing, SRS, lock delay and line clears were applied; any 100L refill used the replay's recorded hole sequence. Every lock matched the route witness."
    : "Starting from tick " + (sourceTick ?? "—") + ", this route did not pass canonical game simulation: " + routeExecutionFailure + " The boards below are a static geometric witness only, not a playable timed route.";
  heading.append(title, intro);

  const status = document.createElement("p");
  status.className = "replay-coach-route-status";
  status.setAttribute("aria-live", "polite");
  const animationBoard = document.createElement("div");
  animationBoard.className = "downstack-route-board replay-coach-route-board replay-coach-route-animation-board";
  animationBoard.setAttribute("role", "img");
  const animationCells = Array.from({ length: 200 }, () => {
    const cell = document.createElement("i");
    cell.className = "replay-coach-route-cell";
    animationBoard.append(cell);
    return cell;
  });
  const stages = route.map((step, index) => {
    const panel = document.createElement("div");
    panel.className = "downstack-route-stage replay-coach-route-stage";
    const label = document.createElement("strong");
    label.textContent = "MOVE " + (index + 1) + " · " + step.piece +
      " · COLUMN " + (step.landing.x + 1);
    const board = document.createElement("div");
    board.className = "downstack-route-board replay-coach-route-board";
    board.setAttribute("role", "img");
    board.setAttribute("aria-label", "Resulting board after move " + (index + 1) + " with " + step.piece);
    for (let cellIndex = 20 * 10; cellIndex < step.board.length; cellIndex += 1) {
      const cell = document.createElement("i");
      if (step.garbageMask[cellIndex] === 1) cell.classList.add("is-garbage");
      else if (step.board[cellIndex] === 1) cell.classList.add("is-locked");
      board.append(cell);
    }
    const detail = document.createElement("span");
    detail.className = "replay-coach-route-detail";
    detail.textContent = describeDownstackRouteStage({
      piece: step.piece,
      linesCleared: step.linesCleared,
      garbageRowsCleared: step.garbageRowsCleared,
      remainingGarbageRows: step.remainingGarbageRows,
    });
    panel.append(label, board, detail);
    return panel;
  });

  const controls = document.createElement("div");
  controls.className = "replay-coach-route-controls";
  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "BACK";
  const play = document.createElement("button");
  play.type = "button";
  play.textContent = "PLAY REPLAY";
  play.hidden = !routeCanBeReplayed;
  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "NEXT MOVE";
  controls.append(previous, play, next);

  let currentMove = 0;
  let currentFrame = 0;
  const stop = () => {
    if (replayCoachRouteDemoTimer !== null) {
      window.clearInterval(replayCoachRouteDemoTimer);
      replayCoachRouteDemoTimer = null;
    }
    play.textContent = "PLAY REPLAY";
  };
  const showStaticMove = () => {
    stages.forEach((stage, index) => { stage.hidden = index !== currentMove; });
    animationBoard.hidden = true;
    status.textContent = "MOVE " + (currentMove + 1) + " OF " + stages.length + " · RESULTING BOARD";
    previous.disabled = currentMove === 0;
    next.disabled = currentMove === stages.length - 1;
  };
  const showFrame = (frameIndex: number) => {
    const frame = frames[frameIndex];
    if (!frame) return;
    currentFrame = frameIndex;
    currentMove = frame.move - 1;
    stages.forEach((stage, index) => { stage.hidden = index !== currentMove; });
    animationBoard.hidden = false;
    const activeCells = new Set(
      frame.activePiece
        ? pieceCells(frame.activePiece).map(cell => cell.y * 10 + cell.x)
        : [],
    );
    for (let offset = 0; offset < animationCells.length; offset += 1) {
      const boardIndex = 20 * 10 + offset;
      const cell = animationCells[offset]!;
      cell.className = "replay-coach-route-cell";
      if (frame.garbageMask[boardIndex] === 1) cell.classList.add("is-garbage");
      else if (frame.board[boardIndex] === 1) cell.classList.add("is-locked");
      if (activeCells.has(boardIndex)) cell.classList.add("is-active");
    }
    status.textContent = "MOVE " + frame.move + " OF " + route.length + " · " + frame.action;
    animationBoard.setAttribute("aria-label", "Move " + frame.move + " of " + route.length + ": " + frame.action);
    animationBoard.dataset.routeReplay = "verified";
    animationBoard.dataset.routeExecution = "canonical";
    animationBoard.dataset.routeFrame = String(frameIndex);
    animationBoard.dataset.routeMove = String(frame.move);
    animationBoard.dataset.routeAction = frame.action;
    previous.disabled = frame.move === 1;
    next.disabled = frame.move === route.length;
  };
  const firstFrameForMove = (move: number) => frames.findIndex(frame => frame.move === move);
  previous.addEventListener("click", () => {
    stop();
    currentMove = Math.max(0, currentMove - 1);
    if (routeCanBeReplayed) showFrame(firstFrameForMove(currentMove + 1));
    else showStaticMove();
  });
  next.addEventListener("click", () => {
    stop();
    currentMove = Math.min(stages.length - 1, currentMove + 1);
    if (routeCanBeReplayed) showFrame(firstFrameForMove(currentMove + 1));
    else showStaticMove();
  });
  play.addEventListener("click", () => {
    if (!routeCanBeReplayed) return;
    if (replayCoachRouteDemoTimer !== null) {
      stop();
      return;
    }
    if (currentFrame >= frames.length - 1) currentFrame = 0;
    play.textContent = "PAUSE";
    showFrame(currentFrame);
    replayCoachRouteDemoTimer = window.setInterval(() => {
      if (currentFrame >= frames.length - 1) {
        stop();
        return;
      }
      showFrame(currentFrame + 1);
      if (currentFrame >= frames.length - 1) stop();
    }, 180);
  });

  replayCoachRouteDemo.append(heading, status, animationBoard, ...stages, controls);
  if (routeCanBeReplayed) showFrame(0);
  else showStaticMove();
}


function renderCheeseDownstackCoaching(
  observations: ReturnType<typeof inspectReplayDownstackOpportunities>,
  sourceReplay: ReplayRecord,
  placementResults: ReturnType<typeof inspectReplayPlacementOpportunities>,
  analytics: ReturnType<typeof deriveReplayAnalytics>,
): void {
  replayAnalyticsElement.replaceChildren();
  replayCoachVisualSummary.hidden = false;
  replayCoachRunRecap.textContent = "This review uses your complete recorded run, including every confirmed placement."; 
  replayCoachRunMetrics.replaceChildren();
  replayCoachVisualBoards.replaceChildren();
  renderCoachRouteDemonstration(null, null, null);
  replayCoachVisualTitle.textContent = "Reviewing your run";
  replayCoachVisualCopy.textContent = "Checking the actual board and piece queue at selected moments.";
  replayCoachVisualNext.textContent = "Choose a move below to inspect the board and see what the next piece can do.";
  replayCoachJumpButton.disabled = true;
  replayCoachPracticeButton.hidden = true;
  replayCoachPracticeButton.onclick = null;
  delete replayCoachPracticeButton.dataset.coachPracticeKind;
  replayCoachPracticeNote.hidden = true;
  replayCoachFocusTick = null;

  const heading = document.createElement("p");
  heading.className = "replay-analytics-note";
  heading.textContent = "DOWNSTACK REVIEW · Checks the actual queue for immediate clears, two-piece setups and, when needed, a bounded three-piece recovery example. These are geometric possibilities, not move rankings.";
  replayAnalyticsElement.append(heading);

  if (observations.length === 0) {
    const empty = document.createElement("p");
    empty.className = "replay-analytics-note";
    empty.textContent = "No confirmed Cheese placements were available to review.";
    replayAnalyticsElement.append(empty);
    replayCoachRunRecap.textContent = "No completed Cheese result was available to summarise.";
    replayCoachVisualTitle.textContent = "No move could be reviewed";
    replayCoachVisualCopy.textContent = "This replay did not contain a confirmed Cheese placement for the coach to inspect.";
    replayCoachVisualNext.textContent = "Try another Cheese run and open its replay review after the result.";
    return;
  }

  const comparableTicks = new Set(placementResults
    .filter(result => result.continuation?.observedPlacement !== null && result.continuation?.observedPlacement !== undefined)
    .map(result => result.tick));
  const comparableObservations = observations.filter(observation => comparableTicks.has(observation.tick));
  const focusPool = comparableObservations.length > 0 ? comparableObservations : observations;
  const noImmediateClear = focusPool.filter((observation) =>
    observation.nextPiece !== null && observation.nextPiece.placementsClearingGarbage === 0,
  );
  const changedOpenings = focusPool.filter((observation) => observation.openingChanges.length > 0);
  const alternativesWithMoreOptions = focusPool.filter((observation) =>
    (observation.placementImpact?.alternativeLandingsWithMoreOptions ?? 0) > 0,
  );
  const blockedAndNoClear = noImmediateClear.find((observation) =>
    observation.openingChanges.some((change) => change.blockedColumns.length > 0),
  );
  const setupFocus = noImmediateClear.find((observation) =>
    (observation.twoPieceSetup?.setupRoutes ?? 0) > 0,
  );
  const recoveryFocus = noImmediateClear.find((observation) =>
    observation.threePieceRecovery?.example !== null && observation.threePieceRecovery?.example !== undefined,
  );
  // Route searches are sampled independently from placement-continuation
  // analysis. Do not discard a verified route just because its lock is absent
  // from the separate continuation sample.
  const multiPieceFocus = observations.find((observation) =>
    observation.multiPieceRoute?.status === "found" &&
    (observation.multiPieceRoute.route?.length ?? 0) >= 2,
  );
  const alternativeFocus = alternativesWithMoreOptions[0];
  const alternativeContinuationFocus = comparableObservations.find(observation => {
    const result = placementResults.find(candidate => candidate.tick === observation.tick);
    return result?.continuation?.observedPlacement !== null &&
      result?.continuation?.observedPlacement !== undefined &&
      result.continuation.maximumAlternative.landingCount > result.continuation.observedPlacement.landingCount;
  });
  const noClearFocus = noImmediateClear[0];
  const openingFocus = changedOpenings[0];
  const focusObservation = alternativeContinuationFocus ?? blockedAndNoClear ?? alternativeFocus ?? setupFocus ??
    recoveryFocus ?? multiPieceFocus ?? noClearFocus ?? openingFocus ?? focusPool[0] ?? observations[0];

  replayCoachFocusTick = focusObservation.tick;
  const routeDemoObservation = focusObservation.multiPieceRoute?.route?.length
    ? focusObservation
    : multiPieceFocus;
  const attemptedMultiPieceSearches = observations
    .map(observation => observation.multiPieceRoute)
    .filter(result => result?.status === "not-found-within-search");
  const routeSearchMessage = routeDemoObservation
    ? null
    : attemptedMultiPieceSearches.length > 0
      ? "No multi-piece route was found within the bounded searches. This does not prove that no route exists. Across " +
        attemptedMultiPieceSearches.length + " sampled position(s), the searches examined " +
        attemptedMultiPieceSearches.reduce((total, result) => total + result.nodesExpanded, 0) +
        " board states and " +
        attemptedMultiPieceSearches.reduce((total, result) => total + result.candidatesExamined, 0) +
        " landing candidates."
      : "No multi-piece search was run at the sampled positions: a shorter clear route was already available, or fewer than four known pieces remained. This review does not infer that a longer route is impossible.";
  const routeDemoRoute = routeDemoObservation?.multiPieceRoute?.route ?? null;
  const routeMatchesActualContinuation = Boolean(routeDemoObservation && routeDemoRoute && matchesObservedDownstackContinuation(routeDemoRoute, routeDemoObservation.tick, observations));
  renderCoachRouteDemonstration(
    routeDemoRoute,
    routeDemoObservation?.tick ?? null,
    routeDemoObservation?.routeStartState ?? null,
    routeSearchMessage,
    routeMatchesActualContinuation,
  );

  let simpleTitle = "Review this board position";
  let simpleCopy = "The coach found a position worth inspecting in this replay.";
  let nextStep = "Compare the two boards and check whether the next piece can reach an original garbage opening.";
  if (alternativeContinuationFocus && focusObservation === alternativeContinuationFocus) {
    const evidence = placementResults.find(result => result.tick === alternativeContinuationFocus.tick)?.continuation;
    if (evidence?.observedPlacement) {
      const additionalOptions = evidence.maximumAlternative.landingCount - evidence.observedPlacement.landingCount;
      simpleTitle = "A different landing left more options for the next piece";
      simpleCopy = "A sampled landing for your " + alternativeContinuationFocus.lockedPiece.type +
        " left the next " + evidence.nextPiece + " with " + evidence.maximumAlternative.landingCount +
        " possible landings instead of " + evidence.observedPlacement.landingCount +
        " (" + additionalOptions + " more). This measures immediate untimed options only.";
      nextStep = "Try the highlighted alternative from this exact starting position, then compare the resulting board.";
    }
  } else if (blockedAndNoClear?.nextPiece && focusObservation === blockedAndNoClear) {
    simpleTitle = "The next piece could not clear garbage straight away";
    simpleCopy = "Your " + blockedAndNoClear.lockedPiece.type +
      " filled part of a row that still contained original garbage. The next " +
      blockedAndNoClear.nextPiece.piece + " had no direct garbage-clearing landing from the resulting board.";
    nextStep = "Before locking the next piece, check that at least one garbage opening remains reachable.";
  } else if (alternativeFocus?.placementImpact && focusObservation === alternativeFocus) {
    const impact = alternativeFocus.placementImpact;
    simpleTitle = "A different landing left more options for the next piece";
    simpleCopy = "After your " + impact.lockedPiece + " placement, the next " + impact.nextPiece +
      " had " + impact.actualNextPieceClearOptions + " direct garbage-clearing option(s). " +
      impact.alternativeLandingsWithMoreOptions +
      " sampled alternative landing(s) left more immediate options.";
    nextStep = "Compare the boards, then check whether the alternative actually opens a reachable garbage clear. More options alone do not prove a better move.";
  } else if (setupFocus?.nextPiece && setupFocus.twoPieceSetup && focusObservation === setupFocus) {
    simpleTitle = "The clear needs two pieces";
    simpleCopy = "The next " + setupFocus.nextPiece.piece +
      " cannot clear garbage immediately, but the actual next two pieces have a demonstrated setup route.";
    nextStep = "Place the first piece to preserve access to the opening, then use the next piece to clear it.";
  } else if (recoveryFocus?.nextPiece && recoveryFocus.threePieceRecovery?.example && focusObservation === recoveryFocus) {
    simpleTitle = "A three-piece recovery route exists";
    simpleCopy = "There is no immediate clear for the next " + recoveryFocus.nextPiece.piece +
      ", but the next three pieces have a demonstrated route to original garbage.";
    nextStep = "Follow the displayed stages and check how each placement changes the open gaps.";
  } else if (multiPieceFocus?.multiPieceRoute?.route && focusObservation === multiPieceFocus) {
    const route = multiPieceFocus.multiPieceRoute;
    const comparison = route.comparisons[0];
    const coveredTrace = comparison?.residueTraces.find(trace =>
      trace.initialPlayerCellsAboveHole > 0 &&
      trace.residueClearedByLineClear &&
      trace.residueClearedAtPlacement !== null &&
      trace.garbageRowClearedAtPlacement !== null,
    );
    const subsequentTrace = coveredTrace
      ? comparison?.residueTraces.find(trace =>
          trace.initialGarbageRow > coveredTrace.initialGarbageRow &&
          trace.holeColumn !== coveredTrace.holeColumn &&
          trace.garbageRowClearedAtPlacement !== null &&
          trace.garbageRowClearedAtPlacement > coveredTrace.garbageRowClearedAtPlacement!,
        )
      : undefined;
    const insight = describeDownstackRecoveryRoute({
      pieces: route.pieces.slice(0, route.route.length),
      placementsToFirstGarbageClear: comparison?.placementsToFirstGarbageClear ?? route.route.length,
      peakMaxHeightIncrease: comparison?.peakMaxHeightIncrease ?? 0,
      finalMaxHeightDelta: comparison?.finalMaxHeightDelta ?? 0,
      ...(coveredTrace ? {
        coveredOpening: {
          holeColumn: coveredTrace.holeColumn,
          coverBlocks: coveredTrace.initialPlayerCellsAboveHole,
          coverRemovedAtPlacement: coveredTrace.residueClearedAtPlacement!,
          garbageRowClearedAtPlacement: coveredTrace.garbageRowClearedAtPlacement!,
        },
        ...(subsequentTrace ? {
          subsequentGarbageClear: {
            holeColumn: subsequentTrace.holeColumn,
            placement: subsequentTrace.garbageRowClearedAtPlacement!,
          },
        } : {}),
      } : {}),
    });
    simpleTitle = insight.title;
    simpleCopy = insight.explanation;
    nextStep = insight.nextStep;
  } else if (noClearFocus?.nextPiece && focusObservation === noClearFocus) {
    simpleTitle = "No immediate clear was found";
    simpleCopy = "The next " + noClearFocus.nextPiece.piece +
      " had no direct garbage-clearing landing in the positions the coach checked.";
    nextStep = "Look at the following preview and plan a setup instead of forcing a blocked clear.";
  } else if (openingFocus && focusObservation === openingFocus) {
    simpleTitle = "Your placement changed a garbage opening";
    simpleCopy = "Your piece filled some empty cells in a row that still contained original garbage.";
    nextStep = "Check which gaps remain open before locking the next piece. Covering an opening is not automatically a mistake.";
  }

  const expectedResult = sourceReplay.expected_result;
  const targetGarbageRows = sourceReplay.challenge?.mode === "cheese"
    ? sourceReplay.challenge.garbage_height
    : null;
  const clearedGarbageRows = expectedResult?.garbage_rows_cleared;
  if (typeof targetGarbageRows === "number" && typeof clearedGarbageRows === "number") {
    replayCoachRunRecap.textContent = "You cleared " + clearedGarbageRows + " of " +
      targetGarbageRows + " original garbage rows" +
      (expectedResult?.failure_reason === "hidden_row_topout" ? " before the stack reached the top." : ".") +
      (typeof expectedResult?.lines_cleared === "number" ? " You cleared " + expectedResult.lines_cleared + " lines in total." : "");
  } else {
    replayCoachRunRecap.textContent = "This review follows the board and piece queue from your recorded run.";
  }
  replayCoachRunRecap.textContent += " The move list covers " + replayMoveReviewEntries.length +
    " placements; key moments were checked across the full run, with " +
    replayKeyMoments.length + " moments flagged for a closer look.";
  const wholeRunMetrics: [string, string][] = [
    ["RUN TIME", formatTime(analytics.durationTicks)],
    ["LINES CLEARED", analytics.linesCleared.toLocaleString()],
    ["PIECES PLACED", analytics.piecesLocked.toLocaleString()],
    ["AVERAGE LINES / PIECE", analytics.linesPerPiece === null ? "—" : analytics.linesPerPiece.toFixed(2)],
    ["LEFT MOVES", analytics.inputs.leftPresses.toLocaleString()],
    ["RIGHT MOVES", analytics.inputs.rightPresses.toLocaleString()],
    ["SOFT DROPS", analytics.inputs.softDropPresses.toLocaleString()],
    ["ROTATIONS", analytics.inputs.rotationPresses.toLocaleString()],
    ["HARD DROPS", analytics.inputs.hardDropPresses.toLocaleString()],
    ["HOLDS", analytics.inputs.holdPresses.toLocaleString()],
    ["TOTAL ACTION INPUTS", analytics.inputs.totalActionInputs.toLocaleString()],
  ];
  for (const [label, value] of wholeRunMetrics) {
    const item = document.createElement("div");
    item.className = "replay-coach-run-metric";
    const caption = document.createElement("span");
    caption.textContent = label;
    const metric = document.createElement("strong");
    metric.textContent = value;
    item.append(caption, metric);
    replayCoachRunMetrics.append(item);
  }
  const metricNote = document.createElement("p");
  metricNote.className = "replay-coach-visual-caveat";
  metricNote.textContent = "These totals cover the entire replay. Input counts show recorded actions, not whether every action succeeded.";
  replayCoachRunMetrics.append(metricNote);
  replayCoachVisualTitle.textContent = simpleTitle;
  replayCoachVisualCopy.textContent = simpleCopy;
  replayCoachVisualNext.textContent = nextStep;
  replayCoachJumpButton.disabled = false;
  replayCoachJumpButton.onclick = () => {
    if (!replayPlayback) return;
    replayPlaybackRunning = false;
    replayPlaybackAccumulator = 0;
    replayPlaybackPreviousFrameTime = null;
    replayPlayButton.textContent = "PLAY";
    renderReplayPlayback(replayPlayback.seek(focusObservation.tick + 1));
    replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const practiceObservation = focusObservation.practiceState && focusObservation.practicePlacements
    ? focusObservation
    : null;
  if (practiceObservation?.practiceState && practiceObservation.practicePlacements) {
    const practiceScenario = createReplayDownstackScenario(
      practiceObservation.practiceState,
      practiceObservation.tick,
      practiceObservation.practicePlacements,
    );
    replayCoachPracticeButton.hidden = false;
    replayCoachPracticeButton.dataset.coachPracticeTick = String(practiceObservation.tick);
    const practiceMoveNumber = findReplayMoveNumber(replayMoveReviewEntries, practiceObservation.tick);
    const practicePositionLabel = practiceMoveNumber === null
      ? "tick " + practiceObservation.tick
      : "move " + practiceMoveNumber;
    replayCoachPracticeButton.textContent = "PRACTISE A CLEAR ROUTE · " +
      (practiceMoveNumber === null ? "TICK " + practiceObservation.tick : "MOVE " + practiceMoveNumber);
    replayCoachPracticeNote.textContent =
      "Starts from the board after " + practicePositionLabel +
      " and uses the actual upcoming pieces from your replay.";
    replayCoachPracticeNote.hidden = false;
    replayCoachPracticeButton.onclick = () => {
      startTrainingScenario(practiceScenario, sourceReplay);
      if (completeLineTrainingMode && completeLineScenario === practiceScenario) {
        lastReplay = sourceReplay;
        exportReplayButton.hidden = false;
      }
    };
  }

  const summaryMetrics = document.createElement("p");
  summaryMetrics.className = "replay-analytics-note";
  summaryMetrics.textContent = "Sampled " + observations.length + " confirmed lock(s) from this replay. " +
    noImmediateClear.length + " sampled positions had no immediate clear; " +
    changedOpenings.length + " changed a surviving garbage opening; " +
    alternativesWithMoreOptions.length + " actual landings had sampled alternatives with more immediate options.";
  replayAnalyticsElement.append(summaryMetrics);

  for (const observation of observations) {
    const item = document.createElement("div");
    item.className = "replay-analytics-item";
    const caption = document.createElement("span");
    caption.textContent = "AT SIMULATION TICK " + observation.tick;
    const metric = document.createElement("strong");
    if (observation.nextPiece) {
      const next = observation.nextPiece;
      metric.textContent = next.piece + " · " + next.placementsClearingGarbage +
        "/" + next.candidatePlacements + " options clear garbage";
    } else {
      metric.textContent = "RUN ENDED";
    }
    item.append(caption, metric);
    replayAnalyticsElement.append(item);

    const detail = document.createElement("p");
    detail.className = "replay-analytics-note";
    const openingColumns = observation.openings
      .map((opening) => opening.columns.map((column) => column + 1).join("/"))
      .join(" → ");
    const openingText = openingColumns
      ? "Remaining openings, top to bottom (columns 1–10): " + openingColumns + ". "
      : "No original garbage openings remain. ";
    const landingCoordinates = (cells: Array<{ x: number; y: number }>) => {
      const columns = [...new Set(cells.map((cell) => cell.x + 1))].sort((a, b) => a - b);
      const rows = [...new Set(cells.map((cell) => cell.y + 1))].sort((a, b) => a - b);
      return "columns " + columns.join(", ") + ", rows " + rows.join(", ");
    };
    const nextExample = observation.nextPiece?.example;
    const nextRouteText = nextExample
      ? " One reachable clear route from this replay position: " +
        observation.nextPiece!.piece + " occupies " + landingCoordinates(nextExample.landingCells) +
        " and clears " + nextExample.garbageRowsCleared + " original-garbage row(s). " +
        "Inputs from this position: " + formatDownstackInputPath(nextExample.inputPath) +
        ". This is a geometric witness, not a fastest or best move."
      : "";
    const nextText = observation.nextPiece
      ? observation.nextPiece.placementsClearingGarbage > 0
        ? "The next " + observation.nextPiece.piece + " has " +
          observation.nextPiece.placementsClearingGarbage +
          " untimed landing options that remove original garbage; the largest single clear removes " +
          observation.nextPiece.maximumGarbageRowsFromOnePlacement + " row(s)." + nextRouteText + " "
        : "No immediate single-placement garbage clear was found for the next " +
          observation.nextPiece.piece + ". "
      : "There is no next piece because the run ended on this placement. ";
    const openingChangeText = observation.openingChanges.length > 0
      ? "Empty cells in a surviving original-garbage row changed after your " + observation.lockedPiece.type + " lock: " +
        observation.openingChanges.map((change) =>
          "original-garbage row " + (change.row + 1) +
          (change.afterRow !== change.row ? " moved to row " + (change.afterRow + 1) : "") +
          " had previously empty column(s) " + change.blockedColumns.map((column) => column + 1).join(", ") +
          " filled; remaining empty column(s): " +
          (change.remainingColumns.length > 0
            ? change.remainingColumns.map((column) => column + 1).join(", ")
            : "none") + ".",
        ).join(" ")
      : "This lock did not fill any previously empty cells in surviving original-garbage rows. ";
    const impact = observation.placementImpact;
    const impactText = impact
      ? "Placement effect: your " + impact.lockedPiece + " landing left " +
        impact.actualNextPieceClearOptions + " direct garbage-clearing option(s) for the next " +
        impact.nextPiece + ". There were " + impact.candidateLandings +
        " untimed reachable landings; this review checked the actual landing plus " +
        impact.sampledAlternativeLandings + " sampled alternatives. Across those evaluated landings, the next piece had between " +
        impact.minimumNextPieceClearOptions + " and " + impact.maximumNextPieceClearOptions +
        " direct clear option(s); " + impact.alternativeLandingsWithMoreOptions +
        " of the sampled alternatives left more immediate options. More immediate clears are not automatically better overall. "
      : "";
    const multiRoute = observation.multiPieceRoute?.status === "found"
      ? observation.multiPieceRoute
      : null;
    const routeComparison = multiRoute?.comparisons[0];
    const residueTraces = routeComparison?.residueTraces ?? [];
    const residueWithInitialCover = residueTraces.filter((trace) => trace.initialPlayerCellsAboveHole > 0);
    const residueEvidenceText = residueWithInitialCover.length > 0
      ? " Per-hole residue trace for this displayed route: " +
        residueWithInitialCover.map((trace) => {
          const opening = "column " + (trace.holeColumn + 1) +
            " of original garbage row " + (trace.initialGarbageRow + 1);
          if (trace.garbageRowClearedAtPlacement !== null) {
            return opening + " was cleared at placement " + trace.garbageRowClearedAtPlacement +
              "; this does not by itself establish whether covering it earlier was efficient.";
          }
          if (trace.residueClearedAtPlacement !== null && trace.residueClearedByLineClear) {
            return opening + " had " + trace.initialPlayerCellsAboveHole +
              " player cell(s) above it initially; a line clear removed that residue at placement " +
              trace.residueClearedAtPlacement + ".";
          }
          if (trace.finalPlayerCellsAboveHole !== null && trace.finalPlayerCellsAboveHole > 0) {
            return opening + " still has " + trace.finalPlayerCellsAboveHole +
              " player cell(s) above the hole after the displayed route.";
          }
          if (trace.residueClearedAtPlacement !== null) {
            return opening + " no longer had residue above it after placement " +
              trace.residueClearedAtPlacement + "; the exact cause is not established.";
          }
          return opening + " could not be followed to a final row in this route.";
        }).join(" ")
      : "";
    const seenFirstPlacements = new Set<string>();
    const distinctFirstPlacementComparisons = multiRoute
      ? multiRoute.comparisons.filter((comparison, index) => {
          const first = multiRoute.routes[index]?.[0]?.landing;
          if (!first || !comparison) return false;
          const key = first.type + ":" + first.orientation + ":" + first.x + ":" + first.y;
          if (seenFirstPlacements.has(key)) return false;
          seenFirstPlacements.add(key);
          return true;
        })
      : [];
    const openAfterFirstCounts = distinctFirstPlacementComparisons.map((comparison) =>
      comparison.firstPlacementOpeningAccess.filter((opening) => opening.status === "still-open").length,
    );
    const coveredAfterFirstCounts = distinctFirstPlacementComparisons.map((comparison) =>
      comparison.firstPlacementOpeningAccess.filter((opening) => opening.status === "covered-by-first-placement").length,
    );
    const placementCounts = distinctFirstPlacementComparisons.map((comparison) =>
      comparison.placementsToFirstGarbageClear,
    );
    const routeCounterfactualText = distinctFirstPlacementComparisons.length > 1
      ? " Same starting board and exact preview, different first-placement witnesses: " +
        distinctFirstPlacementComparisons.length + " distinct first placements left between " +
        Math.min(...openAfterFirstCounts) + " and " + Math.max(...openAfterFirstCounts) +
        " initially open garbage holes accessible, while covering between " +
        Math.min(...coveredAfterFirstCounts) + " and " + Math.max(...coveredAfterFirstCounts) +
        " of those holes. Their demonstrated routes reached a garbage clear in " +
        Math.min(...placementCounts) + "–" + Math.max(...placementCounts) +
        " placements. These are retained, bounded witnesses, not an exhaustive counterfactual or proof that one first move is better."
      : "";
    const multiRouteText = multiRoute?.route && multiRoute.route.length >= 4
      ? " Bounded " + multiRoute.route.length + "-piece recovery witness: " +
        multiRoute.pieces.slice(0, multiRoute.route.length).join(" → ") +
        " clears original garbage after " + multiRoute.route.length + " placements. It examined " +
        multiRoute.nodesExpanded + " board states and " + multiRoute.candidatesExamined +
        " landing candidates. " +
        (multiRoute.searchComplete
          ? "The retained deduplicated search completed within its limits; the route is not timed or optimal."
          : "The search hit candidate-sampling, node-budget or route-count limits; this is a witness, not a best-route verdict.") +
        routeCounterfactualText + residueEvidenceText
      : "";
    const recovery = observation.threePieceRecovery;
    const recoveryText = recovery
      ? recovery.example
        ? "Three-piece recovery example: after no immediate clear or two-piece setup was found, the bounded search found " +
          recovery.firstPiece + " at columns " +
          [...new Set(recovery.example.firstLandingCells.map((cell) => cell.x + 1))].sort((a, b) => a - b).join(", ") +
          ", then " + recovery.secondPiece + " at columns " +
          [...new Set(recovery.example.secondLandingCells.map((cell) => cell.x + 1))].sort((a, b) => a - b).join(", ") +
          ", then " + recovery.thirdPiece + " at columns " +
          [...new Set(recovery.example.thirdLandingCells.map((cell) => cell.x + 1))].sort((a, b) => a - b).join(", ") +
          " to clear " + recovery.example.garbageRowsClearedByThird + " original-garbage row(s). " +
          "Inputs from this replay position: " + formatDownstackInputPath(recovery.example.firstInputPath) +
          "; later-piece inputs from spawn: " + formatDownstackInputPath(recovery.example.secondInputPath) +
          " → " + formatDownstackInputPath(recovery.example.thirdInputPath) +
          ". This is one untimed geometric witness, not a recommended route. "
        : "No three-piece recovery witness was found in this bounded search of up to " +
          recovery.sampledFirstLandings + " first-piece landings and up to " +
          recovery.maximumSecondLandingsPerFirst + " second-piece landings per first placement. That does not prove no recovery route exists. "
      : "";
    const setup = observation.twoPieceSetup;
    const setupText = setup
      ? setup.setupRoutes > 0
        ? (() => {
            const example = setup.example;
            const witness = example
              ? " Example route: " + setup.firstPiece + " (rotation " + example.firstLanding.orientation +
                ") occupies " + landingCoordinates(example.firstLandingCells) + ", then " + setup.secondPiece +
                " (rotation " + example.secondLanding.orientation + ") occupies " +
                landingCoordinates(example.secondLandingCells) + " and clears " +
                example.garbageRowsClearedBySecond + " original-garbage row(s). " +
                "Inputs from this replay position: " + formatDownstackInputPath(example.firstInputPath) +
                "; second-piece inputs from spawn: " + formatDownstackInputPath(example.secondInputPath) + "."
              + (example.openingChanges.length > 0
                ? " Opening change after the first placement: " + example.openingChanges.map((change) =>
                    "row " + (change.row + 1) +
                    (change.afterRow !== change.row ? " (now row " + (change.afterRow + 1) + ")" : "") +
                    " went from columns " + change.beforeColumns.map((column) => column + 1).join(", ") +
                    " to " + change.afterColumns.map((column) => column + 1).join(", "),
                  ).join("; ") + "."
                : " The first placement did not change the recorded row openings; the route comes from its effect on the landing surface.")
              : "";
            return "Two-piece setup found: " + setup.firstPiece + " then " + setup.secondPiece +
              " has " + setup.firstPlacementsWithRoute + " first-piece placement(s) that preserve a route, across " +
              setup.setupRoutes + " landing pairs." + witness +
              " This is one geometric example, not a recommended move.";
          })()
        : "No two-piece no-hold setup route was found for " + setup.firstPiece + " then " +
          setup.secondPiece + " in this geometric search. That does not prove no route exists."
      : "A second preview piece was unavailable for route inspection.";
    detail.textContent = openingText + openingChangeText + " " + nextText + impactText + setupText + recoveryText + multiRouteText;
    replayAnalyticsElement.append(detail);

    const reviewButton = document.createElement("button");
    reviewButton.type = "button";
    reviewButton.className = "replay-review-jump";
    reviewButton.dataset.downstackReviewTick = String(observation.tick);
    reviewButton.textContent = "REVIEW THIS POSITION · STEP " + (observation.tick + 1);
    reviewButton.addEventListener("click", () => {
      if (!replayPlayback) return;
      replayPlaybackRunning = false;
      replayPlaybackAccumulator = 0;
      replayPlaybackPreviousFrameTime = null;
      renderReplayPlayback(replayPlayback.seek(observation.tick + 1));
      replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    replayAnalyticsElement.append(reviewButton);

    if (observation.practiceState && observation.practicePlacements) {
      const practiceScenario = createReplayDownstackScenario(
        observation.practiceState,
        observation.tick,
        observation.practicePlacements,
      );
      const history = document.createElement("p");
      history.className = "replay-analytics-note";
      history.dataset.downstackPositionHistory = practiceScenario.scenarioKey;
      renderDownstackPositionHistory(history, practiceScenario.scenarioKey);
      replayAnalyticsElement.append(history);

      const practiceButton = document.createElement("button");
      practiceButton.type = "button";
      practiceButton.className = "replay-review-jump";
      practiceButton.dataset.downstackPracticeTick = String(observation.tick);
      practiceButton.dataset.downstackScenarioKey = practiceScenario.scenarioKey;
      practiceButton.dataset.downstackWitnessWindow = String(practiceScenario.maxPlacements);
      practiceButton.textContent = "PRACTISE THIS POSITION · " + observation.practicePlacements + " PIECE(S)";
      practiceButton.addEventListener("click", () => {
        startTrainingScenario(practiceScenario, sourceReplay);
        // The review action owns this source replay. Reassert its export state
        // after the training transition so unrelated practice UI state cannot
        // hide the original replay while the derived attempt is active.
        if (completeLineTrainingMode && completeLineScenario === practiceScenario) {
          lastReplay = sourceReplay;
          exportReplayButton.hidden = false;
        }
      });
      replayAnalyticsElement.append(practiceButton);
    }

    if (multiRoute?.route && multiRoute.route.length >= 4) {
      const routeVisual = document.createElement("div");
      routeVisual.className = "downstack-route-visual downstack-route-visual-multi";
      routeVisual.tabIndex = 0;
      routeVisual.setAttribute("aria-label", "Bounded multi-piece downstack route, one post-lock board per placement. Scroll horizontally to inspect each step.");

      const seenLandingKeys = new Set<string>();
      const primaryLanding = multiRoute.route[0]?.landing;
      if (primaryLanding) {
        seenLandingKeys.add(primaryLanding.type + ":" + primaryLanding.orientation + ":" + primaryLanding.x + ":" + primaryLanding.y);
      }
      const firstPlacementAlternatives = multiRoute.routes
        .map((route, index) => ({ route, comparison: multiRoute.comparisons[index] }))
        .filter((entry): entry is { route: typeof multiRoute.routes[number]; comparison: typeof multiRoute.comparisons[number] } => {
          const first = entry.route[0]?.landing;
          if (!first) return false;
          const key = first.type + ":" + first.orientation + ":" + first.x + ":" + first.y;
          if (seenLandingKeys.has(key)) return false;
          seenLandingKeys.add(key);
          return true;
        })
        .slice(0, 3);
      if (firstPlacementAlternatives.length > 0) {
        const alternativesHeading = document.createElement("p");
        alternativesHeading.className = "replay-analytics-note downstack-route-alternatives-heading";
        alternativesHeading.textContent = "OTHER RETAINED FIRST-PLACEMENT WITNESSES · SAME STARTING BOARD AND PREVIEW";
        routeVisual.append(alternativesHeading);
        for (const [index, alternative] of firstPlacementAlternatives.entries()) {
          const step = alternative.route[0];
          const comparison = alternative.comparison;
          const panel = document.createElement("div");
          panel.className = "downstack-route-stage";
          const label = document.createElement("strong");
          const stillOpen = comparison.firstPlacementOpeningAccess.filter((opening) => opening.status === "still-open").length;
          const covered = comparison.firstPlacementOpeningAccess.filter((opening) => opening.status === "covered-by-first-placement").length;
          label.textContent = "ALT " + (index + 1) + " · " + step.piece +
            " · COL " + (step.landing.x + 1) + " · ROT " + step.landing.orientation;
          const board = document.createElement("div");
          board.className = "downstack-route-board";
          board.setAttribute("role", "img");
          board.setAttribute("aria-label", "Board after alternative first placement " + (index + 1) + " with " + step.piece);
          for (let cellIndex = 20 * 10; cellIndex < step.board.length; cellIndex += 1) {
            const cell = document.createElement("i");
            if (step.garbageMask[cellIndex] === 1) cell.classList.add("is-garbage");
            else if (step.board[cellIndex] === 1) cell.classList.add("is-locked");
            board.append(cell);
          }
          const note = document.createElement("span");
          note.className = "replay-analytics-note";
          note.textContent = stillOpen + " holes remain open · " + covered + " covered by first placement. " +
            "ROUTE WITNESS · " + comparison.originalGarbageRowsCleared + " original-garbage row(s) cleared in " +
            comparison.placementsToFirstGarbageClear + " placement(s) · " + comparison.totalLinesCleared +
            " total line(s) · peak maximum height " +
            (comparison.peakMaxHeightIncrease > 0 ? "+" : "") + comparison.peakMaxHeightIncrease +
            " · " + comparison.finalHoles + " hole(s) remain in the resulting board.";
          panel.append(label, board, note);
          routeVisual.append(panel);
        }
      }

      for (const [index, step] of multiRoute.route.entries()) {
        const panel = document.createElement("div");
        panel.className = "downstack-route-stage";
        const label = document.createElement("strong");
        label.textContent = (index + 1) + " · " + step.piece +
          (step.linesCleared > 0 ? " · " + step.linesCleared + "L" : "");
        const board = document.createElement("div");
        board.className = "downstack-route-board";
        board.setAttribute("role", "img");
        board.setAttribute("aria-label", "Board after placement " + (index + 1) + " with " + step.piece);
        for (let cellIndex = 20 * 10; cellIndex < step.board.length; cellIndex += 1) {
          const cell = document.createElement("i");
          if (step.garbageMask[cellIndex] === 1) cell.classList.add("is-garbage");
          else if (step.board[cellIndex] === 1) cell.classList.add("is-locked");
          board.append(cell);
        }
        panel.append(label, board);
        routeVisual.append(panel);
      }
      const explanation = document.createElement("p");
      explanation.className = "replay-analytics-note";
      explanation.textContent = "Each panel shows the board after that placement and line-clear/refill resolution. The final panel is the first demonstrated original-garbage clear. These are post-lock snapshots from an untimed geometric search, not a timed execution recommendation.";
      routeVisual.append(explanation);
      replayAnalyticsElement.append(routeVisual);
    }

    if (recovery?.example) {
      const example = recovery.example;
      const route = document.createElement("div");
      route.className = "downstack-route-visual";
      const stages = [
        { label: "1 · FIRST PIECE", piece: recovery.firstPiece, cells: example.firstLandingCells, state: example.stages[0] },
        { label: "2 · SETUP PIECE", piece: recovery.secondPiece, cells: example.secondLandingCells, state: example.stages[1] },
        { label: "3 · CLEARING PIECE", piece: recovery.thirdPiece, cells: example.thirdLandingCells, state: example.stages[2] },
      ];
      for (const stage of stages) {
        const panel = document.createElement("div");
        panel.className = "downstack-route-stage";
        const label = document.createElement("strong");
        label.textContent = stage.label + " · " + stage.piece;
        const board = document.createElement("div");
        board.className = "downstack-route-board";
        board.setAttribute("role", "img");
        board.setAttribute("aria-label", stage.label + " board position");
        const landing = new Set(stage.cells.filter((cell) => cell.y >= 20).map((cell) => (cell.y - 20) * 10 + cell.x));
        for (let index = 20 * 10; index < stage.state.board.length; index += 1) {
          const cell = document.createElement("i");
          if (stage.state.garbageMask[index] === 1) cell.classList.add("is-garbage");
          else if (stage.state.board[index] === 1) cell.classList.add("is-locked");
          if (landing.has(index - 20 * 10)) cell.className = "is-route-piece piece-" + stage.piece;
          board.append(cell);
        }
        panel.append(label, board);
        route.append(panel);
      }
      const explanation = document.createElement("p");
      explanation.className = "replay-analytics-note";
      explanation.textContent = "Follow the board from left to right. The striped cells are original garbage; the coloured cells show each placed piece. Any completed lines resolve between stages. The final position is shown just before its original-garbage clear.";
      route.append(explanation);
      replayAnalyticsElement.append(route);
    }
  }

  const caveat = document.createElement("p");
  caveat.className = "replay-analytics-note";
  caveat.textContent = "Placement comparisons and two-/three-piece routes use untimed geometric movement and SRS rotations. The three-piece search samples at most eight first-piece and eight second-piece landings per first placement. They omit DAS/ARR, gravity timing, lock-delay expiry and HOLD; they do not rank moves or prove routes fastest, safest or executable. More immediate next-piece clears are not necessarily strategically better. Up to 32 locks are sampled across the run.";
  replayAnalyticsElement.append(caveat);
}

function renderReplayAnalytics(analytics: ReturnType<typeof deriveReplayAnalytics>): void {
  const metrics: [string, string][] = [
    ["RUN STATUS", analytics.status.toUpperCase()],
    ["ELAPSED", formatTime(analytics.durationTicks)],
    ["LINES CLEARED", analytics.linesCleared.toLocaleString()],
    ["PIECES LOCKED", analytics.piecesLocked.toLocaleString()],
    ["LINES / PIECE", analytics.linesPerPiece === null ? "—" : analytics.linesPerPiece.toFixed(2)],
    ["LEFT KEY-DOWNS", analytics.inputs.leftPresses.toLocaleString()],
    ["RIGHT KEY-DOWNS", analytics.inputs.rightPresses.toLocaleString()],
    ["SOFT-DROP KEY-DOWNS", analytics.inputs.softDropPresses.toLocaleString()],
    ["ROTATION INPUTS", analytics.inputs.rotationPresses.toLocaleString()],
    ["HARD-DROP INPUTS", analytics.inputs.hardDropPresses.toLocaleString()],
    ["HOLD INPUTS", analytics.inputs.holdPresses.toLocaleString()],
    ["TOTAL ACTION INPUTS", analytics.inputs.totalActionInputs.toLocaleString()],
  ];
  replayAnalyticsElement.replaceChildren();
  const note = document.createElement("p");
  note.className = "replay-analytics-note";
  note.textContent = "Input counts reflect recorded events. Key-downs count activations, not DAS/ARR repeat movements; action counts do not prove an action succeeded.";
  replayAnalyticsElement.append(note);
  for (const [label, value] of metrics) {
    const item = document.createElement("div");
    item.className = "replay-analytics-item";
    const caption = document.createElement("span");
    caption.textContent = label;
    const metric = document.createElement("strong");
    metric.textContent = value;
    item.append(caption, metric);
    replayAnalyticsElement.append(item);
  }
}



function renderHoldSwapDrill(
  verifiedFinal: ReplayPlaybackSnapshot,
  successfulSwaps: ReturnType<typeof inspectReplayHoldSwaps>["successfulSwaps"],
): void {
  holdDrillElement.hidden = false;

  if (successfulSwaps.length === 0) {
    holdDrillStatusElement.textContent = "NOT YET · 0 / 1 CONFIRMED SWAPS";
    holdDrillFeedbackElement.textContent =
      "Press HOLD once while a piece is active, then finish the run. UTetris checks the before-and-after simulation state, not just the input count.";
    return;
  }

  const first = successfulSwaps[0];
  holdDrillStatusElement.textContent = "PASSED · 1 / 1 CONFIRMED SWAPS";
  const resultEvidence = verifiedFinal.expectedResultVerified
    ? " The supplied expected result also matches."
    : " No expected result was supplied, so the run outcome itself was not independently checked.";
  holdDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, ${first.storedPiece} moved into HOLD and ${first.toPiece} became active. The replay was re-executed and confirms the swap changed game state.${resultEvidence}`;
}


function renderRotationDrill(
  verifiedFinal: ReplayPlaybackSnapshot,
  successfulPlacements: ReturnType<typeof inspectReplayRotationPlacements>["successfulPlacements"],
): void {
  rotationDrillElement.hidden = false;

  if (successfulPlacements.length === 0) {
    rotationDrillStatusElement.textContent = "NOT YET · 0 / 1 ROTATED PIECES LOCKED";
    rotationDrillFeedbackElement.textContent =
      "Rotate a non-O piece, keep that same piece in play, then lock it. A rotation press or orientation change alone is not enough; the replay must confirm the lock before HOLD or another piece replaces it.";
    return;
  }

  const first = successfulPlacements[0];
  const rotation = first.rotation;
  rotationDrillStatusElement.textContent = "PASSED · 1 / 1 ROTATED PIECES LOCKED";
  const resultEvidence = verifiedFinal.expectedResultVerified
    ? " The supplied expected result also matches."
    : " No expected result was supplied, so the terminal run outcome was not independently checked.";
  rotationDrillFeedbackElement.textContent =
    `At step ${rotation.tick + 1}, the ${rotation.piece} piece rotated ${rotation.direction} (orientation ${rotation.fromOrientation} → ${rotation.toOrientation}), then locked at step ${first.lockTick + 1}. Replay execution confirms the same piece was placed.${resultEvidence}`;
}

function startReplayPlacementPractice(sourceReplay: ReplayRecord, sourceTick: number,
  expectedPlacement: ReplayPlacementScenario["expectedPlacement"], expectedBoard: readonly number[],
  expectedLinesCleared: number, comparison: ReplayPlacementScenario["comparison"]): void {
  if (!replayPlayback) return;
  replayPlaybackRunning = false; replayPlaybackAccumulator = 0; replayPlaybackPreviousFrameTime = null;
  const before = replayPlayback.seek(sourceTick);
  const after = replayPlayback.seek(sourceTick + 1);
  replayPlaybackSnapshot = after;
  replayRetryReturnState = { playback: replayPlayback, snapshot: after, mode: currentMode,
    cheeseHeight: cheeseGarbageHeight, lastReplay: sourceReplay,
    exportReplayHidden: exportReplayButton.hidden, viewAnalysisHidden: viewAnalysisButton.hidden };
  try {
    const practiceScenario = createReplayPlacementScenario(before.state, sourceTick, expectedPlacement,
      new Uint8Array(expectedBoard), expectedLinesCleared, comparison);
    startTrainingScenario(practiceScenario);
    if (completeLineScenario !== practiceScenario) { replayRetryReturnState = null; return; }
    pauseButton.focus();
  } catch (error) {
    replayRetryReturnState = null;
    replayCoachVisualCopy.textContent = "This sampled placement cannot be practised safely: " +
      (error instanceof Error ? error.message : "the prepared state was invalid") + ".";
  }
}

function renderPlacementContinuation(
  results: ReturnType<typeof inspectReplayPlacementOpportunities>,
  sourceReplay: ReplayRecord,
): void {
  placementContinuationElement.hidden = false;
  replayPlacementContinuationResults = results;
  syncReplayMoveReview(replayPlaybackSnapshot);
  // The selected tick may already be active, so syncReplayMoveReview can
  // return early. Refresh its alternatives after the sampled results arrive.
  const selectedMove = replayMoveReviewEntries.find(entry => entry.tick === replayMoveReviewSelectedTick) ?? null;
  renderReplayMoveReviewAlternatives(selectedMove);
  const assessed = results.filter(result =>
    result.continuation !== null && result.continuation.observedPlacementCount !== null,
  );
  if (assessed.length === 0) {
    placementBoardComparisonElement.replaceChildren();
    replayCoachVisualBoards.replaceChildren();
    const noComparison = document.createElement("p");
    noComparison.className = "replay-coach-visual-legend";
    noComparison.textContent = "No safe side-by-side placement comparison was available for the sampled positions.";
    placementBoardComparisonElement.append(noComparison.cloneNode(true));
    if (!replayCoachVisualSummary.hidden) replayCoachVisualBoards.append(noComparison);
    placementContinuationStatusElement.textContent = "NOT ASSESSED · 0 MATCHED CONTINUATIONS";
    placementContinuationFeedbackElement.textContent = results.length === 0
      ? "No confirmed piece locks were available for this replay."
      : "No sampled placement had an unambiguous match and next-piece preview. HOLD replacements and placements outside the untimed candidate set remain unassessed.";
    return;
  }
  placementContinuationStatusElement.textContent =
    `GEOMETRIC CONTINUATION · ${assessed.length} / ${results.length} SAMPLED LOCKS`;
  const visualExample = assessed.find(result =>
    result.tick === replayCoachFocusTick && result.continuation?.observedPlacement,
  ) ?? (replayCoachFocusTick === null ? assessed[0] : undefined);
  if (visualExample?.continuation?.observedPlacement) {
    const continuation = visualExample.continuation;
    const moveNumber = findReplayMoveNumber(replayMoveReviewEntries, visualExample.tick);
    const positionLabel = moveNumber === null ? `tick ${visualExample.tick}` : `move ${moveNumber}`;
    const observed = continuation.observedPlacement;
    const alternatives = [continuation.maximumAlternative, continuation.minimumAlternative]
      .filter((candidate, index, all) =>
        (candidate.x !== observed.x || candidate.y !== observed.y || candidate.orientation !== observed.orientation)
        && all.findIndex(other => other.x === candidate.x && other.y === candidate.y
          && other.orientation === candidate.orientation) === index,
      );
    const recommendedAlternative = alternatives.find(candidate => candidate.landingCount > observed.landingCount) ?? null;
    const alternative = recommendedAlternative ?? alternatives[0] ?? null;
    const boards = [
      {
        label: "YOUR PLACEMENT",
        detail: "Next " + continuation.nextPiece + ": " + observed.landingCount + " possible landings",
        board: observed.resultingBoard,
        isActual: true,
      },
      ...(alternative ? [{
        label: alternative.landingCount > observed.landingCount
          ? "ALTERNATIVE · MORE NEXT-PIECE OPTIONS"
          : "ANOTHER REACHABLE LANDING",
        detail: "Next " + continuation.nextPiece + ": " + alternative.landingCount + " possible landings" +
          (recommendedAlternative ? " · +" + (recommendedAlternative.landingCount - observed.landingCount) + " vs your placement" : ""),
        board: alternative.resultingBoard,
        isActual: false,
      }] : []),
    ];
    placementBoardComparisonElement.replaceChildren();
    replayCoachVisualBoards.replaceChildren();
    for (const item of boards) {
      const panel = document.createElement("article");
      panel.className = "placement-board-panel replay-coach-visual-board-panel";
      const heading = document.createElement("strong");
      heading.textContent = item.label;
      const detail = document.createElement("span");
      detail.textContent = item.detail;
      const grid = document.createElement("div");
      grid.className = "placement-board-grid replay-coach-visual-board";
      grid.setAttribute("role", "img");
      grid.setAttribute("aria-label", item.label + " resulting board");
      for (let y = 20; y < 40; y += 1) {
        for (let x = 0; x < 10; x += 1) {
          const index = y * 10 + x;
          const cell = document.createElement("i");
          cell.className = "placement-board-cell replay-coach-visual-cell";
          const filled = item.board[index] === 1;
          const actualFilled = observed.resultingBoard[index] === 1;
          if (filled) cell.classList.add("is-filled");
          if (alternative) {
            if (item.isActual && actualFilled && alternative.resultingBoard[index] === 0) {
              cell.classList.add("is-removed-in-alternative");
            } else if (!item.isActual && filled && !actualFilled) {
              cell.classList.add("is-added-in-alternative");
            }
          }
          grid.append(cell);
        }
      }
      panel.append(heading, detail, grid);
      placementBoardComparisonElement.append(panel);
    }
    if (alternative) {
      const legend = document.createElement("p");
      legend.className = "replay-coach-visual-legend";
      legend.textContent = "✓ Green: filled only in the alternative · × Red: filled only in your board.";
      placementBoardComparisonElement.append(legend);
    }
    if (!replayCoachVisualSummary.hidden) {
      for (const child of placementBoardComparisonElement.children) {
        replayCoachVisualBoards.append(child.cloneNode(true));
      }
    }
    if (recommendedAlternative) {
      const additionalOptions = recommendedAlternative.landingCount - observed.landingCount;
      replayCoachPracticeButton.hidden = false;
      replayCoachPracticeButton.dataset.coachPracticeTick = String(visualExample.tick);
      replayCoachPracticeButton.dataset.coachPracticeKind = "sampled-alternative";
      replayCoachPracticeButton.textContent = "TRY THIS ALTERNATIVE · " +
        (moveNumber === null ? "TICK " + visualExample.tick : "MOVE " + moveNumber);
      replayCoachPracticeNote.textContent = "Starts before " + positionLabel +
        " with the same piece and queue. This sampled landing leaves " + additionalOptions +
        " more untimed landing option(s) for the next piece; it is not a timed-control guarantee.";
      replayCoachPracticeNote.hidden = false;
      replayCoachPracticeButton.onclick = () => startReplayPlacementPractice(sourceReplay, visualExample.tick,
        { type: visualExample.lockedPiece.type, orientation: recommendedAlternative.orientation,
          x: recommendedAlternative.x, y: recommendedAlternative.y },
        recommendedAlternative.resultingBoard, recommendedAlternative.linesCleared, "sampled-alternative");
    }
  } else {
    placementBoardComparisonElement.replaceChildren();
    replayCoachVisualBoards.replaceChildren();
    const note = document.createElement("p");
    note.className = "replay-coach-visual-legend";
    note.textContent = "No safe side-by-side placement comparison was available for the selected moment. The replay board and route evidence remain available.";
    placementBoardComparisonElement.append(note.cloneNode(true));
    if (!replayCoachVisualSummary.hidden) replayCoachVisualBoards.append(note);
  }

  const examples = assessed.slice(0, 3).map(result => {
    const continuation = result.continuation!;
    const observed = continuation.observedPlacement;
    if (!observed) return `step ${result.tick + 1}: placement could not be compared`;
    const alternatives = [continuation.minimumAlternative, continuation.maximumAlternative]
      .filter((candidate, index, all) =>
        (candidate.x !== observed.x || candidate.y !== observed.y || candidate.orientation !== observed.orientation)
        && all.findIndex(other => other.x === candidate.x && other.y === candidate.y && other.orientation === candidate.orientation) === index,
      );
    const alternativesText = alternatives.length > 0
      ? alternatives.map(candidate =>
          `column ${candidate.x + 1}, orientation ${candidate.orientation}: ${candidate.landingCount} outcomes`,
        ).join("; ")
      : "no distinct comparison placement was found";
    const moveNumber = findReplayMoveNumber(replayMoveReviewEntries, result.tick);
    const positionLabel = moveNumber === null ? `tick ${result.tick}` : `move ${moveNumber}`;
    return `${positionLabel}: you locked ${result.lockedPiece.type} at column ${observed.x + 1}, orientation ${observed.orientation}; the next ${continuation.nextPiece} had ${observed.landingCount} untimed landing outcomes. Other reachable placements included ${alternativesText}`;
  });
  placementContinuationFeedbackElement.textContent =
    `${examples.join("; ")}. A sample of up to 12 locks is spread across the replay to keep analysis responsive. These are geometric alternatives, not ranked moves: more next-piece outcomes do not automatically mean a better placement. The search omits DAS/ARR, gravity timing and lock-delay expiry, so it does not prove timed reachability or survivability.`;
}

function renderCleanStackDrill(
  inspection: ReturnType<typeof inspectReplayCleanStackPlacements>,
): void {
  cleanStackDrillElement.hidden = false;
  const { eligiblePlacements, excludedLineClearPlacements, successfulPlacements } = inspection;
  if (eligiblePlacements.length === 0) {
    cleanStackDrillStatusElement.textContent = "NOT ASSESSED · 0 ELIGIBLE PLACEMENTS";
    cleanStackDrillFeedbackElement.textContent =
      "No confirmed non-line-clearing placement was available to assess. Line-clearing locks are excluded because row compaction changes hole geometry.";
    if (excludedLineClearPlacements > 0) {
      cleanStackDrillFeedbackElement.textContent += ` ${excludedLineClearPlacements} line-clearing placement(s) excluded.`;
    }
    return;
  }
  const first = eligiblePlacements[0];
  const accumulatedChanges = eligiblePlacements.reduce(
    (totals, placement) => ({
      holes: totals.holes + placement.holesAfter - placement.holesBefore,
      aggregateHeight: totals.aggregateHeight + placement.aggregateHeightAfter - placement.aggregateHeightBefore,
      maxHeight: totals.maxHeight + placement.maxHeightAfter - placement.maxHeightBefore,
      bumpiness: totals.bumpiness + placement.bumpinessAfter - placement.bumpinessBefore,
    }),
    { holes: 0, aggregateHeight: 0, maxHeight: 0, bumpiness: 0 },
  );
  const signed = (value: number) => value > 0 ? `+${value}` : String(value);
  cleanStackDrillStatusElement.textContent =
    `HOLE AVOIDANCE · ${successfulPlacements.length} / ${eligiblePlacements.length} ELIGIBLE PLACEMENTS`;
  cleanStackDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, the ${first.piece} piece locked and the hole count changed from ${first.holesBefore} to ${first.holesAfter}. Board context at that placement: aggregate height ${first.aggregateHeightBefore} → ${first.aggregateHeightAfter}; tallest column ${first.maxHeightBefore} → ${first.maxHeightAfter}; surface bumpiness ${first.bumpinessBefore} → ${first.bumpinessAfter}. Across all ${eligiblePlacements.length} eligible placements, accumulated per-placement changes (line clears excluded) were: holes ${signed(accumulatedChanges.holes)}, aggregate height ${signed(accumulatedChanges.aggregateHeight)}, tallest column ${signed(accumulatedChanges.maxHeight)}, surface bumpiness ${signed(accumulatedChanges.bumpiness)}. ${successfulPlacements.length} of ${eligiblePlacements.length} confirmed non-line-clearing placements did not increase holes. ${excludedLineClearPlacements} line-clearing placement(s) excluded. These are observations, not a complete stacking assessment or skill rating.`;

  const holeIncreasing = eligiblePlacements.filter((placement) => placement.holesAfter > placement.holesBefore);
  const reviewPlacement = holeIncreasing[0] ?? eligiblePlacements[0];
  cleanStackDrillElement.querySelector(".replay-coach-note")?.remove();
  cleanStackDrillElement.querySelector(".replay-review-jump")?.remove();

  const coachingNote = document.createElement("p");
  coachingNote.className = "replay-coach-note";
  coachingNote.textContent = holeIncreasing.length > 0
    ? `A hole is an empty cell with a locked cell above it. At step ${reviewPlacement.tick + 1}, this placement increased the measured hole count from ${reviewPlacement.holesBefore} to ${reviewPlacement.holesAfter}. Review the board before this lock: check which empty cells the piece will cover and whether later pieces can still reach them. A deliberate setup can justify a temporary hole, so this is a review prompt rather than an automatic mistake label.`
    : `No hole increase was observed in these ${eligiblePlacements.length} eligible non-line-clearing placements. Review a sampled placement and keep checking whether the piece covers an empty cell that later pieces cannot reach. This sample does not prove every placement was optimal.`;

  const reviewButton = document.createElement("button");
  reviewButton.type = "button";
  reviewButton.className = "replay-review-jump";
  reviewButton.dataset.reviewTick = String(reviewPlacement.tick);
  reviewButton.textContent = `REVIEW ${holeIncreasing.length > 0 ? "HOLE-CREATING" : "SAMPLED"} PLACEMENT · STEP ${reviewPlacement.tick + 1}`;
  reviewButton.addEventListener("click", () => {
    if (!replayPlayback) return;
    replayPlaybackRunning = false;
    replayPlaybackAccumulator = 0;
    replayPlaybackPreviousFrameTime = null;
    renderReplayPlayback(replayPlayback.seek(reviewPlacement.tick));
    replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  cleanStackDrillElement.append(coachingNote, reviewButton);
}

function renderDasArrDrill(
  successfulRepeats: ReturnType<typeof inspectReplayHorizontalRepeats>["successfulRepeats"],
): void {
  dasArrDrillElement.hidden = false;
  if (successfulRepeats.length === 0) {
    dasArrDrillStatusElement.textContent = "NOT YET · 0 / 1 CONFIRMED HORIZONTAL REPEATS";
    dasArrDrillFeedbackElement.textContent =
      "Keep LEFT or RIGHT held through the 40-tick DAS delay. The drill only passes when a due repeat moves the active piece one cell; an initial key-down move is not a repeat.";
    return;
  }
  const first = successfulRepeats[0];
  dasArrDrillStatusElement.textContent = "PASSED · 1 / 1 CONFIRMED HORIZONTAL REPEATS";
  dasArrDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, holding ${first.direction.toUpperCase()} triggered a scheduled DAS/ARR repeat and moved the active piece from column ${first.fromX} to ${first.toX}. The replay confirms the actual movement, not just the held input.`;
}

function renderSoftDropDrill(
  successfulSteps: ReturnType<typeof inspectReplaySoftDrops>["successfulSteps"],
): void {
  softDropDrillElement.hidden = false;
  if (successfulSteps.length === 0) {
    softDropDrillStatusElement.textContent = "NOT YET · 0 / 1 CONFIRMED SOFT-DROP STEPS";
    softDropDrillFeedbackElement.textContent =
      "Hold SOFT DROP long enough for its scheduled step to move the active piece down one row. A key press without a confirmed descent does not pass.";
    return;
  }
  const first = successfulSteps[0];
  softDropDrillStatusElement.textContent = "PASSED · 1 / 1 CONFIRMED SOFT-DROP STEPS";
  softDropDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, the ${first.piece} piece descended from row ${first.fromY} to row ${first.toY} while SOFT DROP was held. The replay confirms a real one-row movement, not just an input.`;
}

function renderHardDropDrill(
  successfulDrops: ReturnType<typeof inspectReplayHardDrops>["successfulDrops"],
): void {
  hardDropDrillElement.hidden = false;
  if (successfulDrops.length === 0) {
    hardDropDrillStatusElement.textContent = "NOT YET · 0 / 1 CONFIRMED HARD DROPS";
    hardDropDrillFeedbackElement.textContent =
      "Use HARD DROP to place an active piece. A recorded button press alone is not enough; replay state must confirm that the piece-lock total increased on that same tick.";
    return;
  }
  const first = successfulDrops[0];
  hardDropDrillStatusElement.textContent = "PASSED · 1 / 1 CONFIRMED HARD DROPS";
  hardDropDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, HARD DROP locked the ${first.piece} piece. The input and resulting piece-lock increase are confirmed on the same simulation tick.`;
}

function renderMultiLineClearDrill(
  verifiedFinal: ReplayPlaybackSnapshot,
  successfulClears: ReturnType<typeof inspectReplayMultiLineClears>["successfulClears"],
): void {
  multiLineClearDrillElement.hidden = false;
  if (successfulClears.length === 0) {
    multiLineClearDrillStatusElement.textContent = "NOT YET · 0 / 1 CONFIRMED MULTI-LINE CLEARS";
    multiLineClearDrillFeedbackElement.textContent =
      "Set up a placement that removes at least two complete rows at once. A single-line clear or a lock without a clear does not meet this objective; replay state must show two or more lines added on the same lock.";
    return;
  }
  const first = successfulClears[0];
  multiLineClearDrillStatusElement.textContent = "PASSED · 1 / 1 CONFIRMED MULTI-LINE CLEARS";
  const resultEvidence = verifiedFinal.expectedResultVerified
    ? " The supplied expected result also matches."
    : " No expected terminal result was supplied, so the full run outcome was not independently checked.";
  multiLineClearDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, the ${first.piece} piece locked and cleared ${first.linesAdded} rows in one placement, bringing the replay total to ${first.linesCleared}. The multi-line clear is confirmed by deterministic replay state.${resultEvidence}`;
}

function renderLineClearDrill(
  verifiedFinal: ReplayPlaybackSnapshot,
  successfulClears: ReturnType<typeof inspectReplayLineClears>["successfulClears"],
): void {
  lineClearDrillElement.hidden = false;
  if (successfulClears.length === 0) {
    lineClearDrillStatusElement.textContent = "NOT YET · 0 / 1 CONFIRMED LINE CLEARS";
    lineClearDrillFeedbackElement.textContent =
      "Place a piece so that at least one complete row is removed. A hard-drop or lock input alone does not count; replay state must show the line total increasing on the lock."; 
    return;
  }
  const first = successfulClears[0];
  lineClearDrillStatusElement.textContent = "PASSED · 1 / 1 CONFIRMED LINE CLEARS";
  const resultEvidence = verifiedFinal.expectedResultVerified
    ? " The supplied expected result also matches."
    : " No expected terminal result was supplied, so the full run outcome was not independently checked.";
  lineClearDrillFeedbackElement.textContent =
    `At step ${first.tick + 1}, the ${first.piece} piece locked and cleared ${first.linesAdded} line(s), bringing the replay total to ${first.linesCleared}. The line-count increase is confirmed by deterministic replay state.${resultEvidence}`;
}

replayFileInput.addEventListener("change", async () => {
  const file = replayFileInput.files?.[0];
  replayImportResult.hidden = true;
  replayPlaybackControls.hidden = false;
  replayScrubLabel.hidden = false;
  replayScrub.hidden = false;
  replayResultBoardWrap.hidden = false;
  holdDrillElement.hidden = true;
  rotationDrillElement.hidden = true;
  lineClearDrillElement.hidden = true;
  multiLineClearDrillElement.hidden = true;
  hardDropDrillElement.hidden = true;
  dasArrDrillElement.hidden = true;
  cleanStackDrillElement.hidden = true;
  cleanStackDrillStatusElement.textContent = "";
  cleanStackDrillFeedbackElement.textContent = "";
  dasArrDrillStatusElement.textContent = "";
  dasArrDrillFeedbackElement.textContent = "";
  softDropDrillElement.hidden = true;
  softDropDrillStatusElement.textContent = "";
  softDropDrillFeedbackElement.textContent = "";
  hardDropDrillStatusElement.textContent = "";
  hardDropDrillFeedbackElement.textContent = "";
  multiLineClearDrillStatusElement.textContent = "";
  multiLineClearDrillFeedbackElement.textContent = "";
  lineClearDrillStatusElement.textContent = "";
  lineClearDrillFeedbackElement.textContent = "";
  rotationDrillStatusElement.textContent = "";
  rotationDrillFeedbackElement.textContent = "";
  holdDrillStatusElement.textContent = "";
  holdDrillFeedbackElement.textContent = "";
  replayResultSummary.replaceChildren();
  replayResultBoard.replaceChildren();
  replayMoveReviewElement.hidden = true;
  replayMoveReviewRetryButton.disabled = true;
  replayMoveReviewList.replaceChildren();
  replayMoveReviewEntries = [];
  replayMoveReviewSelectedTick = null;
  replayPlacementContinuationResults = [];
  replayMoveReviewAlternatives.hidden = true;
  replayMoveReviewAlternativesBoards.replaceChildren();
  replayPlayback = null;
  replayPlaybackSnapshot = null;
  replayPlaybackRunning = false;
  replayPlayButton.disabled = true;
  replayStepButton.disabled = true;
  replayResetButton.disabled = true;
  replayScrub.disabled = true;
  if (!file) { replayImportStatus.textContent = "No replay selected."; return; }
  if (file.size > MAX_REPLAY_FILE_BYTES) { replayImportStatus.textContent = "Replay rejected: file exceeds the 2 MB import limit."; return; }
  replayImportStatus.textContent = "Reading and validating replay…";
  replayFileInput.disabled = true;
  try {
    const replay = parseReplayText(await file.text());
    const session = createReplayPlayback(replay, {
      simulationBuildId: SIMULATION_BUILD_ID,
      maxDurationTicks: MAX_REPLAY_DURATION_TICKS,
    });
    if (session.snapshot().state.garbageMask !== undefined) {
      const verifiedCheese = session.seek(session.snapshot().durationTicks);
      const cheeseAnalytics = deriveReplayAnalytics(replay, verifiedCheese);
      const downstackObservations = inspectReplayDownstackOpportunities(replay, session, 32);
      const placementContinuation = inspectReplayPlacementOpportunities(replay, session, 32);
      const moveReview = inspectReplayStacking(replay, session);
      const initialCheese = session.reset();
      replayPlayback = session;
      replayPlaybackSnapshot = initialCheese;
      renderReplayMoveReview(moveReview.observations, downstackObservations);
      for (const element of [
        holdDrillElement, rotationDrillElement, lineClearDrillElement,
        multiLineClearDrillElement, hardDropDrillElement, dasArrDrillElement,
        cleanStackDrillElement, softDropDrillElement,
      ]) element.hidden = true;
      renderCheeseDownstackCoaching(downstackObservations, replay, placementContinuation, cheeseAnalytics);
      renderPlacementContinuation(placementContinuation, replay);
      const summary = document.createElement("p");
      summary.className = verifiedCheese.result?.status === "complete" ? "replay-valid" : "replay-partial";
      summary.textContent = "CHEESE REPLAY · " +
        (verifiedCheese.state.garbageRowsCleared ?? 0) + "/" +
        (verifiedCheese.state.garbageRowsTarget ?? 0) + " original garbage rows · " +
        (verifiedCheese.state.garbageCellsCleared ?? 0) + " original garbage cells · " +
        verifiedCheese.state.piecesLocked + " pieces · " +
        formatTime(verifiedCheese.state.elapsedTicks);
      replayResultSummary.replaceChildren(summary);
      renderReplayPlayback(initialCheese);
      replayPlayButton.disabled = initialCheese.isAtEnd;
      replayStepButton.disabled = initialCheese.isAtEnd;
      replayResetButton.disabled = true;
      replayImportStatus.textContent = verifiedCheese.expectedResultVerified
        ? "Verified Cheese replay " + file.name + " against simulation build " + SIMULATION_BUILD_ID + "; supplied result and original-garbage totals match."
        : "Executed Cheese replay " + file.name + " against simulation build " + SIMULATION_BUILD_ID + ". No expected terminal result was supplied.";
      replayImportResult.hidden = false;
      return;
    }
    // Run the complete bounded stream once before exposing playback controls.
    // This verifies any supplied expected result; the session is then rewound.
    const inspection = inspectReplayHoldSwaps(replay, session);
    const rotationInspection = inspectReplayRotationPlacements(replay, session);
    const lineClearInspection = inspectReplayLineClears(replay, session);
    const multiLineClearInspection = inspectReplayMultiLineClears(replay, session);
    const hardDropInspection = inspectReplayHardDrops(replay, session);
    const horizontalRepeatInspection = inspectReplayHorizontalRepeats(replay, session);
    const cleanStackInspection = inspectReplayCleanStackPlacements(replay, session);
    const placementContinuation = inspectReplayPlacementOpportunities(replay, session);
    const moveReview = inspectReplayStacking(replay, session);
    const softDropInspection = inspectReplaySoftDrops(replay, session);
    const verifiedFinal = lineClearInspection.finalSnapshot;
    const initial = session.reset();
    replayPlayback = session;
    replayPlaybackSnapshot = initial;

    const result = verifiedFinal.result;
    renderReplayAnalytics(deriveReplayAnalytics(replay, verifiedFinal));
    renderReplayMoveReview(moveReview.observations);
    renderHoldSwapDrill(verifiedFinal, inspection.successfulSwaps);
    renderRotationDrill(verifiedFinal, rotationInspection.successfulPlacements);
    renderLineClearDrill(verifiedFinal, lineClearInspection.successfulClears);
    renderMultiLineClearDrill(verifiedFinal, multiLineClearInspection.successfulClears);
    renderHardDropDrill(hardDropInspection.successfulDrops);
    renderDasArrDrill(horizontalRepeatInspection.successfulRepeats);
    renderCleanStackDrill(cleanStackInspection);
    renderPlacementContinuation(placementContinuation, replay);
    renderSoftDropDrill(softDropInspection.successfulSteps);
    const summary = document.createElement("p");
    summary.className = result?.status === "complete" ? "replay-valid" : "replay-partial";
    summary.textContent = result
      ? `${result.status === "complete" ? "VALID · SPRINT COMPLETE" : "VALID · RUN FAILED"} — ${result.linesCleared} lines · ${result.piecesLocked} pieces · ${formatTime(result.elapsedTicks)}`
      : `VALID · PARTIAL CAPTURE — ${verifiedFinal.durationTicks} ticks processed; run has not reached a terminal state.`;
    replayResultSummary.append(summary);
    renderReplayPlayback(initial);
    replayPlayButton.disabled = initial.isAtEnd;
    replayStepButton.disabled = initial.isAtEnd;
    replayResetButton.disabled = true;
    replayImportStatus.textContent = verifiedFinal.expectedResultVerified
      ? `Verified ${file.name} against simulation build ${SIMULATION_BUILD_ID}; supplied expected result matches. No replay data was uploaded or saved.`
      : `Executed ${file.name} against simulation build ${SIMULATION_BUILD_ID}. No expected result was supplied; no replay data was uploaded or saved.`;
    replayImportResult.hidden = false;
  } catch (error) {
    replayImportStatus.textContent = `Replay rejected: ${error instanceof Error ? error.message : "The file could not be validated."}`;
  } finally {
    replayFileInput.disabled = false;
  }
});

replayPlayButton.addEventListener("click", () => {
  if (!replayPlaybackSnapshot || replayPlaybackSnapshot.isAtEnd) return;
  replayPlaybackRunning = !replayPlaybackRunning;
  replayPlaybackAccumulator = 0;
  replayPlaybackPreviousFrameTime = null;
  replayPlayButton.textContent = replayPlaybackRunning ? "PAUSE" : "PLAY";
  replayStepButton.disabled = isReplayStepDisabled(replayPlaybackSnapshot?.isAtEnd ?? true, replayPlaybackRunning);
});
replayStepButton.addEventListener("click", () => {
  if (!replayPlayback || replayPlaybackRunning) return;
  renderReplayPlayback(replayPlayback.step());
});
replayResetButton.addEventListener("click", () => {
  if (!replayPlayback) return;
  replayPlaybackRunning = false;
  replayPlaybackAccumulator = 0;
  replayPlaybackPreviousFrameTime = null;
  renderReplayPlayback(replayPlayback.reset());
});
replayScrub.addEventListener("change", () => {
  if (!replayPlayback) return;
  replayPlaybackRunning = false;
  replayPlaybackAccumulator = 0;
  replayPlaybackPreviousFrameTime = null;
  renderReplayPlayback(replayPlayback.seek(Number(replayScrub.value)));
});

function jumpToReplayKeyMoment(direction: "previous" | "next"): void {
  if (!replayPlayback || !replayPlaybackSnapshot || replayKeyMoments.length === 0) return;
  const moment = findAdjacentReplayKeyMoment(replayKeyMoments, replayPlaybackSnapshot.processedTicks, direction);
  if (!moment) return;
  replayPlaybackRunning = false;
  replayPlaybackAccumulator = 0;
  replayPlaybackPreviousFrameTime = null;
  replayPlayButton.textContent = "PLAY";
  renderReplayPlayback(replayPlayback.seek(moment.tick + 1));
  replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

replayCoachFeedbackSave.addEventListener("click", () => {
  const selected = selectedCoachFeedbackMove();
  if (!selected) return;
  const assessment = replayCoachFeedbackAssessment.value as CoachFeedbackAssessment;
  if (!["accurate", "unclear", "misleading", "unsupported"].includes(assessment)) {
    replayCoachFeedbackStatus.textContent = "Choose an assessment before adding this review.";
    replayCoachFeedbackAssessment.focus();
    return;
  }
  try {
    const entry = createCoachFeedbackEntry({
      tick: selected.tick,
      moveNumber: selected.moveNumber,
      label: selected.insight.label,
      headline: selected.insight.headline,
      explanation: selected.insight.explanation,
      assessment,
      note: replayCoachFeedbackNote.value,
    });
    replayCoachFeedbackByTick.set(selected.tick, entry);
    syncCoachFeedbackControls(selected);
    replayCoachFeedbackStatus.textContent = "Review added locally for placement " + selected.moveNumber + ".";
  } catch (error) {
    replayCoachFeedbackStatus.textContent = error instanceof Error ? error.message : "This review could not be added.";
  }
});

replayCoachFeedbackExport.addEventListener("click", () => {
  if (replayCoachFeedbackByTick.size === 0) return;
  try {
    const exported = createCoachFeedbackExport([...replayCoachFeedbackByTick.values()]);
    const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(exported, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "utetris-coach-feedback-" + exported.generatedAt.slice(0, 10) + ".json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
    replayCoachFeedbackStatus.textContent = exported.reviews.length + " review(s) exported. No replay data was included or uploaded.";
  } catch (error) {
    replayCoachFeedbackStatus.textContent = error instanceof Error ? error.message : "The feedback export could not be created.";
  }
});

replayCoachFeedbackClear.addEventListener("click", () => {
  replayCoachFeedbackByTick.clear();
  syncCoachFeedbackControls(selectedCoachFeedbackMove());
  replayCoachFeedbackStatus.textContent = "Local coaching reviews cleared.";
});

replayKeyMomentPrevious.addEventListener("click", () => jumpToReplayKeyMoment("previous"));
replayKeyMomentNext.addEventListener("click", () => jumpToReplayKeyMoment("next"));

replayMoveReviewRetryButton.addEventListener("click", () => {
  if (!replayPlayback || replayMoveReviewSelectedTick === null) return;
  const selected = replayMoveReviewEntries.find(entry => entry.tick === replayMoveReviewSelectedTick);
  if (!selected) return;
  replayPlaybackRunning = false;
  replayPlaybackAccumulator = 0;
  replayPlaybackPreviousFrameTime = null;
  const before = replayPlayback.seek(selected.tick);
  const after = replayPlayback.seek(selected.tick + 1);
  replayPlaybackSnapshot = after;
  replayRetryReturnState = {
    playback: replayPlayback,
    snapshot: after,
    mode: currentMode,
    cheeseHeight: cheeseGarbageHeight,
    lastReplay,
    exportReplayHidden: exportReplayButton.hidden,
    viewAnalysisHidden: viewAnalysisButton.hidden,
  };
  try {
    const scenario = createReplayPlacementScenario(
      before.state,
      selected.tick,
      selected.lockedPiece,
      after.state.board,
      after.state.linesCleared - before.state.linesCleared,
    );
    startTrainingScenario(scenario);
    if (completeLineScenario !== scenario) {
      replayRetryReturnState = null;
      return;
    }
    pauseButton.focus();
  } catch (error) {
    replayRetryReturnState = null;
    replayMoveReviewExplanation.textContent =
      "This replay position cannot be retried safely: " +
      (error instanceof Error ? error.message : "the prepared state was invalid") + ".";
  }
});


let simulation: SimulationState | null = null;
let previewState = createSimulation(DEFAULT_SEED);
let paused = false;
let cheeseRunFinished = false;
let eventSequence = 0;
let accumulator = 0;
let previousFrameTime: number | null = null;
let lastSavedBest = readBest();
let currentSeed: SeedWordsHex | null = null;
let nextSeedOverride: SeedWordsHex | null = null;
let e2ePreloadedEvents: Array<{ tick: number; input: PendingInput }> = [];
let recordedEvents: SimulationEvent[] = [];
let holdPracticeActive = false;
let holdPracticeMode = false;
let holdPracticeCompleted = false;
let rotationPracticeActive = false;
let rotationPracticeMode = false;
let rotationPracticeCompleted = false;
let completeLineTrainingMode = false;
let completeLineTrainingActive = false;
let completeLineHintIndex = 0;
let completeLineInitialLines = 0;
let completeLineInitialGarbageRows = 0;
let completeLineScenario: PreparedTrainingScenario | null = null;
let lastReplay: ReplayRecord | null = null;
let cheeseReviewGeneration = 0;
let pendingCheeseReview: {
  replay: ReplayRecord;
  playback: ReplayPlaybackSession;
  replayStart: ReplayPlaybackSnapshot;
  complete: boolean;
  rowsCleared: number;
  rowsTarget: number;
  cellsCleared: number;
  piecesLocked: number;
  elapsedTicks: number;
} | null = null;
let replayDownstackSourceReplay: ReplayRecord | null = null;
let replayRetryReturnState: {
  playback: ReplayPlaybackSession;
  snapshot: ReplayPlaybackSnapshot;
  mode: GameMode;
  cheeseHeight: 10 | 18 | 100;
  lastReplay: ReplayRecord | null;
  exportReplayHidden: boolean;
  viewAnalysisHidden: boolean;
} | null = null;
const pendingEvents = new Map<number, PendingInput[]>();
const physicallyHeld = new Set<string>();

function getElement<T extends Element>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing UI element: ${id}`);
  return element as T;
}

function createSelectedCheeseSimulation(seed: SeedWordsHex): SimulationState {
  return cheeseGarbageHeight === 100
    ? createCheeseRaceSimulation(seed, 10)
    : createCheeseSimulation(seed, cheeseGarbageHeight);
}

function renderModeSelection(): void {
  const cheese = currentMode === "cheese";
  sprintModeButton.classList.toggle("is-selected", !cheese);
  sprintModeButton.setAttribute("aria-pressed", String(!cheese));
  cheeseModeButton.classList.toggle("is-selected", cheese);
  cheeseModeButton.setAttribute("aria-pressed", String(cheese));
  cheeseLengthSwitch.hidden = !cheese;
  cheese10Button.classList.toggle("is-selected", cheeseGarbageHeight === 10);
  cheese10Button.setAttribute("aria-pressed", String(cheeseGarbageHeight === 10));
  cheese18Button.classList.toggle("is-selected", cheeseGarbageHeight === 18);
  cheese18Button.setAttribute("aria-pressed", String(cheeseGarbageHeight === 18));
  cheese100Button.classList.toggle("is-selected", cheeseGarbageHeight === 100);
  cheese100Button.setAttribute("aria-pressed", String(cheeseGarbageHeight === 100));
  modePillTitle.textContent = cheese ? "CHEESE" : "SPRINT";
  modePillSubtitle.textContent = cheese ? (cheeseGarbageHeight === 100 ? "100L RACE" : `${cheeseGarbageHeight} GARBAGE ROWS`) : "40 LINES";
  topbarModeLabel.textContent = cheese ? (cheeseGarbageHeight === 100 ? "CHEESE 100L RACE" : "CHEESE DOWNSTACK") : "SPRINT 40L";
  introCopyElement.textContent = cheese
    ? "Read the garbage. Find a route through it. Clear the original rows without losing the well."
    : "Forty lines. One clean run. Your next personal best starts now.";
  boardRulesetElement.textContent = cheese ? (cheeseGarbageHeight === 100 ? "CHEESE · QUEUE V1" : "CHEESE · V1") : "SPRINT40 · V0.1";
  document.getElementById("garbage-legend")?.toggleAttribute("hidden", !cheese);
  objectiveTotalElement.textContent = String(cheese ? (cheeseGarbageHeight === 100 ? 100 : cheeseGarbageHeight) : 40);
  objectiveUnitElement.textContent = cheese ? "GARBAGE ROWS REMOVED" : "LINES CLEARED";
  startButton.innerHTML = cheese ? 'START CHEESE <span>→</span>' : 'START SPRINT <span>→</span>';
  const leftLabel = getElement<HTMLElement>("lines-left").previousElementSibling;
  if (leftLabel) leftLabel.textContent = cheese ? "GARBAGE LEFT" : "LINES LEFT";
  document.getElementById("game-layout")?.setAttribute("aria-label", cheese ? "Cheese downstack game" : "Sprint game");
  document.getElementById("personal-best")?.closest(".stat-pair")?.toggleAttribute("hidden", cheese);
}

function selectGameMode(mode: GameMode): void {
  if (simulation?.status === "active") {
    statusElement.textContent = "FINISH OR RESTART THE CURRENT RUN FIRST";
    return;
  }
  currentMode = mode;
  simulation = null;
  previewState = mode === "cheese" ? createSelectedCheeseSimulation(DEFAULT_SEED as unknown as SeedWordsHex) : createSimulation(DEFAULT_SEED as unknown as SeedWordsHex);
  paused = false;
  restartButton.disabled = true;
  pauseButton.disabled = true;
  statusElement.textContent = "READY";
  statusElement.className = "status-ready";
  overlayTitle.innerHTML = "Ready when<br />you are.";
  overlayCopy.textContent = mode === "cheese"
    ? (cheeseGarbageHeight === 100
      ? "Clear 100 original garbage rows. Each original garbage row removed feeds the next deterministic row into the bottom of the playfield."
      : `Clear the ${cheeseGarbageHeight} original garbage rows. The piece queue stays normal and reproducible.`)
    : "Clear 40 lines as quickly as you can. Every run is local and deterministic.";
  overlay.classList.remove("is-hidden");
  replayImportResult.hidden = true;
  exportReplayButton.hidden = true;
  newChallengeButton.hidden = true;
  viewAnalysisButton.hidden = true;
  renderModeSelection();
  render();
}
function readBest(): number | null {
  try {
    const value = Number(localStorage.getItem(BEST_KEY));
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function formatTime(ticks: number | null): string {
  if (ticks === null) return "00:00.00";
  const centiseconds = Math.floor((ticks / TICK_RATE) * 100);
  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor((centiseconds % 6000) / 100);
  const fraction = centiseconds % 100;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(fraction).padStart(2, "0")}`;
}

function freshSeed(): readonly [string, string, string, string] {
  const words = new Uint32Array(4);
  crypto.getRandomValues(words);
  if (words.every((word) => word === 0)) words[0] = 1;
  return Array.from(words, (word) => word.toString(16).padStart(8, "0")) as unknown as readonly [string, string, string, string];
}

function enqueueAt(event: PendingInput, tick: number): void {
  if (!simulation || simulation.status !== "active") return;
  const events = pendingEvents.get(tick) ?? [];
  events.push(event);
  pendingEvents.set(tick, events);
}

function enqueue(event: PendingInput): void {
  if (!simulation) return;
  enqueueAt(event, simulation.nextTick);
}

function startRun(mode: GameMode = currentMode, seedOverride: SeedWordsHex | null = null): void {
  // Invalidate any deferred analysis belonging to the previous run.
  cheeseReviewGeneration += 1;
  const overlayWasVisible = !overlay.classList.contains("is-hidden");
  abandonActivePractice();
  completeLineTrainingMode = false;
  completeLineTrainingActive = false;
  completeLineScenario = null;
  currentMode = mode;
  cheeseRunFinished = false;
  renderModeSelection();
  holdPracticeActive = false;
  holdPracticeMode = false;
  holdPracticeCompleted = false;
  rotationPracticeActive = false;
  rotationPracticeMode = false;
  rotationPracticeCompleted = false;
  currentSeed = (seedOverride ?? nextSeedOverride ?? freshSeed()) as SeedWordsHex;
  nextSeedOverride = null;
  recordedEvents = [];
  lastReplay = null;
  pendingCheeseReview = null;
  replayDownstackSourceReplay = null;
  replayInspector.classList.remove("has-source-replay");
  replayPlaybackRunning = false;
  replayPlayback = null;
  replayPlaybackSnapshot = null;
  replayPlaybackAccumulator = 0;
  replayPlaybackPreviousFrameTime = null;
  exportReplayButton.hidden = true;
  overlayExportReplayButton.hidden = true;
  gameLayoutElement.classList.remove("is-run-finished");
  newChallengeButton.hidden = true;
  viewAnalysisButton.hidden = true;
  viewAnalysisButton.disabled = false;
  viewAnalysisButton.textContent = "VIEW RUN ANALYSIS ↓";
  replayImportResult.hidden = true;
  holdDrillElement.hidden = true;
  rotationDrillElement.hidden = true;
  lineClearDrillElement.hidden = true;
  multiLineClearDrillElement.hidden = true;
  hardDropDrillElement.hidden = true;
  dasArrDrillElement.hidden = true;
  cleanStackDrillElement.hidden = true;
  placementContinuationElement.hidden = true;
  softDropDrillElement.hidden = true;
  replayImportStatus.textContent = "Complete a Sprint to see its analysis here, or choose a saved replay.";
  if (currentMode === "sprint") {
    localProgress = startLocalRun(localProgress);
    saveLocalProgress();
    renderLocalProgress();
  }
  simulation = currentMode === "cheese" ? createSelectedCheeseSimulation(currentSeed) : createSimulation(currentSeed);
  previewState = simulation;
  paused = false;
  eventSequence = 0;
  accumulator = 0;
  previousFrameTime = null;
  pendingEvents.clear();
  physicallyHeld.clear();
  for (const event of e2ePreloadedEvents) enqueueAt(event.input, event.tick);
  e2ePreloadedEvents = [];
  restartButton.disabled = false;
  restartButton.textContent = "↻ RESTART";
  pauseButton.disabled = false;
  pauseButton.textContent = "PAUSE RUN";
  pauseButton.setAttribute("aria-label", currentMode === "cheese" ? "Pause Cheese run" : "Pause Sprint run");
  pauseButton.setAttribute("aria-pressed", "false");
  overlay.classList.add("is-hidden");
  statusElement.textContent = "RUNNING";
  statusElement.className = "status-running";
  render();
  // Hiding the overlay makes its Start button unfocusable. Move keyboard focus
  // to the visible pause control instead of leaving focus on a hidden element.
  if (overlayWasVisible) {
    requestAnimationFrame(() => {
      if (simulation?.status === "active" && !paused) pauseButton.focus({ preventScroll: true });
    });
  }
}

if (__UTETRIS_E2E_MODE__) {
  // This deterministic seam is compiled only for the dedicated Playwright mode.
  // Events still enter the normal pending-input queue and advance through the
  // production animation-frame, simulation, replay-capture and verification path.
  (window as Window & {
    __UTETRIS_E2E_MODE__?: {
      setNextSeed(seed: string[]): void;
      getCurrentSeed(): string[];
      schedule(events: Array<{ tick: number; input: PendingInput }>): void;
    };
  }).__UTETRIS_E2E_API__ = {
    setNextSeed(seed) {
      nextSeedOverride = seed as SeedWordsHex;
    },
    getCurrentSeed() {
      return currentSeed ? [...currentSeed] : [];
    },
    schedule(events) {
      if (!simulation || simulation.status !== "active") {
        e2ePreloadedEvents.push(...events);
        return;
      }
      for (const event of events) enqueueAt(event.input, event.tick);
    },
  };
}

function finishCheeseRun(result: NonNullable<ReturnType<typeof getSimulationResult>>): void {
  if (!simulation || !currentSeed) return;
  cheeseRunFinished = true;
  paused = false;
  physicallyHeld.clear();
  pendingEvents.clear();
  pauseButton.disabled = true;
  pauseButton.textContent = "PAUSE RUN";
  pauseButton.setAttribute("aria-label", "Cheese run finished");
  pauseButton.setAttribute("aria-pressed", "false");
  const complete = result.status === "complete";
  const rowsCleared = simulation.garbageRowsCleared ?? 0;
  const rowsTarget = simulation.garbageRowsTarget ?? cheeseGarbageHeight;
  const cellsCleared = simulation.garbageCellsCleared ?? 0;
  overlayTitle.textContent = complete ? "Garbage cleared." : "Stack topped out.";
  overlayCopy.textContent = complete
    ? "You removed all " + rowsTarget + " original garbage rows in " + formatTime(result.elapsedTicks) + ". " + cellsCleared + " original garbage cells were cleared across " + result.piecesLocked + " placements."
    : "You removed " + rowsCleared + " of " + rowsTarget + " original garbage rows before the stack topped out. " + cellsCleared + " original garbage cells cleared. Review the run and try a different route.";
  startButton.innerHTML = "RUN IT BACK <span>→</span>";
  newChallengeButton.hidden = false;
  gameLayoutElement.classList.add("is-run-finished");
  overlay.classList.remove("is-hidden");
  requestAnimationFrame(() => {
    if (window.matchMedia("(max-width: 680px)").matches) {
      overlay.scrollIntoView({ block: "center", behavior: "auto" });
    }
    if (simulation && simulation.status !== "active") startButton.focus({ preventScroll: true });
  });
  statusElement.textContent = complete ? "CHEESE CLEARED" : "TOP OUT";
  statusElement.className = complete ? "status-complete" : "status-failed";
  // Let Safari paint the terminal state before starting synchronous replay analysis.
  // The review work is deliberately deferred so low-powered mobile devices never
  // remain visually stuck on the last live-game frame after top-out.
  const finishedSimulation = simulation;
  requestAnimationFrame(() => {
    window.setTimeout(() => {
      if (simulation !== finishedSimulation) return;
      try {
        const replay = buildReplayRecord({
          seed: currentSeed,
          simulationBuildId: SIMULATION_BUILD_ID,
          events: recordedEvents,
          result,
          finalBoard: simulation.board,
          challenge: simulation.garbageGeneratorVersion === CHEESE_RACE_GARBAGE_GENERATOR_VERSION
            ? { mode: "cheese", garbage_height: 10, garbage_rows_target: 100, garbage_generator_version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION }
            : { mode: "cheese", garbage_height: rowsTarget, garbage_generator_version: "utetris.cheese-garbage-v1" },
        });
        const playback = createReplayPlayback(replay, { simulationBuildId: SIMULATION_BUILD_ID, maxDurationTicks: MAX_REPLAY_DURATION_TICKS });

        // Once the replay record has passed structural validation, make it exportable.
        // Full canonical result verification occurs when playback reaches its end.
        // Coaching is optional and must never gate the player's ability to export.
        lastReplay = replay;
        replayPlayback = playback;
        exportReplayButton.hidden = false;
        overlayExportReplayButton.hidden = false;
        replayPlaybackRunning = false;
        replayPlaybackAccumulator = 0;
        replayPlaybackPreviousFrameTime = null;
        const replayStart = playback.reset();
        replayPlaybackSnapshot = replayStart;
        replayImportResult.hidden = false;
        replayImportStatus.textContent = "Cheese replay captured for simulation build " + SIMULATION_BUILD_ID + ". The seed, challenge and input stream are saved; playback checks the final result when it reaches the end. Export a copy to keep this run.";

        // Keep the result screen interactive. Replay reconstruction is complete,
        // but the move-by-move coaching searches are deliberately opt-in: running
        // them here would block Safari's main thread before it can paint the
        // export/retry controls or dispatch the player's next tap.
        pendingCheeseReview = {
          replay,
          playback,
          replayStart,
          complete,
          rowsCleared,
          rowsTarget,
          cellsCleared,
          piecesLocked: result.piecesLocked,
          elapsedTicks: result.elapsedTicks,
        };
        renderReplayPlayback(replayStart);
        replayPlaybackControls.hidden = false;
        replayScrubLabel.hidden = false;
        replayScrub.hidden = false;
        replayResultBoardWrap.hidden = false;
        const summary = document.createElement("p");
        summary.className = complete ? "replay-valid" : "replay-partial";
        summary.textContent = "CAPTURED CHEESE RUN · " + rowsCleared + "/" + rowsTarget + " original garbage rows · " + cellsCleared + " original garbage cells · " + result.piecesLocked + " pieces · " + formatTime(result.elapsedTicks);
        replayResultSummary.replaceChildren(summary);
        replayImportStatus.textContent = "Cheese replay captured and export is ready. Playback verifies the final result at the end. Open View Run Analysis when you want coaching for this replay.";
        viewAnalysisButton.hidden = false;
      } catch (error) {
        lastReplay = null;
        exportReplayButton.hidden = true;
        overlayExportReplayButton.hidden = true;
        console.error("UTetris Cheese replay capture verification failed", error);
        overlayCopy.textContent += " Replay export could not be verified for this run.";
      }
    }, 0);
  });
}

function finishRun(): void {
  if (!simulation) return;
  const result = getSimulationResult(simulation);
  if (!result) return;
  if (completeLineTrainingMode) {
    if (completeLineScenario?.id === "replay-placement" && !completeLineTrainingActive) return;
    if (
      completeLineScenario?.id === "replay-downstack" &&
      evaluateTrainingScenarioObjective(completeLineScenario, completeLineInitialLines, simulation).status === "passed"
    ) return;
    completeLineTrainingActive = false;
    paused = true;
    pauseButton.disabled = true;
    completeLineHintButton.disabled = true;
    completeLineStatusElement.textContent = "NOT COMPLETED";
    completeLineFeedbackElement.textContent = completeLineScenario?.id === "replay-downstack"
      ? "The stack topped out before an original-garbage row was cleared. Retry the same replay-derived board and queue; this attempt is not recorded as a Sprint run. " +
        describeDownstackPracticeHistory(completeLineScenario.scenarioKey)
      : completeLineScenario?.id === "replay-placement"
        ? "The stack topped out before a piece lock could be compared with the original replay. Retry restores the exact pre-lock position; this attempt is not recorded as a Sprint run or practice-history result."
        : "The stack topped out before the lesson objective was completed. Retry the lesson; this attempt is not recorded as a Sprint run.";
    statusElement.textContent = "LESSON NOT COMPLETED";
    statusElement.className = "status-ready";
    overlayTitle.textContent = "Practice ended.";
    overlayCopy.textContent = completeLineScenario?.id === "replay-downstack"
      ? "The replay-derived challenge ended before its objective was completed. Retry to restore the exact board and upcoming queue."
      : completeLineScenario?.id === "replay-placement"
        ? "The retry ended before a placement could be compared. Start again to restore the exact replay position."
        : "The prepared lesson ended before its objective was completed. Retry to restore the same starting board.";
    restartButton.textContent = completeLineScenario?.id === "replay-placement" ? "↻ RETRY PLACEMENT" : "↻ RESTART";
    startButton.innerHTML = completeLineScenario?.id === "replay-placement" ? 'RETRY THIS PLACEMENT <span>→</span>' : 'RETRY LESSON <span>→</span>';
    overlay.classList.remove("is-hidden");
    return;
  }
  if (holdPracticeMode || rotationPracticeMode) {
    recordPracticeOutcome(rotationPracticeMode ? "rotation-placement" : "hold-swap", "failed");
    holdPracticeActive = false;
    holdPracticeCompleted = false;
    rotationPracticeActive = false;
    rotationPracticeCompleted = false;
    paused = true;
    const feedback = "The stack topped out before the practice objective was completed. Retry the exercise; this attempt was not recorded as a Sprint run.";
    if (rotationPracticeMode) {
      rotationPracticeStatusElement.textContent = "NOT COMPLETED";
      rotationPracticeFeedbackElement.textContent = feedback;
    } else {
      holdPracticeStatusElement.textContent = "NOT COMPLETED";
      holdPracticeFeedbackElement.textContent = feedback;
    }
    statusElement.textContent = "PRACTICE ENDED";
    statusElement.className = "status-ready";
    return;
  }
  if (currentMode === "cheese") {
    finishCheeseRun(result);
    return;
  }
  paused = false;
  physicallyHeld.clear();
  pauseButton.disabled = true;
  pauseButton.textContent = "PAUSE RUN";
  pauseButton.setAttribute("aria-label", "Sprint run finished");
  pauseButton.setAttribute("aria-pressed", "false");
  const complete = result.status === "complete";
  localProgress = recordLocalRun(localProgress, result, Date.now());
  saveLocalProgress();
  renderLocalProgress();
  const isNewPersonalBest = complete && (!lastSavedBest || result.elapsedTicks < lastSavedBest);
  if (isNewPersonalBest) {
    lastSavedBest = result.elapsedTicks;
    try { localStorage.setItem(BEST_KEY, String(lastSavedBest)); } catch { /* Private browsing may disable storage. */ }
  }
  bestElement.textContent = lastSavedBest ? formatTime(lastSavedBest) : "--:--.--";
  overlayTitle.innerHTML = isNewPersonalBest
    ? "New personal<br />best!"
    : complete ? "Forty lines.<br />Nicely done." : "Run over.<br />Reset and rise.";
  overlayCopy.textContent = complete
    ? `You cleared 40 lines in ${formatTime(result.elapsedTicks)} with ${result.piecesLocked} pieces. ${isNewPersonalBest ? "That is a new Sprint personal best." : `Your Sprint personal best remains ${formatTime(lastSavedBest ?? result.elapsedTicks)}.`}`
    : `The stack topped out after ${result.linesCleared} lines and ${result.piecesLocked} pieces. Take a breath and go again.`;
  startButton.innerHTML = 'RUN IT BACK <span>→</span>';
  gameLayoutElement.classList.add("is-run-finished");
  overlay.classList.remove("is-hidden");
  // Keep the terminal actions in view on narrow screens; focus must not undo
  // the deliberate scroll on mobile Safari.
  requestAnimationFrame(() => {
    if (window.matchMedia("(max-width: 680px)").matches) {
      overlay.scrollIntoView({ block: "center", behavior: "auto" });
    }
    if (simulation && simulation.status !== "active") startButton.focus({ preventScroll: true });
  });
  statusElement.textContent = complete ? "COMPLETE" : "TOP OUT";
  statusElement.className = complete ? "status-complete" : "status-failed";
  try {
    if (!currentSeed) throw new Error("The run seed is unavailable");
    const replay = buildReplayRecord({
      seed: currentSeed,
      simulationBuildId: SIMULATION_BUILD_ID,
      events: recordedEvents,
      result,
      finalBoard: simulation.board,
    });
    const verified = verifySprintFoundationsReplay(
      sprintFoundationsProgress,
      replay,
      {
        simulationBuildId: SIMULATION_BUILD_ID,
        maxDurationTicks: MAX_REPLAY_DURATION_TICKS,
      },
      Date.now(),
    );
    const { analytics, record: foundationRecord } = verified;
    renderReplayAnalytics(analytics);
    const liveDrillPlayback = createReplayPlayback(replay, {
      simulationBuildId: SIMULATION_BUILD_ID,
      maxDurationTicks: MAX_REPLAY_DURATION_TICKS,
    });
    // A completed live run is already a verified replay. Surface the same
    // evidence-backed drills used by replay import without requiring export/import.
    const liveHoldInspection = inspectReplayHoldSwaps(replay, liveDrillPlayback);
    const liveRotationInspection = inspectReplayRotationPlacements(replay, liveDrillPlayback);
    const liveLineClearInspection = inspectReplayLineClears(replay, liveDrillPlayback);
    const liveMultiLineClearInspection = inspectReplayMultiLineClears(replay, liveDrillPlayback);
    const liveHardDropInspection = inspectReplayHardDrops(replay, liveDrillPlayback);
    const liveHorizontalRepeatInspection = inspectReplayHorizontalRepeats(replay, liveDrillPlayback);
    const liveCleanStackInspection = inspectReplayCleanStackPlacements(replay, liveDrillPlayback);
    const livePlacementContinuation = inspectReplayPlacementOpportunities(replay, liveDrillPlayback);
    const liveMoveReview = inspectReplayStacking(replay, liveDrillPlayback);
    const liveSoftDropInspection = inspectReplaySoftDrops(replay, liveDrillPlayback);
    const verifiedLiveFinal = liveLineClearInspection.finalSnapshot;
    renderHoldSwapDrill(verifiedLiveFinal, liveHoldInspection.successfulSwaps);
    renderRotationDrill(verifiedLiveFinal, liveRotationInspection.successfulPlacements);
    renderLineClearDrill(verifiedLiveFinal, liveLineClearInspection.successfulClears);
    renderMultiLineClearDrill(verifiedLiveFinal, liveMultiLineClearInspection.successfulClears);
    renderHardDropDrill(liveHardDropInspection.successfulDrops);
    renderDasArrDrill(liveHorizontalRepeatInspection.successfulRepeats);
    renderCleanStackDrill(liveCleanStackInspection);
    renderPlacementContinuation(livePlacementContinuation);
    renderSoftDropDrill(liveSoftDropInspection.successfulSteps);
    const analysisSummary = document.createElement("p");
    analysisSummary.className = complete ? "replay-valid" : "replay-partial";
    analysisSummary.textContent =
      `VERIFIED LIVE SPRINT · ${result.linesCleared} lines · ${result.piecesLocked} pieces · ${formatTime(result.elapsedTicks)}`;
    replayResultSummary.replaceChildren(analysisSummary);
    replayImportStatus.textContent =
      `Live Sprint replay verified against simulation build ${SIMULATION_BUILD_ID}. The replay remains on this device; export a copy if you want to keep it.`;
    // Give live Sprint runs the same rewindable playback view as imported replays.
    // Use a fresh session because the analysis passes above consume their own session.
    replayPlayback = createReplayPlayback(replay, {
      simulationBuildId: SIMULATION_BUILD_ID,
      maxDurationTicks: MAX_REPLAY_DURATION_TICKS,
    });
    replayPlaybackRunning = false;
    replayPlaybackAccumulator = 0;
    replayPlaybackPreviousFrameTime = null;
    const replayStart = replayPlayback.reset();
    replayPlaybackSnapshot = replayStart;
    renderReplayMoveReview(liveMoveReview.observations);
    renderReplayPlayback(replayStart);
    replayPlaybackControls.hidden = false;
    replayScrubLabel.hidden = false;
    replayScrub.hidden = false;
    replayResultBoardWrap.hidden = false;
    replayImportResult.hidden = false;
    viewAnalysisButton.hidden = false;
    sprintFoundationsProgress = foundationRecord.progress;
    if (foundationRecord.comparison === "baseline") {
      sprintFoundationsFeedback = "Baseline recorded: your first 40-line clear has been verified against this simulation build.";
    } else if (foundationRecord.comparison === "faster") {
      sprintFoundationsFeedback = `You cleared ${formatTime(foundationRecord.differenceTicks)} faster than your original baseline. Piece count is shown for context, not scored as technique.`;
    } else if (foundationRecord.comparison === "slower") {
      sprintFoundationsFeedback = `You cleared ${formatTime(Math.abs(foundationRecord.differenceTicks ?? 0))} slower than your original baseline. Keep the first clear as your reference point.`;
    } else if (foundationRecord.comparison === "matched") {
      sprintFoundationsFeedback = "You matched your original verified clear time.";
    } else {
      sprintFoundationsFeedback = `This run reached ${analytics.linesCleared} lines. Complete all 40 to record a Foundations result; your baseline is unchanged.`;
    }
    if (foundationRecord.comparison !== "not-a-clear" && !saveSprintFoundationsProgress()) {
      sprintFoundationsFeedback = "Replay verified for this session, but browser storage is unavailable; this baseline may not survive a reload.";
    }
    renderSprintFoundations();
    lastReplay = replay;
    exportReplayButton.hidden = false;
    overlayExportReplayButton.hidden = false;
  } catch (error) {
    lastReplay = null;
    exportReplayButton.hidden = true;
    overlayExportReplayButton.hidden = true;
    console.error("UTetris replay capture verification failed", error);
    overlayCopy.textContent += " Replay export could not be verified for this run.";
  }
}

function replayInitialStateForTraining(scenario: PreparedTrainingScenario): NonNullable<ReplayRecord["initial_state"]> {
  const state = scenario.initialState;
  return {
    version: 1,
    board: Array.from({ length: 40 }, (_, row) => Array.from({ length: 10 }, (_, column) => state.board[row * 10 + column])),
    active_piece: { type: state.activePiece.type, orientation: state.activePiece.orientation, x: state.activePiece.x, y: state.activePiece.y },
    queue: { pending: [...state.queue.pending], random_state: [...state.queue.randomState] as unknown as SeedWordsHex },
    held_piece: state.heldPiece,
  };
}

function startTrainingScenario(
  scenario: PreparedTrainingScenario,
  sourceReplayOverride: ReplayRecord | null = null,
): void {
  if (scenario.id !== "replay-placement") replayRetryReturnState = null;
  const replayDownstack = scenario.id === "replay-downstack";
  const replayPlacement = scenario.id === "replay-placement";
  const replayCheesePosition = replayDownstack || (replayPlacement && scenario.initialState.garbageMask !== undefined);
  // Capture the verified source replay before changing modes or abandoning any
  // previous practice. Replay-derived practice must not discard its source.
  const sourceReplay = replayDownstack ? (sourceReplayOverride ?? replayDownstackSourceReplay ?? lastReplay) : null;
  if (replayDownstack) replayDownstackSourceReplay = sourceReplay;
  replayInspector.classList.toggle("has-source-replay", replayDownstack && sourceReplay !== null);
  if (simulation?.status === "active" && !holdPracticeMode && !rotationPracticeMode && !completeLineTrainingMode) {
    completeLineStatusElement.textContent = "FINISH YOUR SPRINT FIRST";
    completeLineFeedbackElement.textContent = "A lesson cannot interrupt an active run.";
    return;
  }
  if ((holdPracticeActive || rotationPracticeActive || completeLineTrainingActive) &&
      !window.confirm("Leave the current practice attempt? It will be recorded as abandoned where supported.")) return;
  abandonActivePractice();
  if (replayDownstack && sourceReplay) lastReplay = sourceReplay;
  currentMode = replayCheesePosition ? "cheese" : "sprint";
  if (replayPlacement && replayCheesePosition) {
    cheeseGarbageHeight = scenario.initialState.garbageRowsTarget === 100 ? 100
      : scenario.initialState.garbageRowsTarget === 18 ? 18 : 10;
  }
  renderModeSelection();
  completeLineScenario = scenario;
  completeLineReturnButton.textContent = replayPlacement ? "RETURN TO REPLAY REVIEW" : "RETURN TO SPRINT";
  currentSeed = scenario.seed;
  recordedEvents = [];
  if (!replayDownstack) lastReplay = null;
  simulation = scenario.initialState;
  previewState = simulation;
  holdPracticeActive = false;
  holdPracticeMode = false;
  holdPracticeCompleted = false;
  rotationPracticeActive = false;
  rotationPracticeMode = false;
  rotationPracticeCompleted = false;
  completeLineTrainingMode = true;
  completeLineTrainingActive = true;
  completeLineHintIndex = 0;
  completeLineInitialLines = simulation.linesCleared;
  completeLineInitialGarbageRows = simulation.garbageRowsCleared ?? 0;
  paused = false;
  eventSequence = 0;
  accumulator = 0;
  previousFrameTime = null;
  pendingEvents.clear();
  physicallyHeld.clear();
  for (const event of e2ePreloadedEvents) enqueueAt(event.input, event.tick);
  e2ePreloadedEvents = [];
  if (replayDownstack) {
    replayPlaybackRunning = false;
    replayPlaybackAccumulator = 0;
    replayPlaybackPreviousFrameTime = null;
    // Keep the verified source replay export available while its position is
    // being practised; the practice attempt must not replace that replay.
    exportReplayButton.hidden = !sourceReplay;
  } else {
    replayPlaybackRunning = false;
    replayPlayback = null;
    replayPlaybackSnapshot = null;
    replayImportResult.hidden = true;
    replayPlaybackControls.hidden = true;
    replayScrubLabel.hidden = true;
    replayScrub.hidden = true;
    replayResultBoardWrap.hidden = true;
    exportReplayButton.hidden = true;
    viewAnalysisButton.hidden = true;
    if (!replayPlacement) replayAnalyticsElement.replaceChildren();
  }
  restartButton.disabled = false;
  restartButton.textContent = replayPlacement ? "↻ RESTART PLACEMENT" : "↻ RESTART";
  pauseButton.disabled = false;
  pauseButton.textContent = "PAUSE RUN";
  pauseButton.setAttribute("aria-label", "Pause training lesson");
  pauseButton.setAttribute("aria-pressed", "false");
  const target = replayDownstack ? scenario.targetGarbageRows : replayPlacement ? scenario.targetPlacements : scenario.targetLines;
  const unit = replayDownstack ? "ORIGINAL GARBAGE ROWS" : replayPlacement ? "PLACEMENTS" : "LINES";
  completeLineStatusElement.textContent = `IN PROGRESS · 0 / ${target} ${unit} ${replayPlacement ? "LOCKED" : "CLEARED"}`;
  completeLineFeedbackElement.textContent = replayDownstack
    ? scenario.hintSteps[0] + " " + describeDownstackPracticeHistory(scenario.scenarioKey)
    : scenario.hintSteps[0];
  completeLineHintButton.disabled = false;
  completeLineHintButton.textContent = "REVEAL NEXT HINT";
  overlay.classList.add("is-hidden");
  statusElement.textContent = replayDownstack
    ? "REPLAY DOWNSTACK PRACTICE"
    : replayPlacement ? "REPLAY PLACEMENT RETRY"
      : scenario.id === "four-line-well" ? "FOUR-LINE WELL LESSON" : "LINE-CLEAR LESSON";
  statusElement.className = "status-running";
  render();
  // render() can process a terminal replay-derived starting snapshot. Reassert
  // the source replay after that transition so the original export remains
  // available throughout this separate practice attempt.
  if (replayDownstack) {
    lastReplay = sourceReplay;
    exportReplayButton.hidden = !sourceReplay;
  }
}

function startCompleteLineTraining(): void { startTrainingScenario(createCompleteTheLineScenario()); }
function startFourLineWellTraining(): void { startTrainingScenario(createFourLineWellScenario()); }

function finishReplayPlacementTraining(scenario: ReplayPlacementScenario): void {
  if (!simulation || !currentSeed || !completeLineTrainingActive) return;
  completeLineTrainingActive = false;
  paused = true;
  pendingEvents.clear();
  physicallyHeld.clear();
  pauseButton.disabled = true;
  completeLineHintButton.disabled = true;
  completeLineHintButton.textContent = "PLACEMENT REVIEWED";
  try {
    const eventsByTick = new Map<number, SimulationEvent[]>();
    for (const event of recordedEvents) {
      const events = eventsByTick.get(event.tick) ?? [];
      events.push(event);
      eventsByTick.set(event.tick, events);
    }
    let verificationState = scenario.initialState;
    let lockTransition: ReturnType<typeof advanceSimulationTickWithTransitions>["lockTransition"] = null;
    for (let tick = 0; tick < simulation.elapsedTicks; tick += 1) {
      const advanced = advanceSimulationTickWithTransitions(
        verificationState,
        eventsByTick.get(tick) ?? [],
      );
      verificationState = advanced.state;
      if (advanced.lockTransition) {
        lockTransition = advanced.lockTransition;
        break;
      }
    }
    if (!lockTransition) throw new Error("The retry inputs did not produce a confirmed piece lock");
    if (verificationState.piecesLocked !== simulation.piecesLocked ||
        verificationState.board.some((cell, index) => cell !== simulation?.board[index])) {
      throw new Error("The retry replay did not reproduce the live simulation state");
    }
    const actual = lockTransition.piece;
    const expected = scenario.expectedPlacement;
    const matchedPose = actual.type === expected.type &&
      actual.orientation === expected.orientation &&
      actual.x === expected.x &&
      actual.y === expected.y;
    const matchedLines = lockTransition.linesCleared === scenario.expectedLinesCleared;
    let differingCells = 0;
    for (let index = 0; index < scenario.expectedBoard.length; index += 1) {
      if (simulation.board[index] !== scenario.expectedBoard[index]) differingCells += 1;
    }
    const expectedMetrics = measureStackingBoard(scenario.expectedBoard);
    const actualMetrics = measureStackingBoard(simulation.board);
    const matchedBoard = differingCells === 0;
    const matched = matchedPose && matchedLines && matchedBoard;
    const pose = (piece: typeof actual) =>
      piece.type + " · column " + (piece.x + 1) +
      " · row " + (piece.y + 1) + " · orientation " + piece.orientation;
    const comparisonName = scenario.comparison === "sampled-alternative" ? "sampled alternative" : "original replay landing";
    completeLineStatusElement.textContent = matched
      ? scenario.comparison === "sampled-alternative" ? "MATCHED SAMPLED ALTERNATIVE" : "MATCHED ORIGINAL LANDING"
      : "ALTERNATIVE LANDING · REVIEW THE RESULT";
    completeLineFeedbackElement.textContent =
      (matched
        ? "You reproduced the " + comparisonName + " exactly. "
        : "Your retry produced a different result from the " + comparisonName + ". ") +
      (scenario.comparison === "sampled-alternative" ? "Target: " : "Original: ") + pose(expected) + ". Your retry: " + pose(actual) + ". " +
      (matchedLines ? "The line-clear result also matched. " : "The line-clear result differed. ") +
      (matchedBoard
        ? "The post-lock board is identical. "
        : differingCells + " board cells differ; holes " + actualMetrics.holes +
          " vs " + expectedMetrics.holes + ", maximum height " + actualMetrics.maxHeight +
          " vs " + expectedMetrics.maxHeight + ". ") +
      (scenario.comparison === "sampled-alternative"
        ? "This checks whether you reproduced the sampled geometric alternative; it is not a move grade or proof of timed reachability."
        : "This is a comparison with your own recorded placement, not a move grade or proof of optimal play.");
    statusElement.textContent = "REPLAY RETRY REVIEWED";
    statusElement.className = "status-ready";
  } catch (error) {
    completeLineStatusElement.textContent = "RETRY COULD NOT BE VERIFIED";
    completeLineFeedbackElement.textContent =
      "The placement could not be compared with the " + (scenario.comparison === "sampled-alternative" ? "sampled alternative" : "original replay") + " (" +
      (error instanceof Error ? error.message : "unknown replay verification error") +
      "). No move grade was assigned. You can retry this position.";
    statusElement.textContent = "RETRY NOT VERIFIED";
    statusElement.className = "status-ready";
  }
  restartButton.textContent = "↻ RETRY PLACEMENT";
  startButton.innerHTML = 'RETRY THIS PLACEMENT <span>→</span>';
  render();
}

function finishCompleteLineTraining(): void {
  if (!simulation || !currentSeed || !completeLineScenario || !completeLineTrainingActive) return;
  const scenario = completeLineScenario;
  if (scenario.id === "replay-placement") {
    finishReplayPlacementTraining(scenario);
    return;
  }
  const result = evaluateTrainingScenarioObjective(scenario, completeLineInitialLines, simulation);
  if (result.status !== "passed") return;
  if (scenario.id === "replay-downstack") recordDownstackPracticeOutcome("passed");
  completeLineTrainingActive = false;
  paused = true;
  pendingEvents.clear();
  physicallyHeld.clear();
  pauseButton.disabled = true;
  completeLineHintButton.disabled = true;
  completeLineHintButton.textContent = "LESSON COMPLETE";
  if (scenario.id === "replay-downstack") {
    const toppedOutAfterClear = simulation.status === "failed";
    completeLineStatusElement.textContent = `PASSED · ${result.progress} / ${result.target} ORIGINAL GARBAGE ROWS CLEARED` +
      (toppedOutAfterClear ? " · RUN TOPPED OUT" : "");
    completeLineFeedbackElement.textContent = "You cleared an original-garbage row from a position taken from your own Cheese replay. " +
      (toppedOutAfterClear
        ? "The same lock also topped out, so this counts as completing the clear objective, not as surviving the run. "
        : "") +
      "The challenge used the same board and upcoming queue; it did not change your original run or Sprint records. " +
      describeDownstackPracticeHistory(scenario.scenarioKey);
    statusElement.textContent = toppedOutAfterClear
      ? "DOWNSTACK OBJECTIVE COMPLETE · RUN TOPPED OUT"
      : "DOWNSTACK PRACTICE COMPLETE";
    statusElement.className = "status-complete";
    return;
  }
  completeLineStatusElement.textContent = `PASSED · ${scenario.targetLines} / ${scenario.targetLines} LINES CLEARED`;
  completeLineFeedbackElement.textContent = scenario.id === "four-line-well"
    ? "Why it worked: you moved the vertical I into the one-cell well before dropping. It filled the missing cell in each of the four rows, so all four lines cleared together. Watch the solution replay to review the movement."
    : "Why it worked: the I piece filled all four empty cells in the bottom row. The row then contained ten locked cells, so the simulation cleared it. Watch the solution below to see the exact placement.";
  statusElement.textContent = "LESSON COMPLETE";
  statusElement.className = "status-complete";
  try {
    const solutionReplay = {
      ...buildPartialReplayRecord({ seed: currentSeed, simulationBuildId: SIMULATION_BUILD_ID, events: scenario.solutionEvents, durationTicks: 1 }),
      initial_state: replayInitialStateForTraining(scenario),
      metadata: { kind: "training-solution", scenario_id: scenario.id, scenario_version: scenario.version },
    } satisfies ReplayRecord;
    replayPlayback = createReplayPlayback(solutionReplay, { simulationBuildId: SIMULATION_BUILD_ID, maxDurationTicks: MAX_REPLAY_DURATION_TICKS });
    replayPlaybackRunning = false;
    replayPlaybackAccumulator = 0;
    replayPlaybackPreviousFrameTime = null;
    renderReplayPlayback(replayPlayback.reset());
    replayPlaybackControls.hidden = false;
    replayScrubLabel.hidden = false;
    replayScrub.hidden = false;
    replayResultBoardWrap.hidden = false;
    replayImportResult.hidden = false;
    replayResultSummary.textContent = `LESSON SOLUTION · PREPARED START → ${scenario.targetLines} LINE CLEAR(S)`;
    replayImportStatus.textContent = "Solution replay uses the exact prepared lesson board and normal simulation rules. Press PLAY or STEP +1 to inspect the placement.";
  } catch (error) {
    completeLineFeedbackElement.textContent += ` The solution replay could not be prepared: ${error instanceof Error ? error.message : "unknown replay error"}.`;
  }
}

function startHoldPractice(): void {
  if (simulation?.status === "active" && !holdPracticeMode && !rotationPracticeMode) {
    holdPracticeStatusElement.textContent = "FINISH YOUR SPRINT FIRST";
    holdPracticeFeedbackElement.textContent = "A practice attempt cannot replace or interrupt an active Sprint.";
    return;
  }
  if ((holdPracticeActive || rotationPracticeActive) && !window.confirm("Leave the current practice attempt? It will be recorded as abandoned.")) return;
  abandonActivePractice();
  currentMode = "sprint";
  renderModeSelection();
  currentSeed = nextSeedOverride ?? getPracticeScenario("hold-swap").seed;
  nextSeedOverride = null;
  recordedEvents = [];
  lastReplay = null;
  replayDownstackSourceReplay = null;
  replayInspector.classList.remove("has-source-replay");
  simulation = createSimulation(currentSeed);
  previewState = simulation;
  holdPracticeActive = true;
  holdPracticeMode = true;
  holdPracticeCompleted = false;
  rotationPracticeActive = false;
  rotationPracticeMode = false;
  rotationPracticeCompleted = false;
  paused = false;
  eventSequence = 0;
  accumulator = 0;
  previousFrameTime = null;
  pendingEvents.clear();
  physicallyHeld.clear();
  for (const event of e2ePreloadedEvents) enqueueAt(event.input, event.tick);
  e2ePreloadedEvents = [];
  replayImportResult.hidden = true;
  exportReplayButton.hidden = true;
  viewAnalysisButton.hidden = true;
  restartButton.disabled = false;
  pauseButton.disabled = false;
  pauseButton.textContent = "PAUSE RUN";
  pauseButton.setAttribute("aria-label", "Pause practice");
  pauseButton.setAttribute("aria-pressed", "false");
  holdPracticeStatusElement.textContent = "IN PROGRESS · 0 / 1 CONFIRMED SWAPS";
  holdPracticeFeedbackElement.textContent = "HOLD SWAP FOUNDATION · v1. Same starting sequence each attempt. Press C or tap HOLD once; the simulation must confirm the swap.";
  overlay.classList.add("is-hidden");
  statusElement.textContent = "HOLD PRACTICE";
  statusElement.className = "status-running status-practice";
  render();
}

function finishHoldPractice(): void {
  if (!simulation || !currentSeed || !holdPracticeActive) return;
  paused = true;
  holdPracticeActive = false;
  holdPracticeCompleted = true;
  pendingEvents.clear();
  physicallyHeld.clear();
  try {
    const partialReplay = buildPartialReplayRecord({
      seed: currentSeed,
      simulationBuildId: SIMULATION_BUILD_ID,
      events: recordedEvents,
      durationTicks: simulation.elapsedTicks,
    });
    const playback = createReplayPlayback(partialReplay, {
      simulationBuildId: SIMULATION_BUILD_ID,
      maxDurationTicks: MAX_REPLAY_DURATION_TICKS,
    });
    const inspection = inspectReplayHoldSwaps(partialReplay, playback);
    if (inspection.successfulSwaps.length !== 1) {
      throw new Error("Replay did not confirm exactly one successful HOLD swap");
    }
    const evidence = inspection.successfulSwaps[0];
    recordPracticeOutcome("hold-swap", "passed");
    holdPracticeStatusElement.textContent = "PASSED · 1 / 1 REPLAY-VERIFIED SWAPS";
    holdPracticeFeedbackElement.textContent = `Verified at tick ${evidence.tick + 1}: ${evidence.storedPiece} entered HOLD and ${evidence.toPiece} became active. This partial replay proves the practice action only; it is not a completed Sprint result.`;
  } catch (error) {
    holdPracticeCompleted = false;
    recordPracticeOutcome("hold-swap", "unverified");
    holdPracticeStatusElement.textContent = "VERIFICATION FAILED";
    holdPracticeFeedbackElement.textContent = `The attempt could not be verified (${error instanceof Error ? error.message : "unknown replay error"}). Retry the exercise; no success has been awarded.`;
    statusElement.textContent = "PRACTICE NOT VERIFIED";
    statusElement.className = "status-ready";
    return;
  }
  startHoldPracticeButton.textContent = "RETRY HOLD PRACTICE";
  statusElement.textContent = "PRACTICE COMPLETE";
  statusElement.className = "status-ready";
  pauseButton.disabled = true;
}

function startRotationPractice(): void {
  if (simulation?.status === "active" && !holdPracticeMode && !rotationPracticeMode) {
    rotationPracticeStatusElement.textContent = "FINISH YOUR SPRINT FIRST";
    rotationPracticeFeedbackElement.textContent = "A practice attempt cannot replace or interrupt an active Sprint.";
    return;
  }
  if ((holdPracticeActive || rotationPracticeActive) && !window.confirm("Leave the current practice attempt? It will be recorded as abandoned.")) return;
  abandonActivePractice();
  currentMode = "sprint";
  renderModeSelection();
  currentSeed = nextSeedOverride ?? getPracticeScenario("rotation-placement").seed;
  nextSeedOverride = null;
  recordedEvents = [];
  lastReplay = null;
  replayDownstackSourceReplay = null;
  replayInspector.classList.remove("has-source-replay");
  simulation = createSimulation(currentSeed);
  previewState = simulation;
  holdPracticeActive = false;
  holdPracticeMode = false;
  holdPracticeCompleted = false;
  rotationPracticeActive = true;
  rotationPracticeMode = true;
  rotationPracticeCompleted = false;
  paused = false;
  eventSequence = 0;
  accumulator = 0;
  previousFrameTime = null;
  pendingEvents.clear();
  physicallyHeld.clear();
  for (const event of e2ePreloadedEvents) enqueueAt(event.input, event.tick);
  e2ePreloadedEvents = [];
  replayImportResult.hidden = true;
  exportReplayButton.hidden = true;
  viewAnalysisButton.hidden = true;
  restartButton.disabled = false;
  pauseButton.disabled = false;
  pauseButton.textContent = "PAUSE RUN";
  pauseButton.setAttribute("aria-label", "Pause practice");
  pauseButton.setAttribute("aria-pressed", "false");
  rotationPracticeStatusElement.textContent = "IN PROGRESS · ROTATION AND PLACEMENT";
  rotationPracticeFeedbackElement.textContent = "ROTATION PLACEMENT FOUNDATION · v1. Same starting sequence each attempt. Rotate the active piece once, then lock that same piece.";
  overlay.classList.add("is-hidden");
  statusElement.textContent = "ROTATION PRACTICE";
  statusElement.className = "status-running status-practice";
  render();
}

function finishRotationPractice(): void {
  if (!simulation || !currentSeed || !rotationPracticeActive) return;
  paused = true;
  rotationPracticeActive = false;
  rotationPracticeCompleted = true;
  pendingEvents.clear();
  physicallyHeld.clear();
  try {
    const partialReplay = buildPartialReplayRecord({
      seed: currentSeed,
      simulationBuildId: SIMULATION_BUILD_ID,
      events: recordedEvents,
      durationTicks: simulation.elapsedTicks,
    });
    const playback = createReplayPlayback(partialReplay, {
      simulationBuildId: SIMULATION_BUILD_ID,
      maxDurationTicks: MAX_REPLAY_DURATION_TICKS,
    });
    const inspection = inspectReplayRotationPlacements(partialReplay, playback);
    if (inspection.successfulPlacements.length !== 1) {
      throw new Error("Replay did not confirm exactly one rotated piece placement");
    }
    const evidence = inspection.successfulPlacements[0];
    recordPracticeOutcome("rotation-placement", "passed");
    rotationPracticeStatusElement.textContent = "PASSED · 1 / 1 REPLAY-VERIFIED ROTATED PLACEMENTS";
    rotationPracticeFeedbackElement.textContent = `Verified at tick ${evidence.rotation.tick + 1}: ${evidence.rotation.piece} rotated ${evidence.rotation.direction} and was subsequently locked at tick ${evidence.lockTick + 1}. This partial replay proves the practice action only; it is not a completed Sprint result.`;
  } catch (error) {
    rotationPracticeCompleted = false;
    recordPracticeOutcome("rotation-placement", "unverified");
    rotationPracticeStatusElement.textContent = "VERIFICATION FAILED";
    rotationPracticeFeedbackElement.textContent = `The attempt could not be verified (${error instanceof Error ? error.message : "unknown replay error"}). Retry the exercise; no success has been awarded.`;
    statusElement.textContent = "PRACTICE NOT VERIFIED";
    statusElement.className = "status-ready";
    return;
  }
  startRotationPracticeButton.textContent = "RETRY ROTATION PRACTICE";
  statusElement.textContent = "PRACTICE COMPLETE";
  statusElement.className = "status-ready";
  pauseButton.disabled = true;
}

sprintModeButton.addEventListener("click", () => selectGameMode("sprint"));
cheeseModeButton.addEventListener("click", () => selectGameMode("cheese"));
function selectCheeseLength(height: 10 | 18 | 100): void {
  if (simulation?.status === "active") return;
  cheeseGarbageHeight = height;
  if (currentMode === "cheese") {
    previewState = createSelectedCheeseSimulation(DEFAULT_SEED as unknown as SeedWordsHex);
    overlayCopy.textContent = cheeseGarbageHeight === 100
      ? "Clear 100 original garbage rows. Each original garbage row removed feeds the next deterministic row into the bottom of the playfield."
      : `Clear the ${cheeseGarbageHeight} original garbage rows. The piece queue stays normal and reproducible.`;
    render();
  }
  renderModeSelection();
}
cheese10Button.addEventListener("click", () => selectCheeseLength(10));
cheese18Button.addEventListener("click", () => selectCheeseLength(18));
cheese100Button.addEventListener("click", () => selectCheeseLength(100));
startHoldPracticeButton.addEventListener("click", startHoldPractice);
startRotationPracticeButton.addEventListener("click", startRotationPractice);
startCompleteLineButton.addEventListener("click", startCompleteLineTraining);
startFourLineWellButton.addEventListener("click", startFourLineWellTraining);
completeLineHintButton.addEventListener("click", () => {
  if (!completeLineScenario || !completeLineTrainingActive) return;
  completeLineHintIndex = Math.min(completeLineHintIndex + 1, completeLineScenario.hintSteps.length - 1);
  completeLineFeedbackElement.textContent = completeLineScenario.hintSteps[completeLineHintIndex];
  completeLineHintButton.disabled = completeLineHintIndex >= completeLineScenario.hintSteps.length - 1;
  if (completeLineHintButton.disabled) completeLineHintButton.textContent = "ALL HINTS REVEALED";
});
completeLineReturnButton.addEventListener("click", () => {
  if (completeLineScenario?.id === "replay-placement" && replayRetryReturnState) {
    if (completeLineTrainingActive && !window.confirm("Leave this placement retry? It will not be recorded as a Sprint run.")) return;
    const saved = replayRetryReturnState;
    replayRetryReturnState = null;
    currentMode = saved.mode;
    cheeseGarbageHeight = saved.cheeseHeight;
    simulation = null;
    previewState = saved.snapshot.state;
    completeLineTrainingMode = false;
    completeLineTrainingActive = false;
    completeLineScenario = null;
    paused = false;
    replayPlayback = saved.playback;
    replayPlaybackSnapshot = saved.snapshot;
    replayPlaybackRunning = false;
    replayPlaybackAccumulator = 0;
    replayPlaybackPreviousFrameTime = null;
    lastReplay = saved.lastReplay;
    replayImportResult.hidden = false;
    replayPlaybackControls.hidden = false;
    replayScrubLabel.hidden = false;
    replayScrub.hidden = false;
    replayResultBoardWrap.hidden = false;
    exportReplayButton.hidden = saved.exportReplayHidden;
    viewAnalysisButton.hidden = saved.viewAnalysisHidden;
    restartButton.disabled = true;
    pauseButton.disabled = true;
    replayPlayButton.textContent = "PLAY";
    statusElement.textContent = "REPLAY REVIEW";
    statusElement.className = "status-ready";
    completeLineReturnButton.textContent = "RETURN TO SPRINT";
    completeLineStatusElement.textContent = "REPLAY REVIEW RESTORED";
    completeLineFeedbackElement.textContent = "The original replay is restored at the selected post-lock position. Select another placement or continue reviewing the run.";
    renderModeSelection();
    renderReplayPlayback(saved.snapshot);
    render();
    replayResultBoardWrap.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (completeLineTrainingActive && !window.confirm(completeLineScenario?.id === "replay-downstack" ? "Leave this practice attempt? It will be recorded as abandoned in your local practice history." : "Leave this lesson? It will not be counted as a Sprint run.")) return;
  startRun("sprint");
});
returnToSprintButton.addEventListener("click", () => {
  if (simulation?.status === "active" && (holdPracticeActive || rotationPracticeActive || (completeLineTrainingActive && completeLineScenario?.id === "replay-downstack")) && !window.confirm("Leave this practice attempt? It will be recorded as abandoned in your local practice history.")) return;
  startRun("sprint");
});
returnToSprintRotationButton.addEventListener("click", () => {
  if (simulation?.status === "active" && rotationPracticeActive && !window.confirm("Leave this practice attempt? It will be recorded as abandoned in your local practice history.")) return;
  startRun("sprint");
});

function togglePause(): void {
  if (completeLineTrainingMode && !completeLineTrainingActive && paused) return;
  if (!simulation || simulation.status !== "active") return;
  paused = !paused;
  pauseButton.textContent = paused ? "RESUME RUN" : "PAUSE RUN";
  pauseButton.setAttribute("aria-label", paused ? "Resume " + (currentMode === "cheese" ? "Cheese" : "Sprint") + " run" : "Pause " + (currentMode === "cheese" ? "Cheese" : "Sprint") + " run");
  pauseButton.setAttribute("aria-pressed", String(paused));
  if (paused) {
    physicallyHeld.clear();
    enqueueKeyUp("left");
    enqueueKeyUp("right");
    enqueueKeyUp("soft_drop");
    overlayTitle.textContent = "Take a moment.";
    overlayCopy.textContent = "Your run is paused. Your simulation ticks are safely held.";
    startButton.innerHTML = 'RESUME RUN <span>→</span>';
    overlay.classList.remove("is-hidden");
    // Keep focus on the visible control that toggled pause. Its label changes
    // to RESUME RUN, and it remains outside the board overlay.
    requestAnimationFrame(() => {
      if (paused && simulation?.status === "active") pauseButton.focus({ preventScroll: true });
    });
    statusElement.textContent = "PAUSED";
    statusElement.className = "status-ready";
  } else {
    overlay.classList.add("is-hidden");
    // Restore focus after the click task's native focus handling.
    window.setTimeout(() => {
      if (!paused && simulation?.status === "active") pauseButton.focus();
    }, 0);
    statusElement.textContent = "RUNNING";
    statusElement.className = "status-running";
    previousFrameTime = null;
    accumulator = 0;
  }
}

function enqueueKeyDown(control: "left" | "right" | "soft_drop"): void {
  if (paused || !simulation) return;
  enqueue({ type: "key_down", control });
}
function enqueueKeyUp(control: "left" | "right" | "soft_drop"): void {
  enqueue({ type: "key_up", control });
}
function enqueuePress(action: "hard_drop" | "hold" | "rotate_clockwise" | "rotate_counter_clockwise"): void {
  if (paused || !simulation) return;
  enqueue({ type: "press", action });
}

function handleKeyDown(event: KeyboardEvent): void {
  const key = event.code;
  if (event.target instanceof Node && replayInspector.contains(event.target)) return;
  if (event.target instanceof Node && profileMenu.contains(event.target)) {
    if (key === "Escape" && profileMenu.open) {
      profileMenu.open = false;
      event.preventDefault();
    }
    return;
  }
  if (shouldIgnoreGameKeyboardTarget(event.target as { tagName?: string; isContentEditable?: boolean } | null)) {
    if (key === "Escape" && profileMenu.open) {
      profileMenu.open = false;
      event.preventDefault();
    }
    return;
  }
  if (key === "Escape" && profileMenu.open) {
    profileMenu.open = false;
    event.preventDefault();
    return;
  }
  // Preserve native keyboard activation for focused buttons. While actively
  // playing, Space on Pause remains the hard-drop shortcut; Enter activates
  // Pause, and Space activates Resume once the run is paused.
  if (
    event.target instanceof HTMLButtonElement &&
    (key === "Enter" || (key === "Space" && (paused || event.target !== pauseButton)))
  ) return;
  if (shouldPreventDefaultKeyboardCode(key)) event.preventDefault();
  if (key === "Escape" && !event.repeat) { togglePause(); return; }
  if ((key === "Enter" || key === "Space") && (!simulation || simulation.status !== "active") && !event.repeat) { if (completeLineTrainingMode && completeLineScenario) startTrainingScenario(completeLineScenario); else startRun(currentMode, currentMode === "cheese" && simulation ? currentSeed : null); return; }
  if (key === "Enter" && paused && !event.repeat) { togglePause(); return; }
  if (event.repeat || physicallyHeld.has(key)) return;
  physicallyHeld.add(key);
  const mapped = keyboardDownInput(key);
  if (mapped) enqueue(mapped);
}
function handleKeyUp(event: KeyboardEvent): void {
  const key = event.code;
  physicallyHeld.delete(key);
  const mapped = keyboardUpInput(key);
  if (mapped) enqueue(mapped);
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  // A desktop app switch can blur the window without hiding its tab. Pause
  // before focus leaves so an unseen Sprint cannot continue running.
  if (simulation?.status === "active" && !paused) {
    togglePause();
    return;
  }
  physicallyHeld.clear();
  enqueueKeyUp("left");
  enqueueKeyUp("right");
  enqueueKeyUp("soft_drop");
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && simulation?.status === "active" && !paused) togglePause();
});

function downloadReplay(): void {
  if (!lastReplay) return;
  try {
    const blob = new Blob([JSON.stringify(lastReplay, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    anchor.href = url;
    anchor.download = "utetris-" + (lastReplay.challenge?.mode === "cheese" ? "cheese" : "sprint40") + "-" + (lastReplay.expected_result?.status ?? "run") + "-" + stamp + ".json";
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("UTetris replay download failed", error);
    overlayCopy.textContent = "The replay could not be downloaded by this browser.";
  }
}
exportReplayButton.addEventListener("click", downloadReplay);
overlayExportReplayButton.addEventListener("click", downloadReplay);
viewAnalysisButton.addEventListener("click", () => {
  const pending = pendingCheeseReview;
  const generation = cheeseReviewGeneration;
  if (pending) {
    pendingCheeseReview = null;
    viewAnalysisButton.disabled = true;
    viewAnalysisButton.textContent = "PREPARING ANALYSIS…";
    window.setTimeout(() => {
      // A retry/new run may happen before this deferred task gets a turn.
      // Never let the previous run replace the new run's replay state.
      if (generation !== cheeseReviewGeneration) return;
      try {
        const verifiedCheese = pending.playback.seek(pending.playback.snapshot().durationTicks);
        const cheeseAnalytics = deriveReplayAnalytics(pending.replay, verifiedCheese);
        const downstackObservations = inspectReplayDownstackOpportunities(pending.replay, pending.playback, 32);
        const placementContinuation = inspectReplayPlacementOpportunities(pending.replay, pending.playback, 32);
        const moveReview = inspectReplayStacking(pending.replay, pending.playback);
        renderReplayMoveReview(moveReview.observations, downstackObservations);
        renderCheeseDownstackCoaching(downstackObservations, pending.replay, placementContinuation, cheeseAnalytics);
        renderPlacementContinuation(placementContinuation, pending.replay);
        const replayStart = pending.playback.reset();
        replayPlayback = pending.playback;
        replayPlaybackSnapshot = replayStart;
        renderReplayPlayback(replayStart);
        replayImportStatus.textContent = "Cheese replay coaching is ready. Observations are tied to the captured replay; playback verifies its final result at the end. Geometric opportunities are not move rankings.";
      } catch (error) {
        console.error("UTetris Cheese replay coaching could not be prepared", error);
        replayImportStatus.textContent = "The Cheese replay is captured and exportable, but coaching could not be prepared for this run.";
      } finally {
        viewAnalysisButton.disabled = false;
        viewAnalysisButton.textContent = "VIEW RUN ANALYSIS ↓";
      }
    }, 0);
  }
  replayInspector.scrollIntoView({ behavior: "smooth", block: "start" });
});

restartButton.addEventListener("click", () => {
  if (!simulation) return;
  if (completeLineTrainingMode && completeLineScenario) { startTrainingScenario(completeLineScenario); return; }
  if (simulation.status === "active" && !window.confirm("Restart this " + (currentMode === "cheese" ? "Cheese" : "Sprint") + " run?")) return;
  startRun(currentMode, currentMode === "cheese" ? currentSeed : null);
});
pauseButton.addEventListener("click", togglePause);

startButton.addEventListener("click", () => {
  // Cheese's result action is an unconditional retry of the same seeded
  // challenge. Do not route it through the generic active-run confirmation.
  if (currentMode === "cheese" && cheeseRunFinished) {
    startRun(currentMode, currentSeed);
    return;
  }
  if (completeLineTrainingMode && completeLineScenario &&
      (!simulation || simulation.status !== "active" || (paused && !completeLineTrainingActive))) startTrainingScenario(completeLineScenario);
  else if (paused) togglePause();
  else if (!simulation || simulation.status !== "active") startRun(currentMode, currentMode === "cheese" && simulation ? currentSeed : null);
});
newChallengeButton.addEventListener("click", () => {
  if (currentMode !== "cheese" || simulation?.status === "active") return;
  startRun(currentMode);
});

resetTrainingDataButton.addEventListener("click", () => {
  if (simulation?.status === "active") {
    statusElement.textContent = "FINISH RUN TO RESET";
    statusElement.className = "status-ready";
    return;
  }
  if (!window.confirm("Clear all local Sprint training history and your personal best? Your player name and avatar will be kept.")) return;
  localProgress = parseLocalProgress(null);
  saveLocalProgress();
  sprintFoundationsProgress = { ...DEFAULT_SPRINT_FOUNDATIONS_PROGRESS };
  sprintFoundationsFeedback = "";
  try { localStorage.removeItem(SPRINT_FOUNDATIONS_KEY); }
  catch { sprintFoundationsFeedback = "The baseline was cleared for this session, but browser storage prevented clearing its saved copy."; }
  renderSprintFoundations();
  practiceProgress = parsePracticeProgress(null);
  savePracticeProgress();
  renderPracticeHistory();
  try { localStorage.removeItem(BEST_KEY); } catch { /* Local storage may be disabled in private browsing. */ }
  lastSavedBest = null;
  bestElement.textContent = "--:--.--";
  renderLocalProgress();
  profileMenu.open = false;
});
getElement<HTMLButtonElement>("start-button").addEventListener("keydown", (event) => {
  // Native Enter/Space activation already dispatches click; don't swallow Escape
  // or other global game controls when this button retains keyboard focus.
  if (event.code === "Enter" || event.code === "Space") event.stopPropagation();
});

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-control], [data-action]")) {
  const control = button.dataset.control;
  const action = button.dataset.action;

  // Let native buttons handle Enter/Space activation without also triggering
  // the window-level game keyboard mapping.
  button.addEventListener("keydown", (event) => {
    if (event.code === "Enter" || event.code === "Space") event.stopPropagation();
  });

  if (action === "hard_drop" || action === "hold" || action === "rotate_clockwise" || action === "rotate_counter_clockwise") {
    // Click supports touch, mouse, keyboard activation and assistive technology.
    button.addEventListener("click", () => enqueuePress(action));
    continue;
  }
  if (control !== "left" && control !== "right" && control !== "soft_drop") continue;

  // Keyboard/screen-reader activation is a short, deterministic tap. Soft drop
  // stays held long enough to reach its first 12-tick drop interval.
  button.addEventListener("click", (event) => {
    if (event.detail !== 0 || paused || !simulation) return;
    const tick = simulation.nextTick;
    enqueueAt({ type: "key_down", control }, tick);
    enqueueAt({ type: "key_up", control }, controlTapReleaseTick(tick, control));
  });

  let activePointer: number | null = null;
  let pointerStartTick: number | null = null;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (paused) return;
    activePointer = event.pointerId;
    pointerStartTick = simulation?.nextTick ?? null;
    button.setPointerCapture(event.pointerId);
    enqueueKeyDown(control);
  });
  const release = (event: PointerEvent) => {
    if (activePointer !== event.pointerId) return;
    activePointer = null;
    if (
      control === "soft_drop" &&
      pointerStartTick !== null &&
      simulation &&
      simulation.nextTick < controlTapReleaseTick(pointerStartTick, control)
    ) {
      enqueueAt({ type: "key_up", control }, controlTapReleaseTick(pointerStartTick, control));
    } else {
      enqueueKeyUp(control);
    }
    pointerStartTick = null;
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

function makePiecePreview(type: string | null, compact = false): HTMLDivElement {
  const preview = document.createElement("div");
  preview.className = compact ? "mini-piece" : "queue-piece";
  if (!type) {
    preview.classList.add("empty-hold");
    preview.innerHTML = "<span>EMPTY</span>";
    return preview;
  }
  const cells = document.createElement("div");
  cells.className = "piece-preview-grid";
  const mask = PIECE_MASKS[type as keyof typeof PIECE_MASKS][0];
  const width = Math.max(...mask.map((row) => row.length));
  cells.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
  for (const row of mask) {
    for (const value of row) {
      const cell = document.createElement("i");
      if (value === "1") cell.className = `piece-cell piece-${type}`;
      cells.append(cell);
    }
  }
  preview.append(cells);
  return preview;
}

function drawBoard(state: SimulationState): void {
  const ghostCells = new Set(
    state.status === "active"
      ? pieceCells(hardDrop(state.board, state.activePiece))
          .filter((cell) => cell.y >= 20)
          .map((cell) => `${cell.x},${cell.y}`)
      : [],
  );
  const activeCells = new Set(
    state.status === "active"
      ? pieceCells(state.activePiece).filter((cell) => cell.y >= 20).map((cell) => `${cell.x},${cell.y}`)
      : [],
  );
  const fragment = document.createDocumentFragment();
  for (let y = 20; y < 40; y += 1) {
    for (let x = 0; x < 10; x += 1) {
      const cell = document.createElement("div");
      cell.className = "board-cell";
      const boardIndex = y * 10 + x;
      if (state.board[boardIndex] === 1) cell.classList.add("is-locked");
      if (state.garbageMask?.[boardIndex] === 1) cell.classList.add("is-garbage");
      const key = `${x},${y}`;
      if (ghostCells.has(key) && !activeCells.has(key) && state.board[y * 10 + x] === 0) cell.classList.add("is-ghost");
      if (activeCells.has(key)) cell.classList.add("is-active", `piece-${state.activePiece.type}`);
      fragment.append(cell);
    }
  }
  boardElement.replaceChildren(fragment);
}

type LiveDownstackAnalysis = {
  opportunities: ReturnType<typeof inspectNextPieceGarbageOpportunities>;
  twoPieceSetup: ReturnType<typeof inspectTwoPieceSetupRoutes> | null;
  threePieceRecovery: ReturnType<typeof inspectThreePieceRecoveryRoute> | null;
  openings: ReturnType<typeof inspectGarbageOpenings>;
};

type LiveDownstackRequest = {
  requestId: number;
  board: SimulationState["board"];
  garbageMask: NonNullable<SimulationState["garbageMask"]>;
  piece: SimulationState["activePiece"];
  pieceKey: string;
  queueKey: string;
  upcomingPieces: SimulationState["queue"]["pending"];
};

let liveDownstackCache: {
  board: SimulationState["board"];
  garbageMask: NonNullable<SimulationState["garbageMask"]>;
  pieceKey: string;
  queueKey: string;
  analysis: LiveDownstackAnalysis;
} | null = null;
let liveDownstackWorker: Worker | null = null;
let liveDownstackWorkerDisabled = false;
let liveDownstackInFlight: LiveDownstackRequest | null = null;
let liveDownstackQueued: LiveDownstackRequest | null = null;
let liveDownstackDesired: LiveDownstackRequest | null = null;
let liveDownstackRequestSequence = 0;
let liveDownstackAnalysisError = false;
let liveDownstackFailedState: {
  board: SimulationState["board"];
  garbageMask: NonNullable<SimulationState["garbageMask"]>;
  pieceKey: string;
  queueKey: string;
} | null = null;

let liveDownstackFallbackStaticCache: {
  board: SimulationState["board"];
  garbageMask: NonNullable<SimulationState["garbageMask"]>;
  piece: SimulationState["activePiece"]["type"];
  queueKey: string;
  analysis: Pick<LiveDownstackAnalysis, "twoPieceSetup" | "threePieceRecovery" | "openings">;
} | null = null;

function analyseLiveDownstack(request: LiveDownstackRequest): LiveDownstackAnalysis {
  const queueKey = request.upcomingPieces.join(":");
  let staticAnalysis = liveDownstackFallbackStaticCache;
  if (
    !staticAnalysis ||
    staticAnalysis.board !== request.board ||
    staticAnalysis.garbageMask !== request.garbageMask ||
    staticAnalysis.piece !== request.piece.type ||
    staticAnalysis.queueKey !== queueKey
  ) {
    // Setup witnesses are board-level geometry from the normal spawn state.
    // Current-piece reachability to the witness is refreshed independently.
    const twoPieceSetup = request.upcomingPieces[0]
      ? inspectTwoPieceSetupRoutes(
          request.board,
          request.garbageMask,
          request.piece.type,
          request.upcomingPieces[0],
        )
      : null;
    const threePieceRecovery = twoPieceSetup?.setupRoutes === 0 &&
      request.upcomingPieces[0] && request.upcomingPieces[1]
      ? inspectThreePieceRecoveryRoute(
          request.board,
          request.garbageMask,
          request.piece.type,
          request.upcomingPieces[0],
          request.upcomingPieces[1],
        )
      : null;
    staticAnalysis = {
      board: request.board,
      garbageMask: request.garbageMask,
      piece: request.piece.type,
      queueKey,
      analysis: {
        twoPieceSetup,
        threePieceRecovery,
        openings: inspectGarbageOpenings(request.board, request.garbageMask),
      },
    };
    liveDownstackFallbackStaticCache = staticAnalysis;
  }

  const targetLanding = staticAnalysis.analysis.twoPieceSetup?.example?.firstLanding ??
    staticAnalysis.analysis.threePieceRecovery?.example?.firstLanding;
  const opportunities = inspectNextPieceGarbageOpportunities(
    request.board,
    request.garbageMask,
    request.piece.type,
    request.piece,
    targetLanding,
  );
  return { opportunities, ...staticAnalysis.analysis };
}

function acceptLiveDownstackAnalysis(
  request: LiveDownstackRequest,
  analysis: LiveDownstackAnalysis,
  renderAfter = true,
): void {
  if (liveDownstackDesired?.requestId !== request.requestId) return;
  liveDownstackCache = {
    board: request.board,
    garbageMask: request.garbageMask,
    pieceKey: request.pieceKey,
    queueKey: request.queueKey,
    analysis,
  };
  liveDownstackDesired = null;
  liveDownstackAnalysisError = false;
  if (renderAfter && currentMode === "cheese" && simulation?.status === "active") {
    renderLiveDownstackCoach(simulation);
  }
}

function disableLiveDownstackWorkerAndFallback(): void {
  liveDownstackWorker?.terminate();
  liveDownstackWorker = null;
  liveDownstackWorkerDisabled = true;
  liveDownstackInFlight = null;
  liveDownstackQueued = null;
  const latest = liveDownstackDesired;
  if (!latest) return;
  try {
    acceptLiveDownstackAnalysis(latest, analyseLiveDownstack(latest));
  } catch {
    liveDownstackAnalysisError = true;
    liveDownstackFailedState = {
      board: latest.board,
      garbageMask: latest.garbageMask,
      pieceKey: latest.pieceKey,
      queueKey: latest.queueKey,
    };
    liveDownstackDesired = null;
    if (currentMode === "cheese" && simulation?.status === "active") {
      renderLiveDownstackCoach(simulation);
    }
  }
}

function ensureLiveDownstackWorker(): Worker | null {
  if (liveDownstackWorkerDisabled) return null;
  if (liveDownstackWorker) return liveDownstackWorker;
  try {
    const worker = new Worker(new URL("./downstack.worker.ts", import.meta.url), { type: "module" });
    worker.addEventListener("message", (event: MessageEvent<{
      requestId: number;
      analysis?: LiveDownstackAnalysis;
      error?: string;
    }>) => {
      const request = liveDownstackInFlight;
      if (!request || event.data.requestId !== request.requestId) return;
      liveDownstackInFlight = null;
      if (event.data.analysis) {
        acceptLiveDownstackAnalysis(request, event.data.analysis);
      } else if (liveDownstackDesired?.requestId === request.requestId) {
        disableLiveDownstackWorkerAndFallback();
      }
      dispatchLiveDownstackAnalysis();
    });
    worker.addEventListener("error", () => {
      if (liveDownstackWorker === worker) disableLiveDownstackWorkerAndFallback();
    });
    worker.addEventListener("messageerror", () => {
      // A response that cannot be deserialised must not leave the coach waiting forever.
      if (liveDownstackWorker === worker) disableLiveDownstackWorkerAndFallback();
    });
    liveDownstackWorker = worker;
    return worker;
  } catch {
    liveDownstackWorkerDisabled = true;
    return null;
  }
}

function dispatchLiveDownstackAnalysis(): void {
  if (liveDownstackInFlight || !liveDownstackQueued) return;
  const request = liveDownstackQueued;
  liveDownstackQueued = null;
  const worker = ensureLiveDownstackWorker();
  if (!worker) {
    try {
      acceptLiveDownstackAnalysis(request, analyseLiveDownstack(request), false);
    } catch {
      if (liveDownstackDesired?.requestId === request.requestId) {
        liveDownstackAnalysisError = true;
        liveDownstackFailedState = {
          board: request.board,
          garbageMask: request.garbageMask,
          pieceKey: request.pieceKey,
          queueKey: request.queueKey,
        };
        liveDownstackDesired = null;
      }
    }
    return;
  }
  liveDownstackInFlight = request;
  try {
    worker.postMessage({
      requestId: request.requestId,
      board: new Uint8Array(request.board),
      garbageMask: new Uint8Array(request.garbageMask),
      piece: { ...request.piece },
      upcomingPieces: [...request.upcomingPieces],
    });
  } catch {
    disableLiveDownstackWorkerAndFallback();
  }
}

function requestLiveDownstackAnalysis(
  state: SimulationState,
  pieceKey: string,
  queueKey: string,
): void {
  const matches = (request: LiveDownstackRequest | null): boolean =>
    Boolean(request &&
      request.board === state.board &&
      request.garbageMask === state.garbageMask &&
      request.pieceKey === pieceKey &&
      request.queueKey === queueKey);
  if (matches(liveDownstackDesired) || (
    liveDownstackCache?.board === state.board &&
    liveDownstackCache.garbageMask === state.garbageMask &&
    liveDownstackCache.pieceKey === pieceKey &&
    liveDownstackCache.queueKey === queueKey
  ) || (
    liveDownstackFailedState?.board === state.board &&
    liveDownstackFailedState.garbageMask === state.garbageMask &&
    liveDownstackFailedState.pieceKey === pieceKey &&
    liveDownstackFailedState.queueKey === queueKey
  )) return;

  const request: LiveDownstackRequest = {
    requestId: ++liveDownstackRequestSequence,
    board: state.board,
    garbageMask: state.garbageMask!,
    piece: { ...state.activePiece },
    pieceKey,
    queueKey,
    upcomingPieces: state.queue.pending.slice(0, 2),
  };
  liveDownstackDesired = request;
  liveDownstackQueued = request;
  liveDownstackAnalysisError = false;
  liveDownstackFailedState = null;
  dispatchLiveDownstackAnalysis();
}

type DownstackInputAction = "left" | "right" | "down" | "rotate_cw" | "rotate_ccw" | "hard_drop";

function formatDownstackInputPath(path: readonly DownstackInputAction[]): string {
  const labels: Record<DownstackInputAction, string> = {
    left: "LEFT", right: "RIGHT", down: "DOWN",
    rotate_cw: "ROTATE CLOCKWISE", rotate_ccw: "ROTATE COUNTER-CLOCKWISE", hard_drop: "HARD DROP",
  };
  const groups: Array<{ action: string; count: number }> = [];
  for (const action of path) {
    const label = labels[action];
    const last = groups[groups.length - 1];
    if (last?.action === label && action !== "hard_drop") last.count += 1;
    else groups.push({ action: label, count: 1 });
  }
  return groups.map(({ action, count }) => count > 1 ? action + " × " + count : action).join(" → ");
}

function renderLiveDownstackCoach(state: SimulationState): void {
  const active = currentMode === "cheese" && simulation?.status === "active" && Boolean(state.garbageMask);
  liveDownstackCoach.hidden = !active;
  if (!active || !state.garbageMask) return;

  const piece = state.activePiece;
  const pieceKey = `${piece.type}:${piece.orientation}:${piece.x}:${piece.y}`;
  const upcomingPieces = state.queue.pending;
  const queueKey = `${upcomingPieces[0] ?? "-"}:${upcomingPieces[1] ?? "-"}`;
  const cacheMatches = Boolean(
    liveDownstackCache &&
    liveDownstackCache.board === state.board &&
    liveDownstackCache.garbageMask === state.garbageMask &&
    liveDownstackCache.queueKey === queueKey &&
    liveDownstackCache.pieceKey === pieceKey
  );

  if (!cacheMatches) {
    requestLiveDownstackAnalysis(state, pieceKey, queueKey);
    if (
      liveDownstackCache?.board === state.board &&
      liveDownstackCache.garbageMask === state.garbageMask &&
      liveDownstackCache.pieceKey === pieceKey &&
      liveDownstackCache.queueKey === queueKey
    ) {
      renderLiveDownstackCoach(state);
      return;
    }
    const sameBoardAnalysis = liveDownstackCache &&
      liveDownstackCache.board === state.board &&
      liveDownstackCache.garbageMask === state.garbageMask
      ? liveDownstackCache.analysis
      : null;
    const openings = sameBoardAnalysis?.openings ?? inspectGarbageOpenings(state.board, state.garbageMask);
    liveDownstackTitle.textContent = "CURRENT PIECE · " + piece.type;
    liveDownstackCount.textContent = liveDownstackAnalysisError
      ? "Downstack analysis is temporarily unavailable."
      : "Analysing reachable landings…";
    liveDownstackAdvice.textContent = liveDownstackAnalysisError
      ? "The game is still playable. Restart the run to retry downstack analysis."
      : "Checking current-piece reachability and possible setup routes. You can keep playing.";
    const visibleOpenings = openings.filter((opening) => opening.row >= 20);
    liveDownstackOpenings.textContent = visibleOpenings.length > 0
      ? "Visible garbage openings, top to bottom (row : columns): " +
        visibleOpenings.map((opening) =>
          (opening.row - 19) + " : " + (opening.columns.length > 0
            ? opening.columns.map((column) => column + 1).join(", ")
            : "blocked"),
        ).join("  ·  ")
      : "No original garbage rows remain in the visible field.";
    liveDownstackSetup.textContent = liveDownstackAnalysisError
      ? "No current route is being shown because analysis did not complete."
      : "The coach is analysing this piece position. Advice will update when the current search finishes.";
    liveDownstackExample.textContent = "No immediate-clear example is available until analysis completes.";
    return;
  }

  const analysis = liveDownstackCache!.analysis;
  const opportunities = analysis.opportunities;
  liveDownstackTitle.textContent = "CURRENT PIECE · " + piece.type;
  liveDownstackCount.textContent = opportunities.placementsClearingGarbage +
    " / " + opportunities.candidatePlacements + " reachable landings clear garbage";

  liveDownstackAdvice.textContent = opportunities.placementsClearingGarbage > 0
    ? "This piece has " + opportunities.placementsClearingGarbage +
      " geometric landing option(s) that clear original garbage. The largest single clear removes " +
      opportunities.maximumGarbageRowsFromOnePlacement + " row(s). Compare the landing with your next preview before committing."
    : "No immediate original-garbage clear was found from this piece's current position. Do not force a clear: inspect the next pieces and consider a setup that keeps the remaining openings accessible.";

  const visibleOpenings = analysis.openings.filter((opening) => opening.row >= 20);
  liveDownstackOpenings.textContent = visibleOpenings.length > 0
    ? "Visible garbage openings, top to bottom (row : columns): " +
      visibleOpenings.map((opening) =>
        (opening.row - 19) + " : " + (opening.columns.length > 0
          ? opening.columns.map((column) => column + 1).join(", ")
          : "blocked"),
      ).join("  ·  ")
    : "No original garbage rows remain in the visible field.";

  const example = opportunities.example;
  const twoPiece = analysis.twoPieceSetup;
  const threePiece = analysis.threePieceRecovery;
  const landingLabel = (landing: { type: string; x: number; orientation: number }): string =>
    landing.type + " at column " + (landing.x + 1) + " (orientation " + landing.orientation + ")";
  if (opportunities.placementsClearingGarbage > 0) {
    liveDownstackSetup.textContent = "An immediate clear is available, so multi-piece setup search is skipped.";
  } else if (twoPiece?.example) {
    const route = twoPiece.example;
    liveDownstackSetup.textContent =
      "Two-piece setup witness (not a recommendation): place " +
      landingLabel(route.firstLanding) + ", then " + landingLabel(route.secondLanding) +
      "; the second placement clears " + route.garbageRowsClearedBySecond +
      " original garbage row(s). " +
      (opportunities.targetInputPath === null
        ? "The original first landing is no longer reachable from the current piece position; "
        : "Current-piece inputs: " + formatDownstackInputPath(opportunities.targetInputPath ?? route.firstInputPath) + " → then ") +
      (opportunities.targetInputPath === null ? "the displayed board sequence remains a geometric witness, not a current input route. " : "") +
      "Second-piece inputs from its spawn: " + formatDownstackInputPath(route.secondInputPath) + ".";
  } else if (threePiece?.example) {
    const route = threePiece.example;
    liveDownstackSetup.textContent =
      "Three-piece recovery witness from a bounded sample (not a recommendation): " +
      landingLabel(route.firstLanding) + " → " +
      landingLabel(route.secondLanding) + " → " +
      landingLabel(route.thirdLanding) + "; the third placement clears " +
      route.garbageRowsClearedByThird + " original garbage row(s). " +
      (opportunities.targetInputPath === null
        ? "The original first landing is no longer reachable from the current piece position; "
        : "Current-piece inputs: " + formatDownstackInputPath(opportunities.targetInputPath ?? route.firstInputPath) + " → then ") +
      (opportunities.targetInputPath === null ? "the displayed board sequence remains a geometric witness, not a current input route. " : "") +
      "Later-piece inputs from their spawns: " + formatDownstackInputPath(route.secondInputPath) + " → then " +
      formatDownstackInputPath(route.thirdInputPath) + ".";
  } else if (twoPiece && threePiece) {
    liveDownstackSetup.textContent =
      "No route found in the bounded two-piece search or sampled three-piece search. " +
      "That does not prove no route exists; HOLD and timing are not modelled.";
  } else {
    liveDownstackSetup.textContent = "Not enough upcoming pieces are available to search a multi-piece setup.";
  }
  liveDownstackExample.textContent = example
    ? "Example landing (not a recommendation): " + example.landing.type +
      " · orientation " + example.landing.orientation +
      " · anchor column " + (example.landing.x + 1) +
      " · landing row " + (example.landing.y + 1) +
      " · clears " + example.garbageRowsCleared + " original garbage row(s). " +
      "One untimed input route: " + formatDownstackInputPath(example.inputPath) + "."
    : "No immediate-clear landing example is available for this piece.";
}

function render(): void {
  const state = simulation ?? previewState;
  drawBoard(state);
  renderLiveDownstackCoach(state);
  const terminal = simulation ? getSimulationResult(simulation) : null;
  const ticks = simulation?.elapsedTicks ?? 0;
  const lines = simulation?.linesCleared ?? 0;
  const objectiveProgress = completeLineTrainingMode && completeLineScenario?.id === "replay-downstack"
    ? Math.max(0, (simulation?.garbageRowsCleared ?? completeLineInitialGarbageRows) - completeLineInitialGarbageRows)
    : completeLineTrainingMode && completeLineScenario?.id === "replay-placement"
      ? Math.max(0, simulation?.piecesLocked ?? 0)
      : completeLineTrainingMode
        ? lines
      : currentMode === "cheese"
        ? (simulation?.garbageRowsCleared ?? previewState.garbageRowsCleared ?? 0)
        : lines;
  const objectiveTarget = completeLineTrainingMode && completeLineScenario
    ? completeLineScenario.id === "replay-downstack"
      ? completeLineScenario.targetGarbageRows
      : completeLineScenario.id === "replay-placement"
        ? completeLineScenario.targetPlacements
        : completeLineScenario.targetLines
    : currentMode === "cheese"
      ? (simulation?.garbageRowsTarget ?? previewState.garbageRowsTarget ?? cheeseGarbageHeight)
      : 40;
  timerElement.innerHTML = `${formatTime(ticks).slice(0, 5)}<span>${formatTime(ticks).slice(5)}</span>`;
  getElement<HTMLElement>("pieces-locked").textContent = String(simulation?.piecesLocked ?? 0);
  bestElement.textContent = currentMode === "cheese" ? "--:--.--" : lastSavedBest ? formatTime(lastSavedBest) : "--:--.--";
  linesElement.textContent = String(objectiveProgress);
  if (completeLineTrainingMode && completeLineScenario) {
    modePillTitle.textContent = "TRAINING";
    boardRulesetElement.textContent = `${completeLineScenario.id.toUpperCase()} · V1`;
    objectiveTotalElement.textContent = String(objectiveTarget);
    if (completeLineScenario.id === "replay-downstack") {
      modePillSubtitle.textContent = `DOWNSTACK · ${completeLineScenario.maxPlacements} PIECES`;
      topbarModeLabel.textContent = "REPLAY DOWNSTACK PRACTICE";
      objectiveUnitElement.textContent = "ORIGINAL GARBAGE ROWS";
    } else if (completeLineScenario.id === "replay-placement") {
      modePillSubtitle.textContent = "REPLAY · 1 PLACEMENT";
      topbarModeLabel.textContent = "REPLAY PLACEMENT RETRY";
      objectiveUnitElement.textContent = "PIECES LOCKED";
    } else {
      modePillSubtitle.textContent = `${completeLineScenario.targetLines}-LINE LESSON`;
      topbarModeLabel.textContent = completeLineScenario.id === "four-line-well" ? "FOUR-LINE WELL LESSON" : "COMPLETE THE LINE";
      objectiveUnitElement.textContent = "LINES CLEARED";
    }
  }
  getElement<HTMLElement>("lines-left").textContent = String(Math.max(0, objectiveTarget - objectiveProgress));
  const percent = Math.min(100, (objectiveProgress / objectiveTarget) * 100);
  progressFill.style.width = `${percent}%`;
  progressPercent.textContent = `${Math.round(percent)}%`;
  if (completeLineTrainingMode && completeLineScenario?.id === "replay-downstack") {
    // The replay is the immutable source for this practice attempt. Re-derive
    // its export availability on every render so terminal-state/UI transitions
    // cannot accidentally hide the original replay during a retry.
    lastReplay = replayDownstackSourceReplay;
    exportReplayButton.hidden = replayDownstackSourceReplay === null;
  }
  holdElement.replaceChildren(makePiecePreview(state.heldPiece, true));
  nextElement.replaceChildren(...getPreviewPieces(state.queue).map((piece, index) => {
    const item = document.createElement("div");
    item.className = "next-item";
    const number = document.createElement("span");
    number.className = "next-index";
    number.textContent = String(index + 1).padStart(2, "0");
    item.append(number, makePiecePreview(piece));
    return item;
  }));
  if (terminal) finishRun();
}

function frame(now: number): void {
  if (replayPlaybackRunning && replayPlayback && replayPlaybackSnapshot) {
    if (replayPlaybackPreviousFrameTime === null) replayPlaybackPreviousFrameTime = now;
    const playbackDelta = Math.max(0, now - replayPlaybackPreviousFrameTime);
    replayPlaybackPreviousFrameTime = now;
    replayPlaybackAccumulator += playbackDelta * TICK_RATE / 1000;
    let snapshot = replayPlaybackSnapshot;
    let steps = 0;
    while (replayPlaybackAccumulator >= 1 && steps < TICK_RATE && !snapshot.isAtEnd) {
      snapshot = replayPlayback.step();
      replayPlaybackAccumulator -= 1;
      steps += 1;
    }
    if (snapshot.isAtEnd) {
      replayPlaybackRunning = false;
      replayPlaybackPreviousFrameTime = null;
      replayPlaybackAccumulator = 0;
    }
    if (steps > 0) renderReplayPlayback(snapshot);
  } else {
    replayPlaybackPreviousFrameTime = null;
    replayPlaybackAccumulator = 0;
  }
  if (previousFrameTime === null) previousFrameTime = now;
  const delta = Math.max(0, now - previousFrameTime);
  previousFrameTime = now;
  if (simulation && simulation.status === "active" && !paused) {
    accumulator += delta;
    let steps = 0;
    while (accumulator >= TICK_MS && steps < 60 && simulation.status === "active" && !paused) {
      const queuedEvents = pendingEvents.get(simulation.nextTick) ?? [];
      pendingEvents.delete(simulation.nextTick);
      const events = stampPendingEvents(simulation.nextTick, queuedEvents, eventSequence);
      eventSequence += events.length;
      const beforeTick = simulation;
      const advanced = advanceTickWithTerminalCutoff(simulation, events);
      recordedEvents.push(...advanced.processedEvents);
      simulation = advanced.state;
      if (completeLineTrainingActive && completeLineScenario) {
        const objective = evaluateTrainingScenarioObjective(completeLineScenario, completeLineInitialLines, simulation);
        if (objective.status === "passed") finishCompleteLineTraining();
        else if (
          completeLineScenario.id !== "replay-downstack" &&
          simulation.piecesLocked > beforeTick.piecesLocked
        ) {
          completeLineTrainingActive = false;
          paused = true;
          pauseButton.disabled = true;
          completeLineHintButton.disabled = true;
          completeLineStatusElement.textContent = "NOT COMPLETED · PLACEMENT DID NOT CLEAR";
          completeLineFeedbackElement.textContent = completeLineScenario.id === "four-line-well"
            ? "The I piece locked above the stack. Move it one column right so its four cells line up with the open well before dropping. Press RESTART to try again."
            : "The piece locked, but the target row stayed uncleared. Check that all four cells of the horizontal I piece cover the gap before dropping. Press RESTART to try again.";
          statusElement.textContent = "LESSON NOT COMPLETED";
          statusElement.className = "status-ready";
        } else if (objective.status === "failed") {
          if (completeLineScenario.id === "replay-downstack") recordDownstackPracticeOutcome("failed");
          completeLineTrainingActive = false;
          paused = true;
          pauseButton.disabled = true;
          completeLineHintButton.disabled = true;
          completeLineStatusElement.textContent = "NOT COMPLETED";
          completeLineFeedbackElement.textContent = objective.message +
            (completeLineScenario.id === "replay-downstack"
              ? " " + describeDownstackPracticeHistory(completeLineScenario.scenarioKey)
              : "");
          statusElement.textContent = "LESSON NOT COMPLETED";
          statusElement.className = "status-ready";
        }
      }
      if (
        holdPracticeActive &&
        beforeTick.status === "active" &&
        simulation.status === "active" &&
        !beforeTick.holdUsedThisPiece &&
        simulation.holdUsedThisPiece &&
        simulation.heldPiece === beforeTick.activePiece.type
      ) {
        finishHoldPractice();
      }
      if (
        rotationPracticeActive &&
        simulation.status === "active" &&
        simulation.piecesLocked > beforeTick.piecesLocked &&
        recordedEvents.some((event) =>
          event.type === "press" &&
          (event.action === "rotate_clockwise" || event.action === "rotate_counter_clockwise")
        )
      ) {
        // A normal gravity lock is not the end of this exercise. Keep the
        // attempt active until a rotation input has been recorded and a piece
        // subsequently locks, otherwise leaving practice is mislabelled as
        // an unverified completion instead of an abandonment.
        finishRotationPractice();
      }
      accumulator -= TICK_MS;
      steps += 1;
    }
    if (steps > 0) render();
  }
  requestAnimationFrame(frame);
}

function initialiseArtwork(): void {
  const shell = document.querySelector<HTMLElement>(".app-shell");
  shell?.style.setProperty("--hero-image", `url("${heroImage}")`);
  shell?.style.setProperty("--grid-texture", `url("${gridTexture}")`);
}
initialiseArtwork();
render();
requestAnimationFrame(frame);
