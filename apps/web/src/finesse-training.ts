import { BOARD_HEIGHT, BOARD_WIDTH, VISIBLE_HEIGHT, hardDrop } from "../../../packages/sim-core/src/board.ts";
import {
  advanceSimulationTickWithTransitions,
  type SimulationEvent,
  type SimulationState,
} from "../../../packages/sim-core/src/simulation.ts";
import { pieceCells } from "../../../packages/sim-core/src/pieces.ts";
import {
  controlTapReleaseTick,
  keyboardDownInput,
  keyboardUpInput,
  stampPendingEvents,
  type PendingInput,
} from "./input.ts";
import {
  createFinesseChallenge,
  FINESSE_CHALLENGE_VERSIONS,
  finesseCellsMatch,
  type FinesseCell,
  type FinesseChallenge,
} from "./finesse-scenarios.ts";

const TICK_MS = 1000 / 240;
const HISTORY_KEY = "utetris.finesse-foundations.v1";

type FinesseHistory = {
  version: 1;
  attempts: number;
  passes: number;
  lastResult: "passed" | "not-matched" | null;
};

function readHistory(): FinesseHistory {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "null") as Partial<FinesseHistory> | null;
    if (
      value?.version === 1 &&
      Number.isSafeInteger(value.attempts) && (value.attempts ?? -1) >= 0 &&
      Number.isSafeInteger(value.passes) && (value.passes ?? -1) >= 0 &&
      (value.passes ?? 0) <= (value.attempts ?? 0) &&
      (value.lastResult === null || value.lastResult === "passed" || value.lastResult === "not-matched")
    ) {
      return {
        version: 1,
        attempts: value.attempts as number,
        passes: value.passes as number,
        lastResult: value.lastResult,
      };
    }
  } catch {
    // Storage can be unavailable in private browsing; the lesson remains playable.
  }
  return { version: 1, attempts: 0, passes: 0, lastResult: null };
}

function saveHistory(history: FinesseHistory): void {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); }
  catch { /* Keep the current session playable when storage is unavailable. */ }
}

function actionLabel(input: PendingInput): string | null {
  if (input.type === "key_down") {
    if (input.control === "left") return "Move left";
    if (input.control === "right") return "Move right";
    return "Soft drop";
  }
  if (input.type === "press") {
    switch (input.action) {
      case "rotate_clockwise": return "Rotate clockwise";
      case "rotate_counter_clockwise": return "Rotate counter-clockwise";
      case "hard_drop": return "Hard drop";
      case "hold": return "Hold";
    }
  }
  return null;
}

function appendStyle(): void {
  if (document.getElementById("finesse-training-style")) return;
  const style = document.createElement("style");
  style.id = "finesse-training-style";
  style.textContent = `
    #finesse-training-launcher { margin-top: 18px; }
    #finesse-training-launcher .finesse-launch-copy { color: var(--muted, #8793ad); max-width: 68ch; line-height: 1.6; }
    #finesse-training-launcher .finesse-open { margin-top: 12px; }
    #finesse-dialog { width: min(900px, calc(100vw - 24px)); max-width: 900px; max-height: min(92dvh, 920px); padding: 0; border: 1px solid rgba(148,166,202,.22); border-radius: 18px; color: #f2f5ff; background: #0b1220; box-shadow: 0 24px 90px rgba(0,0,0,.65); }
    #finesse-dialog::backdrop { background: rgba(3,7,15,.82); backdrop-filter: blur(8px); }
    .finesse-dialog-inner { padding: clamp(16px, 3vw, 28px); overflow-y: auto; max-height: min(92dvh, 920px); }
    .finesse-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; }
    .finesse-heading h2 { margin:4px 0 0; font-size:clamp(1.25rem,3vw,1.8rem); }
    .finesse-close { border:1px solid rgba(148,166,202,.28); border-radius:10px; background:#131e31; color:#dce6f7; min-width:44px; min-height:44px; }
    .finesse-description { color:#aab7ce; line-height:1.55; max-width:70ch; }
    .finesse-workspace { display:grid; grid-template-columns:minmax(0, 1fr) minmax(220px, .8fr); gap:18px; align-items:start; margin-top:18px; }
    .finesse-board-wrap { width:min(100%, 340px); margin-inline:auto; border:1px solid rgba(148,166,202,.22); border-radius:14px; overflow:hidden; background:#080d17; }
    #finesse-board { display:block; width:100%; height:auto; aspect-ratio:1/2; }
    .finesse-side { display:grid; gap:12px; }
    .finesse-info-card { padding:14px; border:1px solid rgba(148,166,202,.16); border-radius:12px; background:rgba(20,30,48,.72); }
    .finesse-info-card strong { display:block; margin-bottom:7px; font-size:.78rem; letter-spacing:.08em; color:#8ea3c5; }
    .finesse-info-card p { margin:0; color:#dce6f7; line-height:1.5; }
    .finesse-reference-list { margin:8px 0 0; padding-left:20px; color:#dce6f7; line-height:1.8; }
    #finesse-dialog .touch-controls { display:grid !important; gap:8px; margin-top:14px; }
    #finesse-dialog .touch-row { display:flex; justify-content:center; gap:8px; }
    #finesse-dialog .touch-row button { flex:1; min-width:44px; min-height:48px; border:1px solid rgba(148,166,202,.24); border-radius:11px; background:#17243a; color:#f2f5ff; font-weight:700; touch-action:none; }
    #finesse-dialog .touch-row button:active { background:#29405f; }
    #finesse-dialog .touch-row .touch-drop { flex:2; background:#214c61; }
    #finesse-touch-control-slot { margin-top:14px; }
    .finesse-status { min-height:50px; margin:14px 0 0; padding:12px 14px; border-radius:10px; background:rgba(105,232,243,.08); color:#cceff3; line-height:1.5; }
    .finesse-status[data-state="passed"] { background:rgba(75,190,139,.12); color:#b9f3d8; }
    .finesse-status[data-state="failed"] { background:rgba(238,151,110,.1); color:#ffd4c3; }
    .finesse-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
    .finesse-actions button { min-height:44px; }
    .finesse-observed { color:#b9c8df; line-height:1.65; overflow-wrap:anywhere; }
    .finesse-note { color:#8d9bb4; font-size:.82rem; line-height:1.5; }
    .finesse-focus:focus-visible, #finesse-dialog button:focus-visible { outline:3px solid #69e8f3; outline-offset:3px; }
    @media (max-width: 680px) {
      #finesse-dialog { position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; border-radius:0; overflow:hidden; }
      .finesse-dialog-inner { box-sizing:border-box; height:100%; padding:14px 14px calc(210px + env(safe-area-inset-bottom)); max-height:100dvh; overflow-y:auto; overscroll-behavior:contain; }
      .finesse-workspace { grid-template-columns:1fr; gap:12px; }
      .finesse-board-wrap { width:min(62vw, 280px); }
      .finesse-side { grid-template-columns:1fr; }
      .finesse-info-card { padding:11px; }
      #finesse-dialog .touch-controls {
        position:fixed; z-index:100; left:0; right:0; bottom:0;
        display:grid !important; gap:6px; margin:0;
        padding:9px 12px calc(9px + env(safe-area-inset-bottom));
        border-top:1px solid rgba(124,153,199,.24);
        background:rgba(8,14,27,.97);
        box-shadow:0 -12px 35px rgba(0,0,0,.35);
        backdrop-filter:blur(16px);
      }
      #finesse-dialog .touch-row { gap:8px; }
      #finesse-dialog .touch-row button {
        min-width:44px; min-height:52px; border-radius:9px;
        font-size:20px; touch-action:none; user-select:none; -webkit-user-select:none;
      }
      #finesse-dialog .touch-row .touch-secondary,
      #finesse-dialog .touch-row .touch-drop { font-size:12px; font-weight:750; }
      #finesse-dialog .touch-row .touch-drop { background:linear-gradient(100deg,#63e3ed,#9b9aff); color:#08111e; border:0; }
    }
    @media (prefers-reduced-motion: reduce) {
      #finesse-dialog, #finesse-dialog * { scroll-behavior:auto !important; animation:none !important; transition:none !important; }
    }
  `;
  document.head.append(style);
}

function mount(): void {
  const foundations = document.getElementById("sprint-foundations");
  if (!foundations || document.getElementById("finesse-training-launcher")) return;
  appendStyle();

  const launcher = document.createElement("section");
  launcher.id = "finesse-training-launcher";
  launcher.className = "foundations-section panel";
  launcher.setAttribute("aria-labelledby", "finesse-launch-title");
  launcher.innerHTML = `
    <div class="replay-inspector-heading">
      <div><div class="eyebrow">BUILD CLEAN INPUT HABITS</div><h2 id="finesse-launch-title">Finesse Foundations</h2></div>
      <span class="controls-note">LESSONS 01–02 · OPEN FIELD</span>
    </div>
    <p class="finesse-launch-copy">Practise a repeatable piece placement using UTetris's actual SRS and DAS/ARR simulation. Match the exact target, then review the inputs you used. This lesson teaches accuracy, not a speed score.</p>
    <button id="finesse-open" class="primary-button finesse-open" type="button">OPEN FINESSE TRAINING</button>
    <p id="finesse-launch-history" class="finesse-note" aria-live="polite"></p>
  `;
  foundations.insertAdjacentElement("afterend", launcher);

  const dialog = document.createElement("dialog");
  dialog.id = "finesse-dialog";
  dialog.setAttribute("aria-labelledby", "finesse-dialog-title");
  dialog.innerHTML = `
    <div class="finesse-dialog-inner">
      <div class="finesse-heading">
        <div><div class="eyebrow" id="finesse-lesson-label">LESSON 01 · OPEN FIELD</div><h2 id="finesse-dialog-title">Rotate, shift, place</h2></div>
        <button id="finesse-close" class="finesse-close finesse-focus" type="button" aria-label="Close finesse training">✕</button>
      </div>
      <p class="finesse-description" id="finesse-description">Place the T piece on the outlined target. Follow the reference route, then hard drop. The target is verified from the exact four locked cells, not from the number of buttons pressed.</p>
      <div class="finesse-workspace">
        <div>
          <div class="finesse-board-wrap"><canvas id="finesse-board" width="300" height="600" role="img" aria-label="Tetris board showing the active piece, landing shadow and target placement"></canvas></div>
          <div id="finesse-touch-control-slot" aria-label="Gameplay touch controls"></div>
          <p class="finesse-note">Use the same touch controls as a normal game, or the keyboard: ← / → move · ↓ soft drop · Z counter-clockwise · X or ↑ clockwise · Space hard drop · C hold.</p>
        </div>
        <div class="finesse-side">
          <div class="finesse-info-card"><strong>YOUR TARGET</strong><p id="finesse-target-description">Match the outlined T-piece landing. The board is open, so focus on the movement and rotation sequence.</p></div>
          <div class="finesse-info-card"><strong>LESSON REFERENCE</strong><ol id="finesse-reference-actions" class="finesse-reference-list"></ol></div>
          <div class="finesse-info-card"><strong>LOCAL PRACTICE HISTORY</strong><p id="finesse-history">0 passes from 0 completed attempts.</p></div>
        </div>
      </div>
      <p id="finesse-status" class="finesse-status" role="status" aria-live="polite">Ready when you are. Start with the reference sequence.</p>
      <div class="finesse-actions">
        <button id="finesse-retry" class="primary-button" type="button" hidden>RETRY LESSON</button>
        <button id="finesse-start" class="secondary-button" type="button">RESET CHALLENGE</button>
        <button id="finesse-next" class="secondary-button" type="button" hidden>NEXT LESSON</button>
      </div>
      <p id="finesse-observed" class="finesse-observed" aria-live="polite">Your completed input sequence will appear here.</p>
      <p class="finesse-note">A pass means the canonical simulation locked the exact target cells. This lesson does not claim that its reference route is globally optimal and does not calculate a finesse grade. Closing before a confirmed lock does not count as an attempt.</p>
    </div>
  `;
  document.body.append(dialog);

  const canvas = dialog.querySelector<HTMLCanvasElement>("#finesse-board");
  const context = canvas?.getContext("2d");
  const status = dialog.querySelector<HTMLElement>("#finesse-status");
  const observed = dialog.querySelector<HTMLElement>("#finesse-observed");
  const historyElement = dialog.querySelector<HTMLElement>("#finesse-history");
  const referenceList = dialog.querySelector<HTMLOListElement>("#finesse-reference-actions");
  const lessonLabel = dialog.querySelector<HTMLElement>("#finesse-lesson-label");
  const lessonTitle = dialog.querySelector<HTMLElement>("#finesse-dialog-title");
  const lessonDescription = dialog.querySelector<HTMLElement>("#finesse-description");
  const targetDescription = dialog.querySelector<HTMLElement>("#finesse-target-description");
  const launchHistory = launcher.querySelector<HTMLElement>("#finesse-launch-history");
  const startButton = dialog.querySelector<HTMLButtonElement>("#finesse-start");
  const nextButton = dialog.querySelector<HTMLButtonElement>("#finesse-next");
  const retryButton = dialog.querySelector<HTMLButtonElement>("#finesse-retry");
  const openButton = launcher.querySelector<HTMLButtonElement>("#finesse-open");
  const closeButton = dialog.querySelector<HTMLButtonElement>("#finesse-close");
  const touchControlSlot = dialog.querySelector<HTMLElement>("#finesse-touch-control-slot");
  const gameplayTouchControls = document.querySelector<HTMLElement>(".controls-section .touch-controls");
  if (!canvas || !context || !status || !observed || !historyElement || !referenceList || !lessonLabel || !lessonTitle || !lessonDescription || !targetDescription || !launchHistory || !startButton || !nextButton || !retryButton || !openButton || !closeButton || !touchControlSlot || !gameplayTouchControls) {
    throw new Error("Finesse training UI could not be mounted");
  }

  let touchControlsPlaceholder: Comment | null = null;
  canvas.tabIndex = 0;

  let challengeIndex = 0;
  let challenge: FinesseChallenge | null = null;
  let simulation: SimulationState | null = null;
  let active = false;
  let locked = false;
  let frameHandle = 0;
  let previousFrameTime: number | null = null;
  let accumulator = 0;
  let actualActions: string[] = [];
  let pending = new Map<number, PendingInput[]>();
  let heldKeys = new Set<string>();
  let touchPointers = new Map<number, { control: "left" | "right" | "soft_drop"; startTick: number }>();
  let history = readHistory();

  function renderHistory(): void {
    const passLabel = history.passes === 1 ? "verified pass" : "verified passes";
    const attemptLabel = history.attempts === 1 ? "completed attempt" : "completed attempts";
    const summary = `${history.passes} ${passLabel} from ${history.attempts} ${attemptLabel}.`;
    historyElement.textContent = summary;
    launchHistory.textContent = `LOCAL FINESSE PRACTICE · ${summary}`;
  }

  function drawCells(cells: readonly FinesseCell[], fill: string, stroke?: string): void {
    const cellSize = canvas.width / BOARD_WIDTH;
    for (const cell of cells) {
      const screenY = cell.y - (BOARD_HEIGHT - VISIBLE_HEIGHT);
      if (screenY < 0 || screenY >= VISIBLE_HEIGHT || cell.x < 0 || cell.x >= BOARD_WIDTH) continue;
      const x = cell.x * cellSize;
      const y = screenY * cellSize;
      if (stroke) {
        context!.strokeStyle = stroke;
        context!.lineWidth = 2;
        context!.setLineDash([5, 4]);
        context!.strokeRect(x + 3, y + 3, cellSize - 6, cellSize - 6);
        context!.setLineDash([]);
      } else {
        context!.fillStyle = fill;
        context!.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
        context!.fillStyle = "rgba(255,255,255,.16)";
        context!.fillRect(x + 2, y + 2, cellSize - 4, 3);
      }
    }
  }

  function renderBoard(): void {
    if (!simulation || !challenge) return;
    context.fillStyle = "#080d17";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const cellSize = canvas.width / BOARD_WIDTH;
    for (let row = 0; row < VISIBLE_HEIGHT; row += 1) {
      for (let column = 0; column < BOARD_WIDTH; column += 1) {
        const boardIndex = (BOARD_HEIGHT - VISIBLE_HEIGHT + row) * BOARD_WIDTH + column;
        const x = column * cellSize;
        const y = row * cellSize;
        context.strokeStyle = "rgba(148,166,202,.14)";
        context.lineWidth = 1;
        context.strokeRect(x, y, cellSize, cellSize);
        if (simulation.board[boardIndex] !== 0) {
          context.fillStyle = "#66748b";
          context.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
        }
      }
    }
    drawCells(challenge.targetCells, "transparent", "rgba(238,244,255,.9)");
    if (!locked && simulation.status === "active") {
      const landing = hardDrop(simulation.board, simulation.activePiece);
      drawCells(pieceCells(landing), "transparent", "rgba(105,232,243,.52)");
      drawCells(pieceCells(simulation.activePiece), "#9a65dc");
    }
  }

  function queueInput(input: PendingInput, tick = simulation?.nextTick): void {
    if (!active || locked || !simulation || simulation.status !== "active" || tick === undefined) return;
    const events = pending.get(tick) ?? [];
    events.push(input);
    pending.set(tick, events);
  }

  function finishAttempt(passed: boolean, message: string): void {
    active = false;
    locked = true;
    history = {
      version: 1,
      attempts: history.attempts + 1,
      passes: history.passes + (passed ? 1 : 0),
      lastResult: passed ? "passed" : "not-matched",
    };
    saveHistory(history);
    renderHistory();
    status.dataset.state = passed ? "passed" : "failed";
    status.textContent = message;
    observed.textContent = `YOUR INPUTS: ${actualActions.length ? actualActions.join(" → ") : "No recognised inputs"}\nREFERENCE: ${challenge?.referenceActions.join(" → ") ?? "Not available"}`;
    retryButton.hidden = false;
    nextButton.hidden = challengeIndex >= FINESSE_CHALLENGE_VERSIONS.length - 1;
    startButton.textContent = "RESET CHALLENGE";
    renderBoard();
  }

  function processTick(): void {
    if (!simulation || !active || locked) return;
    const tick = simulation.nextTick;
    const inputs = pending.get(tick) ?? [];
    pending.delete(tick);
    const events = stampPendingEvents(tick, inputs, 0);
    const transition = advanceSimulationTickWithTransitions(simulation, events);
    simulation = transition.state;
    if (transition.lockTransition) {
      const passed = Boolean(challenge && finesseCellsMatch(pieceCells(transition.lockTransition.piece), challenge.targetCells));
      finishAttempt(
        passed,
        passed
          ? "TARGET MATCHED · The canonical simulation confirmed the exact four target cells. No finesse grade is assigned."
          : "PLACEMENT NOT MATCHED · The locked piece did not occupy the exact target cells. No pass was awarded.",
      );
      return;
    }
    if (simulation.status !== "active") {
      finishAttempt(false, "ATTEMPT ENDED · The simulation ended before the target placement was confirmed. No pass was awarded.");
    }
  }

  function frame(now: number): void {
    if (!active) return;
    if (previousFrameTime === null) previousFrameTime = now;
    accumulator += Math.min(100, now - previousFrameTime);
    previousFrameTime = now;
    let steps = 0;
    while (accumulator >= TICK_MS && active && steps < 40) {
      processTick();
      accumulator -= TICK_MS;
      steps += 1;
    }
    renderBoard();
    if (active) frameHandle = requestAnimationFrame(frame);
  }

  function resetChallenge(): void {
    if (frameHandle) cancelAnimationFrame(frameHandle);
    challenge = createFinesseChallenge(FINESSE_CHALLENGE_VERSIONS[challengeIndex] ?? FINESSE_CHALLENGE_VERSIONS[0]);
    lessonLabel.textContent = challenge.lessonLabel;
    lessonTitle.textContent = challenge.title;
    lessonDescription.textContent = challenge.description;
    targetDescription.textContent = challenge.version === "open-field-t-mirror-v1"
      ? "The target mirrors Lesson 01. Focus on counter-clockwise rotation and leftward movement."
      : "The board is open, so focus on the movement and rotation sequence.";
    referenceList.replaceChildren(...challenge.referenceActions.map((action) => {
      const item = document.createElement("li");
      item.textContent = action;
      return item;
    }));
    simulation = challenge.initialState;
    active = true;
    locked = false;
    previousFrameTime = null;
    accumulator = 0;
    actualActions = [];
    pending = new Map();
    heldKeys = new Set();
    touchPointers = new Map();
    status.dataset.state = "ready";
    status.textContent = challenge.readyMessage;
    observed.textContent = "Your completed input sequence will appear here.";
    retryButton.hidden = true;
    nextButton.hidden = true;
    startButton.textContent = "RESET CHALLENGE";
    renderBoard();
    canvas.focus({ preventScroll: true });
    frameHandle = requestAnimationFrame(frame);
  }

  function openLesson(): void {
    const pauseButton = document.getElementById("pause-button") as HTMLButtonElement | null;
    if (pauseButton && !pauseButton.disabled && pauseButton.getAttribute("aria-pressed") !== "true") {
      launchHistory.textContent = "PAUSE OR FINISH THE ACTIVE GAME FIRST. Finesse practice runs separately so it cannot receive the same inputs as a Sprint.";
      return;
    }
    if (!touchControlsPlaceholder && gameplayTouchControls.parentNode) {
      touchControlsPlaceholder = document.createComment("UTetris gameplay touch controls return here after training");
      gameplayTouchControls.parentNode.insertBefore(touchControlsPlaceholder, gameplayTouchControls);
    }
    touchControlSlot.append(gameplayTouchControls);
    renderHistory();
    if (!dialog.open) dialog.showModal();
    resetChallenge();
  }

  function closeLesson(): void {
    active = false;
    locked = true;
    if (frameHandle) cancelAnimationFrame(frameHandle);
    heldKeys.clear();
    touchPointers.clear();
    pending.clear();
    if (dialog.open) dialog.close();
    if (touchControlsPlaceholder?.parentNode) {
      touchControlsPlaceholder.replaceWith(gameplayTouchControls);
      touchControlsPlaceholder = null;
    }
  }

  function stopMainGameKeyboard(event: KeyboardEvent): boolean {
    if (!dialog.open) return false;
    if (event.code === "Escape") {
      event.stopImmediatePropagation();
      event.preventDefault();
      closeLesson();
      return true;
    }
    // Let native Enter/Space activation reach lesson buttons. main.ts already
    // ignores those keys on focused buttons, so they cannot trigger gameplay.
    if (event.target instanceof HTMLButtonElement && (event.code === "Enter" || event.code === "Space")) {
      return false;
    }
    event.stopImmediatePropagation();
    return true;
  }

  window.addEventListener("keydown", (event) => {
    if (stopMainGameKeyboard(event)) {
      if (event.target instanceof HTMLButtonElement && (event.code === "Enter" || event.code === "Space")) return;
      if (!active || locked) return;
      const input = keyboardDownInput(event.code);
      if (!input || event.repeat || heldKeys.has(event.code)) return;
      event.preventDefault();
      heldKeys.add(event.code);
      queueInput(input);
      const label = actionLabel(input);
      if (label) actualActions.push(label);
    }
  }, true);

  window.addEventListener("keyup", (event) => {
    if (!dialog.open) return;
    event.stopImmediatePropagation();
    heldKeys.delete(event.code);
    if (!active || locked) return;
    const input = keyboardUpInput(event.code);
    if (input) {
      event.preventDefault();
      queueInput(input);
    }
  }, true);

  window.addEventListener("blur", () => {
    if (!dialog.open || !active) return;
    for (const key of heldKeys) {
      const input = keyboardUpInput(key);
      if (input) queueInput(input);
    }
    heldKeys.clear();
  });

  function finesseTouchButton(event: Event): HTMLButtonElement | null {
    if (!dialog.open || !(event.target instanceof Element)) return null;
    const button = event.target.closest<HTMLButtonElement>(".touch-controls button[data-control], .touch-controls button[data-action]");
    return button && gameplayTouchControls.contains(button) ? button : null;
  }

  // The real gameplay touch panel is moved into the modal while this lesson is
  // open. Capture its events before main.ts can enqueue them into the Sprint.
  window.addEventListener("pointerdown", (event) => {
    const button = finesseTouchButton(event);
    const control = button?.dataset.control;
    if (control !== "left" && control !== "right" && control !== "soft_drop") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!active || locked || !simulation) return;
    button!.setPointerCapture(event.pointerId);
    const startTick = simulation.nextTick;
    touchPointers.set(event.pointerId, { control, startTick });
    const input: PendingInput = { type: "key_down", control };
    queueInput(input, startTick);
    const label = actionLabel(input);
    if (label) actualActions.push(label);
  }, true);

  const releaseTouchControl = (event: PointerEvent) => {
    const held = touchPointers.get(event.pointerId);
    if (!held) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    touchPointers.delete(event.pointerId);
    if (!active || locked || !simulation) return;
    const releaseTick = held.control === "soft_drop" &&
      simulation.nextTick < controlTapReleaseTick(held.startTick, held.control)
      ? controlTapReleaseTick(held.startTick, held.control)
      : simulation.nextTick;
    queueInput({ type: "key_up", control: held.control }, releaseTick);
  };
  window.addEventListener("pointerup", releaseTouchControl, true);
  window.addEventListener("pointercancel", releaseTouchControl, true);
  window.addEventListener("lostpointercapture", releaseTouchControl, true);

  window.addEventListener("click", (event) => {
    const button = finesseTouchButton(event);
    if (!button) return;
    const control = button.dataset.control;
    const action = button.dataset.action;
    if (control === "left" || control === "right" || control === "soft_drop") {
      event.stopImmediatePropagation();
      if (event.detail !== 0 || !active || locked || !simulation) return;
      event.preventDefault();
      const tick = simulation.nextTick;
      const input: PendingInput = { type: "key_down", control };
      queueInput(input, tick);
      queueInput({ type: "key_up", control }, controlTapReleaseTick(tick, control));
      const label = actionLabel(input);
      if (label) actualActions.push(label);
      return;
    }
    if (action !== "hard_drop" && action !== "hold" && action !== "rotate_clockwise" && action !== "rotate_counter_clockwise") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!active || locked) return;
    const input: PendingInput = { type: "press", action };
    queueInput(input);
    const label = actionLabel(input);
    if (label) actualActions.push(label);
  }, true);

  openButton.addEventListener("click", openLesson);
  startButton.addEventListener("click", resetChallenge);
  retryButton.addEventListener("click", resetChallenge);
  nextButton.addEventListener("click", () => {
    if (challengeIndex + 1 >= FINESSE_CHALLENGE_VERSIONS.length) return;
    challengeIndex += 1;
    resetChallenge();
  });
  closeButton.addEventListener("click", closeLesson);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeLesson();
  });
  renderHistory();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount, { once: true });
} else {
  mount();
}
