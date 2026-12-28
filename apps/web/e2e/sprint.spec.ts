import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

function buildGoldenReplay() {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: string;
    ruleset_version: string;
    randomiser_version: string;
    seed_words_hex: string[];
    duration_ticks: number;
    canonical_actions_by_tick: string[];
    expected_result: unknown;
  };

  const events: Array<Record<string, unknown>> = [];
  let sequence = 0;
  for (let tick = 0; tick < fixture.canonical_actions_by_tick.length; tick += 1) {
    for (const action of fixture.canonical_actions_by_tick[tick]) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        events.push({ tick, seq: sequence++, type: "key_down", control });
        events.push({ tick, seq: sequence++, type: "key_up", control });
      } else if (action === "C" || action === "A") {
        events.push({
          tick,
          seq: sequence++,
          type: "press",
          action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise",
        });
      } else {
        throw new Error(`Unsupported golden replay action: ${action}`);
      }
    }
    events.push({ tick, seq: sequence++, type: "press", action: "hard_drop" });
  }

  return {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: fixture.ruleset_id,
    ruleset_version: fixture.ruleset_version,
    randomiser_version: fixture.randomiser_version,
    seed: fixture.seed_words_hex,
    simulation_build_id:
      process.env.VERCEL_GIT_COMMIT_SHA ||
      process.env.CIRCLE_SHA1 ||
      process.env.GITHUB_SHA ||
      "local-development",
    duration_ticks: fixture.duration_ticks,
    events,
    expected_result: fixture.expected_result,
  };
}


function buildGoldenLiveInputSchedule() {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { canonical_actions_by_tick: string[] };

  const events: Array<{
    tick: number;
    input:
      | { type: "key_down" | "key_up"; control: "left" | "right" }
      | { type: "press"; action: "hard_drop" | "rotate_clockwise" | "rotate_counter_clockwise" };
  }> = [];

  for (const [tick, actions] of fixture.canonical_actions_by_tick.entries()) {
    for (const action of actions) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        events.push({ tick, input: { type: "key_down", control } });
        events.push({ tick, input: { type: "key_up", control } });
      } else if (action === "C" || action === "A") {
        events.push({
          tick,
          input: {
            type: "press",
            action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise",
          },
        });
      } else {
        throw new Error(`Unsupported golden live-input action: ${action}`);
      }
    }
    events.push({ tick, input: { type: "press", action: "hard_drop" } });
  }
  return events;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("keeps failed Sprint runs out of personal-best and Foundations records", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { seed_words_hex: string[] };

  // Restore a prior completed result before the app reads local records.
  await page.evaluate(() => {
    localStorage.setItem("utetris.sprint40.personal-best.v1", "9000");
    localStorage.setItem("utetris.local-progress.v1", JSON.stringify({
      runsStarted: 4,
      runsCompleted: 3,
      totalLinesCleared: 120,
      totalPiecesPlaced: 200,
      recentRuns: [{
        status: "complete",
        elapsedTicks: 9000,
        linesCleared: 40,
        piecesLocked: 65,
        finishedAt: 1000,
      }],
    }));
    localStorage.setItem("utetris.sprint-foundations.v1", JSON.stringify({
      baseline: { elapsedTicks: 2400, piecesLocked: 70, recordedAt: 1000 },
      completedAttempts: 3,
    }));
  });
  await page.reload();

  await page.evaluate(({ seed, events }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: { type: "press"; action: "hard_drop" } }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(events);
  }, {
    seed: fixture.seed_words_hex,
    events: Array.from({ length: 100 }, (_, tick) => ({
      tick,
      input: { type: "press" as const, action: "hard_drop" as const },
    })),
  });

  await expect(page.locator("#personal-best")).toHaveText("00:37.50");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE SET · 00:10.00");
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("TOP OUT", { timeout: 10_000 });
  await expect(page.locator("#game-overlay")).toBeVisible();
  await expect(page.locator("#overlay-title")).toContainText("Run over");
  await expect(page.locator("#overlay-copy")).toContainText("The stack topped out");
  await expect(page.locator("#start-button")).toHaveText(/RUN IT BACK/);
  await expect(page.locator("#start-button")).toBeInViewport();
  await expect(page.locator("#overlay-export-replay-button")).toBeVisible();
  await expect(page.locator("#overlay-export-replay-button")).toBeInViewport();
  await expect(page.locator("#pieces-locked")).not.toHaveText("0");

  // Failed runs count as starts and recent history, but never replace a PB
  // or advance the verified-clear Foundations baseline.
  await expect(page.locator("#personal-best")).toHaveText("00:37.50");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE SET · 00:10.00");
  await expect(page.locator("#replay-import-result")).toBeVisible();
  await expect(page.locator("#replay-import-status")).toContainText("Live Sprint replay verified");
  await expect(page.locator("#export-replay-button")).toBeVisible();

  const saved = await page.evaluate(() => ({
    personalBest: localStorage.getItem("utetris.sprint40.personal-best.v1"),
    foundations: JSON.parse(localStorage.getItem("utetris.sprint-foundations.v1") ?? "null"),
    progress: JSON.parse(localStorage.getItem("utetris.local-progress.v1") ?? "null"),
  }));
  expect(saved.personalBest).toBe("9000");
  expect(saved.foundations).toEqual({
    baseline: { elapsedTicks: 2400, piecesLocked: 70, recordedAt: 1000 },
    completedAttempts: 3,
  });
  expect(saved.progress.runsStarted).toBe(5);
  expect(saved.progress.runsCompleted).toBe(3);
  expect(saved.progress.totalLinesCleared).toBeGreaterThanOrEqual(120);
  expect(saved.progress.recentRuns[0]).toMatchObject({ status: "failed" });
  expect(saved.progress.recentRuns[1]).toMatchObject({ status: "complete", elapsedTicks: 9000 });
});


test("introduces Sprint Foundations and explains its verified baseline objective", async ({ page }) => {
  await expect(page.locator("#garbage-legend")).toBeHidden();
  await expect(page.locator(".overlay-controls")).toContainText("MOVE");
  await expect(page.locator(".overlay-controls")).toContainText("SOFT DROP");
  await expect(page.locator(".overlay-controls")).toContainText("Z ↶ · X / ↑ ↷ ROTATE");
  await expect(page.locator(".overlay-controls")).toContainText("ESC PAUSE");
  await expect(page.locator("#controls")).toContainText("X / ↑");
  await expect(page.locator(".overlay-controls")).toContainText("SPACE HARD DROP");
  await expect(page.locator(".overlay-controls")).toContainText("C HOLD");
  await expect(page.locator(".overlay-hint")).toHaveText("PRESS ENTER TO BEGIN");
  await expect(page.locator(".overlay-controls")).toHaveCSS("font-size", "10px");
  await expect(page.locator(".overlay-hint")).toHaveCSS("font-size", "8px");
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator(".overlay-controls")).toHaveCSS("font-size", "9px");
  await expect(page.locator(".overlay-hint")).toHaveCSS("font-size", "7px");
  await expect(page.locator("#start-button")).toBeVisible();
  await expect(page.locator("#sprint-foundations")).toBeVisible();
  await expect(page.locator("#sprint-foundations-title")).toHaveText("Sprint Foundations");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE NOT SET");
  await expect(page.locator("#sprint-foundations-feedback")).toContainText("first verified clear");
  await expect(page.locator("#sprint-foundations-steps")).toContainText("VERIFY");
  await expect(page.locator("#sprint-foundations-steps")).toContainText("COMPARE");
});

test("starts Cheese with a seeded garbage field and tracks original garbage rows", async ({ page }) => {
  const cheese = page.locator("#mode-cheese-button");
  await cheese.click();
  await expect(cheese).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#mode-sprint-button")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#topbar-mode-label")).toHaveText("CHEESE DOWNSTACK");
  await expect(page.locator("#board-ruleset")).toHaveText("CHEESE · V1");
  await expect(page.locator("#garbage-legend")).toBeVisible();
  await expect(page.locator("#objective-total")).toHaveText("10");
  await expect(page.locator("#objective-unit")).toHaveText("GARBAGE ROWS REMOVED");
  await expect(page.locator("#lines-left")).toHaveText("10");

  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#lines-cleared")).toHaveText("0");
  await expect(page.locator("#lines-left")).toHaveText("10");
  await expect(page.locator("#board .board-cell.is-locked")).toHaveCount(90);
  await expect(page.locator("#board .board-cell.is-garbage")).toHaveCount(90);
  await expect(page.locator("#next-pieces .next-item")).toHaveCount(5);
  await expect(page.locator("#hold-piece")).toBeVisible();
  await expect(page.locator("#downstack-live-coach")).toBeVisible();
  await expect(page.locator("#downstack-live-title")).toContainText("CURRENT PIECE");
  await expect(page.locator("#downstack-live-count")).toContainText("reachable landings clear garbage");
  await expect(page.locator("#downstack-live-advice")).not.toBeEmpty();
  await expect(page.locator("#downstack-live-setup")).not.toBeEmpty();

  await page.locator("#mode-sprint-button").click();
  await expect(page.locator("#run-status")).toHaveText("FINISH OR RESTART THE CURRENT RUN FIRST");
  await expect(cheese).toHaveAttribute("aria-pressed", "true");

  const initialGarbageField = await page.locator("#board .board-cell").evaluateAll((cells) =>
    cells.map((cell) => cell.classList.contains("is-garbage")).join("|"),
  );
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#restart-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  const restartedGarbageField = await page.locator("#board .board-cell").evaluateAll((cells) =>
    cells.map((cell) => cell.classList.contains("is-garbage")).join("|"),
  );
  expect(restartedGarbageField).toBe(initialGarbageField);
});

test("refreshes live Cheese downstack coaching after a piece locks", async ({ page }) => {
  await page.locator("#mode-cheese-button").click();
  await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        schedule(events: Array<{ tick: number; input: unknown }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([{ tick: 0, input: { type: "press", action: "hard_drop" } }]);
  });

  await page.locator("#start-button").click();
  await expect(page.locator("#pieces-locked")).toHaveText("1");
  await expect(page.locator("#downstack-live-coach")).toBeVisible();
  await expect(page.locator("#downstack-live-title")).toContainText("CURRENT PIECE");
  // The coach starts analysing the new board after the lock. Wait for its
  // completed result rather than accepting the transient loading message.
  await expect(page.locator("#downstack-live-count")).toContainText("reachable landings clear garbage");
  await expect(page.locator("#downstack-live-advice")).not.toBeEmpty();
  await expect(page.locator("#downstack-live-setup")).not.toBeEmpty();
});

test("falls back to main-thread Cheese coaching when a worker response cannot be deserialised", async ({ page }) => {
  // The page fixture has already loaded the app, so install the fake on the
  // current document rather than addInitScript (which only affects future loads).
  await page.evaluate(() => {
    (window as Window & { __utetrisWorkerFailureCount?: number }).__utetrisWorkerFailureCount = 0;
    Object.defineProperty(window, "Worker", {
      configurable: true,
      value: class extends EventTarget {
        postMessage(): void {
          (window as Window & { __utetrisWorkerFailureCount?: number }).__utetrisWorkerFailureCount! += 1;
          queueMicrotask(() => this.dispatchEvent(new MessageEvent("messageerror")));
        }
        terminate(): void {}
      },
    });
  });

  await page.locator("#mode-cheese-button").click();
  await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: { schedule(events: Array<{ tick: number; input: unknown }>): void };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([{ tick: 0, input: { type: "press", action: "hard_drop" } }]);
  });
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#pieces-locked")).toHaveText("1");
  await expect(page.locator("#downstack-live-coach")).toBeVisible();
  await expect(page.locator("#downstack-live-count")).toContainText("reachable landings clear garbage");
  await expect(page.locator("#downstack-live-advice")).not.toBeEmpty();

  const workerRequests = await page.evaluate(() =>
    (window as Window & { __utetrisWorkerFailureCount?: number }).__utetrisWorkerFailureCount ?? 0,
  );
  expect(workerRequests).toBe(1);
});

test("offers the established 18-line Cheese Race practice length", async ({ page }) => {
  await page.locator("#mode-cheese-button").click();
  const lengthSwitch = page.locator("#cheese-length-switch");
  await expect(lengthSwitch).toBeVisible();
  await expect(page.locator("#cheese-10-button")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#cheese-18-button").click();
  await expect(page.locator("#cheese-18-button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#cheese-10-button")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#mode-pill-subtitle")).toHaveText("18 GARBAGE ROWS");
  await expect(page.locator("#objective-total")).toHaveText("18");
  await expect(page.locator("#lines-left")).toHaveText("18");
  await expect(page.locator("#board .board-cell.is-garbage")).toHaveCount(162);

  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#lines-left")).toHaveText("18");
  await expect(page.locator("#board .board-cell.is-garbage")).toHaveCount(162);
});

test("starts, pauses and resumes the Sprint from visible controls and the keyboard", async ({ page }) => {
  const status = page.locator("#run-status");
  const start = page.locator("#start-button");
  const pause = page.locator("#pause-button");

  await expect(pause).toBeDisabled();
  await expect(page.locator("#downstack-live-coach")).toBeHidden();
  await start.focus();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("RUNNING");
  await expect(page.locator("#downstack-live-coach")).toBeHidden();
  // The Start button lives inside the now-hidden overlay. Focus should move
  // to the visible pause control so keyboard users are not left on hidden UI.
  await expect(pause).toBeFocused();
  await expect(pause).toBeEnabled();
  await expect(pause).toHaveText("PAUSE RUN");

  const piecesBeforeSpace = Number(await page.locator("#pieces-locked").innerText());
  // Space remains the active game's hard-drop shortcut while focus is on Pause.
  await page.keyboard.press("Space");
  await expect(page.locator("#pieces-locked")).toHaveText(String(piecesBeforeSpace + 1));

  // Enter activates the focused native Pause button.
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("PAUSED");
  await expect(pause).toHaveText("RESUME RUN");
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await expect(pause).toBeFocused();
  const pausedTimer = await page.locator("#timer").innerText();
  await page.waitForTimeout(250);
  await expect(page.locator("#timer")).toHaveText(pausedTimer);

  // Space activates Resume when paused; it must not also hard-drop the piece.
  const piecesBeforeResume = Number(await page.locator("#pieces-locked").innerText());
  await page.keyboard.press("Space");
  await expect(status).toHaveText("RUNNING");
  await expect(page.locator("#pieces-locked")).toHaveText(String(piecesBeforeResume));
  await expect(pause).toHaveText("PAUSE RUN");
  await expect(pause).toHaveAttribute("aria-pressed", "false");
  await expect(pause).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(status).toHaveText("PAUSED");
  await expect(pause).toHaveText("RESUME RUN");
  await expect(pause).toBeFocused();
  await start.click();
  await expect(status).toHaveText("RUNNING");
  await expect(pause).toHaveText("PAUSE RUN");
  await expect(pause).toBeFocused();
});

test("keyboard gameplay moves, soft-drops and hard-drops the active piece", async ({ page }) => {
  const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"];
  await page.evaluate(({ nextSeed }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: { setNextSeed(seed: string[]): void };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(nextSeed);
  }, { nextSeed: seed });

  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");

  const activeCellPositions = () => page.locator("#board .board-cell.is-active").evaluateAll((cells) =>
    cells.map((cell) => {
      const rect = cell.getBoundingClientRect();
      return [Math.round(rect.x), Math.round(rect.y)] as const;
    }).sort((a, b) => a[1] - b[1] || a[0] - b[0]),
  );

  // Spawn positions begin in the hidden rows, so use a short real soft-drop
  // input to bring all four cells into the visible playfield before sampling.
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(180);
  await page.keyboard.up("ArrowDown");
  await expect.poll(async () => (await activeCellPositions()).length).toBe(4);
  const initialCells = await activeCellPositions();

  // Arrow input must move the live piece, not merely map to a queued action.
  await page.keyboard.press("ArrowRight");
  await expect.poll(activeCellPositions).not.toEqual(initialCells);
  const afterMove = await activeCellPositions();
  const initialBottomY = Math.max(...afterMove.map(([, y]) => y));

  // A second held soft drop must move the now-visible piece farther down.
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(120);
  await page.keyboard.up("ArrowDown");
  await expect.poll(async () => {
    const cells = await activeCellPositions();
    return Math.max(...cells.map(([, y]) => y));
  }).toBeGreaterThan(initialBottomY);

  await page.keyboard.press("Space");
  await expect(page.locator("#pieces-locked")).toHaveText("1");
  await expect(page.locator("#board .board-cell.is-locked")).toHaveCount(4);
});
test("pauses an active Sprint when the browser window loses focus", async ({ page }) => {
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");

  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(page.locator("#run-status")).toHaveText("PAUSED");
  await expect(page.locator("#pause-button")).toHaveText("RESUME RUN");

  const pausedTimer = await page.locator("#timer").innerText();
  await page.waitForTimeout(250);
  await expect(page.locator("#timer")).toHaveText(pausedTimer);

  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
});

test("profile input keystrokes do not trigger game start or pause", async ({ page }) => {
  await page.locator("#profile-menu summary").click();
  const name = page.locator("#profile-name-input");
  await name.fill("FOCUS TEST");
  await name.press("Space");
  await name.press("Enter");
  await name.press("Escape");

  await page.locator("#replay-file-input").focus();
  await page.keyboard.press("Escape");
  await expect(page.locator("#run-status")).toHaveText("READY");
  await expect(page.locator("#profile-menu")).not.toHaveAttribute("open", "");
});

test("profile persists and reset cancellation/acceptance retains identity", async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem("utetris.local-profile.v1", JSON.stringify({ name: "ALPHA", avatarIndex: 1 }));
    localStorage.setItem("utetris.local-progress.v1", JSON.stringify({
      runsStarted: 2,
      runsCompleted: 1,
      totalLinesCleared: 48,
      totalPiecesPlaced: 25,
      recentRuns: [
        { status: "complete", elapsedTicks: 1000, linesCleared: 40, piecesLocked: 20, finishedAt: 1 },
        { status: "failed", elapsedTicks: 250, linesCleared: 8, piecesLocked: 5, finishedAt: 2 },
      ],
    }));
    localStorage.setItem("utetris.sprint40.personal-best.v1", "900");
    localStorage.setItem("utetris.sprint-foundations.v1", JSON.stringify({
      baseline: { elapsedTicks: 2400, piecesLocked: 65, recordedAt: 1000 },
      completedAttempts: 3,
    }));
  });
  await page.reload();
  await page.locator("#profile-menu summary").click();

  const name = page.locator("#profile-name-input");
  await expect(name).toHaveValue("ALPHA");
  await expect(page.locator('[data-avatar-index="1"]')).toHaveAttribute("aria-pressed", "true");

  await name.fill("PILOT USER");
  await page.locator('[data-avatar-index="2"]').click();
  await expect(page.locator("#profile-runs")).toHaveText("2");
  await expect(page.locator("#personal-best")).not.toHaveText("--:--.--");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE SET · 00:10.00");
  await expect(page.locator("#sprint-foundations-feedback")).toContainText("3 verified clear(s)");

  page.once("dialog", (dialog) => dialog.dismiss());
  await page.locator("#reset-training-data").click();
  await expect(page.locator("#profile-runs")).toHaveText("2");
  await expect(page.locator("#personal-best")).not.toHaveText("--:--.--");

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#reset-training-data").click();
  await expect(page.locator("#profile-runs")).toHaveText("0");
  await expect(page.locator("#personal-best")).toHaveText("--:--.--");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE NOT SET");

  await page.locator("#profile-menu summary").click();
  await expect(name).toHaveValue("PILOT USER");
  await expect(page.locator('[data-avatar-index="2"]')).toHaveAttribute("aria-pressed", "true");
});

test("training-data reset is blocked during active and paused runs", async ({ page }) => {
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await page.locator("#profile-menu summary").click();
  await page.locator("#reset-training-data").click();
  await expect(page.locator("#run-status")).toHaveText("FINISH RUN TO RESET");

  await page.locator("#board").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#run-status")).toHaveText("PAUSED");

  await page.locator("#profile-menu summary").click();
  await page.locator("#reset-training-data").click();
  await expect(page.locator("#run-status")).toHaveText("FINISH RUN TO RESET");
});

test("confirms a successful HOLD swap from replayed simulation state", async ({ page }) => {
  const golden = buildGoldenReplay();
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(golden)),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hold" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "hold-swap-partial.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#replay-import-status")).toContainText("Executed hold-swap-partial.json");
  await expect(page.locator("#hold-swap-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED SWAPS");
  await expect(page.locator("#hold-swap-drill-feedback")).toContainText("moved into HOLD");
  await expect(page.locator("#hold-swap-drill-feedback")).toContainText("No expected result was supplied");
});

test("imports the independent golden replay and keeps STEP disabled during playback", async ({ page }) => {
  const replay = buildGoldenReplay();
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  await expect(page.locator("#hold-swap-drill")).toBeVisible();
  await expect(page.locator("#hard-drop-drill")).toBeVisible();
  await expect(page.locator("#hard-drop-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED HARD DROPS");
  await expect(page.locator("#hard-drop-drill-feedback")).toContainText("HARD DROP locked");
  await expect(page.locator("#hold-swap-drill-status")).toHaveText("NOT YET · 0 / 1 CONFIRMED SWAPS");
  await expect(page.locator("#hold-swap-drill-feedback")).toContainText("Press HOLD once");
  await expect(page.locator("#replay-result-summary")).toContainText("VALID · SPRINT COMPLETE");

  const play = page.locator("#replay-play-button");
  const step = page.locator("#replay-step-button");
  const position = page.locator("#replay-tick-position");

  await expect(step).toBeEnabled();
  await play.click();
  await expect(play).toHaveText("PAUSE");
  await expect(step).toBeDisabled();

  await play.click();
  await expect(play).toHaveText("PLAY");
  await expect(step).toBeEnabled();

  const before = Number((await position.innerText()).match(/TICK (\d+)/)?.[1]);
  await step.click();
  await expect(position).toHaveText(new RegExp(`^TICK ${before + 1} / 100$`));

  await page.locator("#replay-reset-button").click();
  await expect(position).toHaveText("TICK 0 / 100");
});

test("replay playfield renders locked cells from the bottom of the simulation board", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "bottom-board-placement.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Executed bottom-board-placement.json");
  await page.locator("#replay-scrub").evaluate((element: HTMLInputElement) => {
    element.value = "1";
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(page.locator("#replay-tick-position")).toHaveText("TICK 1 / 1");

  const lockedRows = await page.locator("#replay-result-board .is-locked").evaluateAll((cells) =>
    cells.map((cell) => Math.floor(Array.from(cell.parentElement!.children).indexOf(cell) / 10)),
  );
  expect(lockedRows.length).toBeGreaterThan(0);
  expect(Math.max(...lockedRows)).toBeGreaterThanOrEqual(17);
  await expect(page.locator("#replay-result-board .replay-board-cell")).toHaveCount(200);
});

test("replay playback visibly interpolates a falling piece between gravity ticks", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 700,
    events: [],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "falling-piece-interpolation.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Executed falling-piece-interpolation.json");

  await page.locator("#replay-scrub").evaluate((element: HTMLInputElement) => {
    element.value = "600";
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(page.locator("#replay-tick-position")).toHaveText("TICK 600 / 700");
  const offsets = await page.locator("#replay-result-board .is-active").evaluateAll((cells) =>
    cells.map((cell) => new DOMMatrixReadOnly(getComputedStyle(cell).transform).m42),
  );
  expect(offsets.length).toBeGreaterThan(0);
  expect(offsets.every((offset) => offset > 0)).toBe(true);
});

test("rejects malformed replay JSON without breaking the inspector", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from("{not valid JSON"),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Replay rejected: Replay file is not valid JSON");
  await expect(page.locator("#run-status")).toHaveText("READY");
});


test("rejects replay files larger than the import limit", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "oversized.json",
    mimeType: "application/json",
    buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 0x20),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Replay rejected: file exceeds the 2 MB import limit");
});


test("exposes accessible touch-control names at a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });

  const touchButtons = page.locator(".touch-controls button");
  await expect(touchButtons).toHaveCount(7);
  for (const name of [
    "Move left",
    "Soft drop",
    "Move right",
    "Rotate counter-clockwise",
    "Rotate clockwise",
    "Hold piece",
    "Hard drop piece",
  ]) {
    const button = page.getByRole("button", { name, exact: true });
    await expect(button).toBeVisible();
    await expect(button).toHaveCSS("min-height", "44px");
    const bounds = await button.boundingBox();
    expect(bounds?.width ?? 0, `${name} touch target width`).toBeGreaterThanOrEqual(44);
  }

  await expect(page.getByRole("button", { name: "Hold piece", exact: true })).toHaveCSS("font-size", "12px");
  await expect(page.getByRole("button", { name: "Hard drop piece", exact: true })).toHaveCSS("font-size", "12px");

  const profileControl = page.locator("summary.profile-chip");
  await expect(profileControl).toBeVisible();
  await expect(profileControl).toHaveAccessibleName("Open local player profile");
  await expect(page.locator("#run-status")).toHaveText("READY");
});

test("keeps the Sprint page within a 320px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });

  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));

  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.locator("#board")).toBeVisible();
});


test("keeps the Sprint layout within common phone, tablet, desktop and landscape viewports", async ({ page }) => {
  const viewports = [
    { name: "phone", width: 375, height: 812 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1280, height: 800 },
    { name: "landscape", width: 844, height: 390 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));

    expect(dimensions.document, `${viewport.name}: document overflow`).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.body, `${viewport.name}: body overflow`).toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.locator("#board"), `${viewport.name}: playfield visibility`).toBeVisible();
  }
});


test("restart confirmation preserves the current piece when cancelled and resets it when accepted", async ({ page }) => {
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");

  // Use the documented keyboard binding; touch controls are hidden at desktop widths.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Space");
  await expect(page.locator("#pieces-locked")).toHaveText("1");

  page.once("dialog", (dialog) => dialog.dismiss());
  await page.locator("#restart-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#pieces-locked")).toHaveText("1");

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#restart-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#pieces-locked")).toHaveText("0");
});


test("pauses an active Sprint when the document becomes hidden", async ({ page }) => {
  const status = page.locator("#run-status");
  await page.locator("#start-button").click();
  await expect(status).toHaveText("RUNNING");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(status).toHaveText("PAUSED");

  const pausedTimer = await page.locator("#timer").innerText();
  await page.waitForTimeout(250);
  await expect(page.locator("#timer")).toHaveText(pausedTimer);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(status).toHaveText("PAUSED");
  await page.locator("#start-button").click();
  await expect(status).toHaveText("RUNNING");
});


test("touch action controls perform HOLD and HARD DROP during a Sprint", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#board .board-cell.is-active")).toHaveCount(4);

  const hold = page.locator('[data-action="hold"]');
  const hardDrop = page.locator('[data-action="hard_drop"]');
  await expect(hold).toBeVisible();
  await expect(hardDrop).toBeVisible();

  await hold.click();
  await expect(page.locator("#hold-piece .piece-preview-grid")).toHaveCount(1);

  await hardDrop.click();
  await expect(page.locator("#pieces-locked")).toHaveText("1");
});

test("releases a held horizontal touch control when its pointer is cancelled", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect.poll(() => page.locator("#board .board-cell.is-active").count()).toBe(4);

  const right = page.locator('[data-control="right"]');
  await expect(right).toBeVisible();
  const before = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );

  await right.evaluate((button) => {
    Object.defineProperty(button, "setPointerCapture", { configurable: true, value: () => {} });
    button.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true, cancelable: true, pointerId: 23, pointerType: "touch",
    }));
  });
  await page.waitForTimeout(80);

  const afterPress = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );
  expect(afterPress).not.toEqual(before);

  await right.evaluate((button) => {
    button.dispatchEvent(new PointerEvent("pointercancel", {
      bubbles: true, cancelable: true, pointerId: 23, pointerType: "touch",
    }));
  });
  // Allow the release key-up to reach the next simulation tick. A tick already
  // in flight at the event boundary may still move the piece once.
  await page.waitForTimeout(100);
  const afterCancel = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );
  await page.waitForTimeout(350);
  const settled = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );
  expect(settled).toEqual(afterCancel);
});

test("releases a held horizontal touch control when pointer capture is lost", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect.poll(() => page.locator("#board .board-cell.is-active").count()).toBe(4);

  const left = page.locator('[data-control="left"]');
  await expect(left).toBeVisible();
  const before = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );

  await left.evaluate((button) => {
    Object.defineProperty(button, "setPointerCapture", { configurable: true, value: () => {} });
    button.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true, cancelable: true, pointerId: 29, pointerType: "touch",
    }));
  });
  await page.waitForTimeout(80);

  const afterPress = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );
  expect(afterPress).not.toEqual(before);

  await left.evaluate((button) => {
    button.dispatchEvent(new PointerEvent("lostpointercapture", {
      bubbles: true, cancelable: false, pointerId: 29, pointerType: "touch",
    }));
  });
  // Allow the release key-up to reach the next simulation tick. A tick already
  // in flight at the event boundary may still move the piece once.
  await page.waitForTimeout(100);
  const afterRelease = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );
  await page.waitForTimeout(350);
  const settled = await page.locator("#board").evaluate((board) =>
    Array.from(board.children)
      .flatMap((cell, index) => cell.classList.contains("is-active") ? [index % 10] : [])
      .sort(),
  );
  expect(settled).toEqual(afterRelease);
});


test("completes a live seeded 40-line Sprint through replay capture and baseline persistence", async ({ page }) => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { seed_words_hex: string[]; expected_result: { elapsed_ticks: number; lines_cleared: number; pieces_locked: number } };

  await page.evaluate(({ seed, events }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        schedule(events: Array<{ tick: number; input: unknown }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(events);
  }, { seed: fixture.seed_words_hex, events: buildGoldenLiveInputSchedule() });

  // Start through the real UI. Preloaded fixture inputs enter the normal pending
  // queue before the first animation frame can advance the simulation.
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");

  await expect(page.locator("#run-status")).toHaveText("COMPLETE", { timeout: 10_000 });
  await expect(page.locator("#start-button")).toBeFocused();
  await expect(page.locator("#lines-cleared")).toHaveText(String(fixture.expected_result.lines_cleared));
  await expect(page.locator("#pieces-locked")).toHaveText(String(fixture.expected_result.pieces_locked));
  await expect(page.locator("#overlay-title")).toContainText("New personal");
  await expect(page.locator("#overlay-title")).toContainText("best!");
  await expect(page.locator("#overlay-copy")).toContainText(`40 lines in 00:00.41 with ${fixture.expected_result.pieces_locked} pieces`);
  await expect(page.locator("#overlay-copy")).toContainText("new Sprint personal best");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE SET · 00:00.41");
  await expect(page.locator("#sprint-foundations-feedback")).toContainText("Baseline recorded");
  await expect(page.locator("#replay-import-result")).toBeVisible();
  await expect(page.locator("#replay-import-status")).toContainText("Live Sprint replay verified");
  await expect(page.locator("#replay-playback-controls")).toBeVisible();
  await expect(page.locator("#replay-play-button")).toBeEnabled();
  await expect(page.locator("#replay-result-board .replay-board-cell")).toHaveCount(200);
  await expect(page.locator("#replay-tick-position")).toContainText("TICK 0 /");
  const playbackPrecedesAnalytics = await page.evaluate(() =>
    Boolean(document.querySelector("#replay-result-board-wrap")?.compareDocumentPosition(
      document.querySelector("#replay-analytics")!,
    )! & Node.DOCUMENT_POSITION_FOLLOWING),
  );
  expect(playbackPrecedesAnalytics).toBe(true);
  await expect(page.locator("#replay-playback-controls")).toBeVisible();
  await expect(page.locator("#replay-play-button")).toBeEnabled();
  await expect(page.locator("#replay-result-board .replay-board-cell")).toHaveCount(200);
  await expect(page.locator("#replay-tick-position")).toContainText("TICK 0 /");
  await expect(page.locator("#replay-result-summary")).toContainText("VERIFIED LIVE SPRINT");
  await expect(page.locator("#replay-analytics")).toContainText("LINES CLEARED");
  await expect(page.locator("#replay-move-review")).toBeVisible();
  const moveReviewEntries = page.locator("#replay-move-review-list .replay-move-review-entry");
  await expect(moveReviewEntries.first()).toBeVisible();
  const firstReviewTick = await moveReviewEntries.first().getAttribute("data-review-tick");
  await moveReviewEntries.first().click();
  await expect(moveReviewEntries.first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#replay-tick-position")).toContainText("TICK " + (Number(firstReviewTick) + 1));
  await expect(page.locator("#replay-move-review-headline")).not.toHaveText("Choose a move to inspect its board state.");
  const feedbackAssessment = page.locator("#replay-coach-feedback-assessment");
  const feedbackNote = page.locator("#replay-coach-feedback-note");
  await expect(page.locator("#replay-coach-feedback-save")).toBeEnabled();
  await feedbackAssessment.selectOption("accurate");
  await feedbackNote.fill("The replay confirms this placement cleared the stated line.");
  await page.locator("#replay-coach-feedback-save").click();
  await expect(page.locator("#replay-coach-feedback-count")).toHaveText("1 REVIEW");
  await expect(page.locator("#replay-coach-feedback-status")).toContainText("Review added locally");

  const feedbackDownloadPromise = page.waitForEvent("download");
  await page.locator("#replay-coach-feedback-export").click();
  const feedbackDownload = await feedbackDownloadPromise;
  const feedbackPath = await feedbackDownload.path();
  if (!feedbackPath) throw new Error("Coaching feedback export did not produce a local file");
  const feedbackExport = JSON.parse(readFileSync(feedbackPath, "utf8")) as {
    format: string;
    version: number;
    privacy: { includesReplayData: boolean; includesGeneratedPlayerIdentifiers: boolean; includesBoardOrQueueState: boolean; notesAreUserSupplied: boolean };
    reviews: Array<Record<string, unknown>>;
  };
  expect(feedbackExport.format).toBe("utetris.coach-feedback");
  expect(feedbackExport.version).toBe(1);
  expect(feedbackExport.privacy).toEqual({
    includesReplayData: false,
    includesGeneratedPlayerIdentifiers: false,
    includesBoardOrQueueState: false,
    notesAreUserSupplied: true,
  });
  expect(feedbackExport.reviews).toHaveLength(1);
  expect(feedbackExport.reviews[0]).toMatchObject({
    tick: Number(firstReviewTick),
    assessment: "accurate",
    note: "The replay confirms this placement cleared the stated line.",
  });
  for (const privateField of ["replay", "board", "queue", "seed", "username", "profileId"]) {
    expect(feedbackExport.reviews[0]).not.toHaveProperty(privateField);
  }
  await page.locator("#replay-key-moment-next").click();
  await expect(feedbackAssessment).toHaveValue("");
  await expect(feedbackNote).toHaveValue("");
  await expect(page.locator("#replay-coach-feedback-count")).toHaveText("1 REVIEW");
  await moveReviewEntries.first().click();
  await expect(feedbackAssessment).toHaveValue("accurate");
  await expect(feedbackNote).toHaveValue("The replay confirms this placement cleared the stated line.");
  await expect(page.locator("#replay-key-moment-nav")).toBeVisible();
  const keyMomentNext = page.locator("#replay-key-moment-next");
  await expect(keyMomentNext).toBeEnabled();
  await keyMomentNext.click();
  const selectedKeyMoment = page.locator('#replay-move-review-list .replay-move-review-entry[data-key-moment="true"][aria-pressed="true"]');
  await expect(selectedKeyMoment).toHaveCount(1);
  await expect(page.locator("#replay-key-moment-status")).toContainText("KEY MOMENT");
  const firstNavigatedMomentTick = Number(await selectedKeyMoment.getAttribute("data-review-tick"));
  await expect(page.locator("#replay-tick-position")).toContainText("TICK " + (firstNavigatedMomentTick + 1));
  await keyMomentNext.click();
  const secondNavigatedMoment = page.locator('#replay-move-review-list .replay-move-review-entry[data-key-moment="true"][aria-pressed="true"]');
  await expect(secondNavigatedMoment).toHaveCount(1);
  const secondNavigatedMomentTick = Number(await secondNavigatedMoment.getAttribute("data-review-tick"));
  expect(secondNavigatedMomentTick).toBeGreaterThan(firstNavigatedMomentTick);
  await expect(page.locator("#replay-key-moment-status")).toContainText("KEY MOMENT");
  await page.locator("#replay-key-moment-previous").click();
  await expect(page.locator('#replay-move-review-list .replay-move-review-entry[data-key-moment="true"][aria-pressed="true"]')).toHaveAttribute("data-review-tick", String(firstNavigatedMomentTick));
  // Alternative comparisons are intentionally sampled at only 12 positions;
  // the dedicated comparison E2E below verifies the detailed board rendering.
  await expect(page.locator("#replay-move-review-alternatives")).toBeVisible();
  await expect(page.locator("#replay-move-review-alternatives-title")).not.toBeEmpty();
  await expect(page.locator("#line-clear-drill")).toBeVisible();
  await expect(page.locator("#line-clear-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED LINE CLEARS");
  await expect(page.locator("#line-clear-drill-feedback")).toContainText("line(s)");
  await expect(page.locator("#multi-line-clear-drill")).toBeVisible();
  await expect(page.locator("#multi-line-clear-drill-status")).toContainText("CONFIRMED MULTI-LINE CLEARS");
  await expect(page.locator("#multi-line-clear-drill-feedback")).toHaveText(/Set up a placement|At step/);
  // All remaining drill categories are also derived from this same verified
  // live replay; no export/import round-trip is needed to inspect them.
  for (const drill of [
    "#hold-swap-drill",
    "#rotation-drill",
    "#hard-drop-drill",
    "#das-arr-drill",
    "#clean-stack-drill",
    "#soft-drop-drill",
  ]) {
    await expect(page.locator(drill)).toBeVisible();
  }

  await expect(page.locator("#view-analysis-button")).toBeVisible();
  // Live replay controls are available immediately; View Analysis navigates to the inspector.
  await expect(page.locator("#replay-playback-controls")).toBeVisible();
  await page.locator("#view-analysis-button").click();
  await expect(page.locator("#replay-inspector")).toBeInViewport();

  // Repeat the same verified run: an equal time must not be labelled a new PB.
  await page.evaluate(({ seed, events }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: unknown }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(events);
  }, { seed: fixture.seed_words_hex, events: buildGoldenLiveInputSchedule() });
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#run-status")).toHaveText("COMPLETE", { timeout: 10_000 });
  await expect(page.locator("#overlay-title")).toContainText("Forty lines.");
  await expect(page.locator("#overlay-title")).not.toContainText("New personal");
  await expect(page.locator("#overlay-copy")).toContainText("personal best remains 00:00.41");

  const saved = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem("utetris.sprint-foundations.v1") ?? "null"),
    localProgress: JSON.parse(localStorage.getItem("utetris.local-progress.v1") ?? "null"),
  }));
  expect(saved.progress).toEqual({
    baseline: {
      elapsedTicks: fixture.expected_result.elapsed_ticks,
      piecesLocked: fixture.expected_result.pieces_locked,
      recordedAt: expect.any(Number),
    },
    completedAttempts: 2,
  });
  expect(saved.localProgress.runsStarted).toBe(2);
  expect(saved.localProgress.runsCompleted).toBe(2);
  expect(saved.localProgress.recentRuns[0]).toMatchObject({
    status: "complete",
    elapsedTicks: fixture.expected_result.elapsed_ticks,
    linesCleared: fixture.expected_result.lines_cleared,
    piecesLocked: fixture.expected_result.pieces_locked,
  });

  // Retry the first replay lock from its exact pre-lock board, active piece and queue.
  await page.locator("#replay-move-review-list .replay-move-review-entry").first().click();
  await expect(page.locator("#replay-move-review-retry")).toBeEnabled();
  await page.locator("#replay-move-review-retry").click();
  await expect(page.locator("#topbar-mode-label")).toHaveText("REPLAY PLACEMENT RETRY");
  await expect(page.locator("#complete-line-status")).toHaveText("IN PROGRESS · 0 / 1 PLACEMENTS LOCKED");
  await page.keyboard.press("Space");
  await expect(page.locator("#complete-line-status")).toHaveText(/MATCHED ORIGINAL LANDING|ALTERNATIVE LANDING · REVIEW THE RESULT/);
  await expect(page.locator("#complete-line-feedback")).toContainText("Original:");
  await expect(page.locator("#complete-line-feedback")).toContainText("Your retry:");
  await expect(page.locator("#restart-button")).toHaveText("↻ RETRY PLACEMENT");
  await expect(page.locator("#restart-button")).toBeEnabled();
  const afterRetry = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem("utetris.sprint-foundations.v1") ?? "null"),
    localProgress: JSON.parse(localStorage.getItem("utetris.local-progress.v1") ?? "null"),
    personalBest: localStorage.getItem("utetris.sprint40.personal-best.v1"),
  }));
  expect(afterRetry.progress.completedAttempts).toBe(2);
  expect(afterRetry.localProgress.runsStarted).toBe(2);
  expect(afterRetry.localProgress.runsCompleted).toBe(2);
  expect(afterRetry.personalBest).toBe(String(fixture.expected_result.elapsed_ticks));
  await page.locator("#complete-line-return").click();
  await expect(page.locator("#topbar-mode-label")).toHaveText("SPRINT 40L");
  await expect(page.locator("#replay-move-review")).toBeVisible();
  await expect(page.locator("#replay-move-review-retry")).toBeEnabled();
  await expect(page.locator("#replay-tick-position")).toContainText("TICK " + (Number(firstReviewTick) + 1));
});


test("does not pass a rotated piece until it is subsequently locked", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "rotate_clockwise" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "rotation-success.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#replay-import-status")).toContainText("Executed rotation-success.json");
  await expect(page.locator("#rotation-drill-status")).toHaveText("NOT YET · 0 / 1 ROTATED PIECES LOCKED");
  await expect(page.locator("#rotation-drill-feedback")).toContainText("orientation change alone is not enough");
});

test("does not pass the rotation drill for a replay without a rotation", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "no-rotation.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#rotation-drill-status")).toHaveText("NOT YET · 0 / 1 ROTATED PIECES LOCKED");
  await expect(page.locator("#rotation-drill-feedback")).toContainText("Rotate a non-O piece");
});


test("passes rotation placement only after the rotated piece is locked", async ({ page }) => {
  const golden = buildGoldenReplay();
  await page.locator("#replay-file-input").setInputFiles({ name: "golden-replay.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(golden)) });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const buildId = (await page.locator("#replay-import-status").innerText()).match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();
  const replay = { replay_schema_version: "utetris.replay@0.1", ruleset_id: "utetris.sprint40", ruleset_version: "0.1.0", randomiser_version: "xoshiro128ss-fy-v1", seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"], simulation_build_id: buildId, duration_ticks: 2, events: [{ tick: 0, seq: 0, type: "press", action: "rotate_clockwise" }, { tick: 1, seq: 1, type: "press", action: "hard_drop" }], expected_result: null };
  await page.locator("#replay-file-input").setInputFiles({ name: "rotated-piece-placement.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(replay)) });
  await expect(page.locator("#replay-import-status")).toContainText("Executed rotated-piece-placement.json");
  await expect(page.locator("#rotation-drill-status")).toHaveText("PASSED · 1 / 1 ROTATED PIECES LOCKED");
  await expect(page.locator("#rotation-drill-feedback")).toContainText("then locked at step 2");
  await expect(page.locator("#rotation-drill-feedback")).toContainText("same piece was placed");
});

test("does not pass rotation placement when the rotated piece is not locked", async ({ page }) => {
  const golden = buildGoldenReplay();
  await page.locator("#replay-file-input").setInputFiles({ name: "golden-replay.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(golden)) });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const buildId = (await page.locator("#replay-import-status").innerText()).match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();
  const replay = { replay_schema_version: "utetris.replay@0.1", ruleset_id: "utetris.sprint40", ruleset_version: "0.1.0", randomiser_version: "xoshiro128ss-fy-v1", seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"], simulation_build_id: buildId, duration_ticks: 1, events: [{ tick: 0, seq: 0, type: "press", action: "rotate_clockwise" }], expected_result: null };
  await page.locator("#replay-file-input").setInputFiles({ name: "rotation-only.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(replay)) });
  await expect(page.locator("#replay-import-status")).toContainText("Executed rotation-only.json");
  await expect(page.locator("#rotation-drill-status")).toHaveText("NOT YET · 0 / 1 ROTATED PIECES LOCKED");
  await expect(page.locator("#rotation-drill-feedback")).toContainText("orientation change alone is not enough");
});

test("passes the line-clear drill when replay state confirms a piece lock removed a row", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  await expect(page.locator("#line-clear-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED LINE CLEARS");
  await expect(page.locator("#line-clear-drill-feedback")).toContainText("cleared ");
  await expect(page.locator("#line-clear-drill-feedback")).toContainText("deterministic replay state");
});

test("does not pass the line-clear drill for a lock that clears no lines", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const buildId = (await page.locator("#replay-import-status").innerText()).match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();
  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "no-line-clear.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Executed no-line-clear.json");
  await expect(page.locator("#line-clear-drill-status")).toHaveText("NOT YET · 0 / 1 CONFIRMED LINE CLEARS");
  await expect(page.locator("#line-clear-drill-feedback")).toContainText("hard-drop or lock input alone does not count");
});


test("passes the multi-line-clear drill only when one lock removes at least two rows", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  await expect(page.locator("#multi-line-clear-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED MULTI-LINE CLEARS");
  await expect(page.locator("#multi-line-clear-drill-feedback")).toContainText("cleared ");
  await expect(page.locator("#multi-line-clear-drill-feedback")).toContainText("multi-line clear is confirmed");
});

test("does not pass the multi-line-clear drill when a lock clears no rows", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const buildId = (await page.locator("#replay-import-status").innerText()).match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();
  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "no-multi-line-clear.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Executed no-multi-line-clear.json");
  await expect(page.locator("#multi-line-clear-drill-status")).toHaveText("NOT YET · 0 / 1 CONFIRMED MULTI-LINE CLEARS");
  await expect(page.locator("#multi-line-clear-drill-feedback")).toContainText("at least two complete rows");
});


test("hard-drop drill requires a hard-drop input that locks a piece on that tick", async ({ page }) => {
  const golden = buildGoldenReplay();
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(golden)),
  });
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "no-hard-drop.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#hard-drop-drill-status")).toHaveText("NOT YET · 0 / 1 CONFIRMED HARD DROPS");
  await expect(page.locator("#hard-drop-drill-feedback")).toContainText("same tick");
});


test("soft-drop drill passes only after replayed held input moves the piece down", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 13,
    events: [{ tick: 0, seq: 0, type: "key_down", control: "soft_drop" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "soft-drop-step.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#soft-drop-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED SOFT-DROP STEPS");
  await expect(page.locator("#soft-drop-drill-feedback")).toContainText("descended from row");
  await expect(page.locator("#soft-drop-drill-feedback")).toContainText("real one-row movement");
});

test("soft-drop drill does not pass for a held key before its first movement deadline", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 12,
    events: [{ tick: 0, seq: 0, type: "key_down", control: "soft_drop" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "soft-drop-without-step.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#soft-drop-drill-status")).toHaveText("NOT YET · 0 / 1 CONFIRMED SOFT-DROP STEPS");
  await expect(page.locator("#soft-drop-drill-feedback")).toContainText("without a confirmed descent");
});


test("DAS/ARR drill passes only when a scheduled horizontal repeat moves the piece", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 42,
    events: [
      { tick: 0, seq: 0, type: "key_down", control: "right" },
      { tick: 41, seq: 1, type: "key_up", control: "right" },
    ],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "das-arr-repeat.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#das-arr-drill-status")).toHaveText("PASSED · 1 / 1 CONFIRMED HORIZONTAL REPEATS");
  await expect(page.locator("#das-arr-drill-feedback")).toContainText("scheduled DAS/ARR repeat");
  await expect(page.locator("#das-arr-drill-feedback")).toContainText("column");
});

test("DAS/ARR drill does not pass when the direction is released before its repeat deadline", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 42,
    events: [
      { tick: 0, seq: 0, type: "key_down", control: "right" },
      { tick: 39, seq: 1, type: "key_up", control: "right" },
    ],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "das-arr-before-deadline.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#das-arr-drill-status")).toHaveText("NOT YET · 0 / 1 CONFIRMED HORIZONTAL REPEATS");
  await expect(page.locator("#das-arr-drill-feedback")).toContainText("initial key-down move is not a repeat");
});


test("clean-stacking drill passes only when a confirmed lock does not add holes", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "clean-stack-placement.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#replay-import-status")).toContainText("Executed clean-stack-placement.json");
  await expect(page.locator("#clean-stack-drill-status")).toHaveText("HOLE AVOIDANCE · 1 / 1 ELIGIBLE PLACEMENTS");
  await expect(page.locator("#clean-stack-drill-feedback")).toContainText("hole count changed from 0 to 0");
  await expect(page.locator("#clean-stack-drill-feedback")).toContainText("Across all 1 eligible placements, accumulated per-placement changes");
  await expect(page.locator("#clean-stack-drill-feedback")).toContainText("aggregate height +");
  await expect(page.locator("#clean-stack-drill-feedback")).toContainText("not a complete stacking assessment or skill rating");
  await page.locator("#replay-advanced-placement > summary").click();
  await expect(page.locator("#placement-continuation-status")).toHaveText("GEOMETRIC CONTINUATION · 1 / 1 SAMPLED LOCKS");
  await expect(page.locator("#placement-continuation-feedback")).toContainText("next ");
  await expect(page.locator("#placement-continuation-feedback")).toContainText("not ranked moves");
  await expect(page.locator("#placement-continuation-feedback")).toContainText("does not prove timed reachability or survivability");
  const reviewButton = page.locator(".replay-review-jump");
  await expect(reviewButton).toBeVisible();
  await expect(reviewButton).toHaveAttribute("data-review-tick", /^\d+$/);
  const reviewTick = Number(await reviewButton.getAttribute("data-review-tick"));
  expect(Number.isSafeInteger(reviewTick)).toBe(true);
  expect(reviewTick).toBeGreaterThanOrEqual(0);
  await expect(reviewButton).toContainText(`STEP ${reviewTick + 1}`);
  await reviewButton.click();
  await expect(page.locator("#replay-tick-position")).toHaveText(`TICK ${reviewTick} / 1`);
});

test("clean-stacking drill does not pass without a confirmed piece placement", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  const importStatus = await page.locator("#replay-import-status").innerText();
  const buildId = importStatus.match(/simulation build ([^;]+);/)?.[1];
  expect(buildId).toBeTruthy();

  const replay = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [],
    expected_result: null,
  };
  await page.locator("#replay-file-input").setInputFiles({
    name: "no-placement.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });

  await expect(page.locator("#replay-import-status")).toContainText("Executed no-placement.json");
  await expect(page.locator("#clean-stack-drill-status")).toHaveText("NOT ASSESSED · 0 ELIGIBLE PLACEMENTS");
  await expect(page.locator("#clean-stack-drill-feedback")).toContainText("No confirmed non-line-clearing placement was available to assess");
});


test("HOLD practice verifies a real swap without recording a Sprint result", async ({ page }) => {
  await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        schedule(events: Array<{ tick: number; input: unknown }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([{ tick: 0, input: { type: "press", action: "hold" } }]);
  });

  await page.locator("#start-hold-practice").click();
  await expect(page.locator("#run-status")).toHaveText("PRACTICE COMPLETE");
  await expect(page.locator("#hold-practice-status")).toHaveText("PASSED · 1 / 1 REPLAY-VERIFIED SWAPS");
  await expect(page.locator("#hold-practice-feedback")).toContainText("entered HOLD");
  await expect(page.locator("#hold-practice-feedback")).toContainText("not a completed Sprint result");

  const saved = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem("utetris.local-progress.v1") ?? "null"),
    best: localStorage.getItem("utetris.sprint40.personal-best.v1"),
    foundations: localStorage.getItem("utetris.sprint-foundations.v1"),
    practice: JSON.parse(localStorage.getItem("utetris.practice-progress.v1") ?? "null"),
  }));
  expect(saved.progress?.runsStarted ?? 0).toBe(0);
  expect(saved.best).toBeNull();
  expect(saved.foundations).toBeNull();
  expect(saved.practice?.attempts).toHaveLength(1);
  expect(saved.practice.attempts[0]).toMatchObject({
    exercise: "hold-swap",
    outcome: "passed",
    scenarioId: "hold-swap-foundation",
    scenarioVersion: 1,
  });
  await expect(page.locator("#practice-history-rows")).toContainText("1/1 PASSED · 100%");
  await expect(page.locator("#practice-history-rows")).toContainText(/BEST \d{2}:\d{2}\.\d{2} · AVG PASS \d{2}:\d{2}\.\d{2}/);

  await page.reload();
  await expect(page.locator("#practice-history-rows")).toContainText("1/1 PASSED · 100%");
  await page.locator("#profile-menu summary").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#reset-training-data").click();
  await expect(page.locator("#practice-history-rows")).toContainText("NOT PRACTISED");
});

test("rotation practice verifies a rotated piece is subsequently locked without recording a Sprint result", async ({ page }) => {
  await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: unknown }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([
      { tick: 0, input: { type: "press", action: "rotate_clockwise" } },
      { tick: 1, input: { type: "press", action: "hard_drop" } },
    ]);
  });

  await page.locator("#start-rotation-practice").click();
  await expect(page.locator("#run-status")).toHaveText("PRACTICE COMPLETE");
  await expect(page.locator("#rotation-practice-status")).toHaveText("PASSED · 1 / 1 REPLAY-VERIFIED ROTATED PLACEMENTS");
  await expect(page.locator("#rotation-practice-feedback")).toContainText("rotated clockwise");
  await expect(page.locator("#rotation-practice-feedback")).toContainText("subsequently locked");
  await expect(page.locator("#rotation-practice-feedback")).toContainText("not a completed Sprint result");

  const saved = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem("utetris.local-progress.v1") ?? "null"),
    best: localStorage.getItem("utetris.sprint40.personal-best.v1"),
    foundations: localStorage.getItem("utetris.sprint-foundations.v1"),
    practice: JSON.parse(localStorage.getItem("utetris.practice-progress.v1") ?? "null"),
  }));
  expect(saved.progress?.runsStarted ?? 0).toBe(0);
  expect(saved.best).toBeNull();
  expect(saved.foundations).toBeNull();
  expect(saved.practice?.attempts).toHaveLength(1);
  expect(saved.practice.attempts[0]).toMatchObject({
    exercise: "rotation-placement",
    outcome: "passed",
    scenarioId: "rotation-placement-foundation",
    scenarioVersion: 1,
  });
  await expect(page.locator("#practice-history-rows")).toContainText("1/1 PASSED · 100%");

  await page.reload();
  await expect(page.locator("#practice-history-rows")).toContainText("1/1 PASSED · 100%");
  await page.locator("#profile-menu summary").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#reset-training-data").click();
  await expect(page.locator("#practice-history-rows")).toContainText("NOT PRACTISED");
});



test("practice coaching recommends a repeat only from repeated comparable failures", async ({ page }) => {
  await page.evaluate(() => {
    const attempts = [
      { exercise: "hold-swap", outcome: "failed", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 30, finishedAt: 300 },
      { exercise: "hold-swap", outcome: "abandoned", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 5, finishedAt: 250 },
      { exercise: "hold-swap", outcome: "unverified", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 5, finishedAt: 225 },
      { exercise: "hold-swap", outcome: "passed", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 12, finishedAt: 200 },
      { exercise: "hold-swap", outcome: "failed", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 40, finishedAt: 100 },
      { exercise: "rotation-placement", outcome: "failed", scenarioId: "rotation-placement-foundation", scenarioVersion: 1, elapsedTicks: 50, finishedAt: 90 },
    ];
    localStorage.setItem("utetris.practice-progress.v1", JSON.stringify({ attempts }));
  });
  await page.reload();
  const prompt = page.locator("#practice-coaching-recommendation");
  await expect(prompt).toContainText("REPEAT HOLD SWAP");
  await expect(prompt).toContainText("2 OF YOUR LAST 3 COMPLETED ATTEMPTS");
  await expect(prompt).not.toContainText("REPEAT ROTATE AND PLACE");
  await expect(prompt).toContainText("not a wider skill assessment");
  await expect(page.locator("#practice-history-rows")).toContainText("1 UNVERIFIED");
});

test("leaving active practice records an abandoned attempt", async ({ page }) => {
  await page.locator("#start-rotation-practice").click();
  await expect(page.locator("#run-status")).toHaveText("ROTATION PRACTICE");

  page.once("dialog", async (dialog) => {
    expect(dialog.message()).toContain("recorded as abandoned");
    await dialog.accept();
  });
  await page.locator("#return-to-sprint-rotation").click();

  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  const attempts = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("utetris.practice-progress.v1") ?? "null")?.attempts ?? [],
  );
  expect(attempts).toHaveLength(1);
  expect(attempts[0]).toMatchObject({
    exercise: "rotation-placement",
    outcome: "abandoned",
  });
});


test("keeps mobile Cheese play focused with reachable touch controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#mode-cheese-button").click();
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");

  await expect(page.locator(".touch-controls")).toBeVisible();
  await expect(page.locator(".hold-panel")).toBeVisible();
  await expect(page.locator(".next-panel")).toBeVisible();
  await expect(page.locator(".quick-stats")).toBeHidden();
  await expect(page.locator(".tip-card")).toBeHidden();
  await expect(page.locator("#downstack-live-coach")).toBeHidden();
  await expect(page.locator("#sprint-foundations")).toBeHidden();
  await expect(page.locator("#replay-inspector")).toBeHidden();

  const layout = await page.evaluate(() => {
    const board = document.querySelector(".board-frame")!.getBoundingClientRect();
    const controls = document.querySelector(".touch-controls")!;
    const controlsBounds = controls.getBoundingClientRect();
    return {
      boardAboveControls: board.bottom <= controlsBounds.top,
      controlsWithinViewport: controlsBounds.bottom <= window.innerHeight,
      controlsPosition: getComputedStyle(controls).position,
      touchTargets: Array.from(controls.querySelectorAll("button")).map((button) => {
        const bounds = button.getBoundingClientRect();
        return { width: bounds.width, height: bounds.height };
      }),
    };
  });

  expect(layout.boardAboveControls).toBe(true);
  expect(layout.controlsWithinViewport).toBe(true);
  expect(layout.controlsPosition).toBe("fixed");
  expect(layout.touchTargets).toHaveLength(7);
  for (const target of layout.touchTargets) {
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(50);
  }
});

test("starts the 100-line Cheese Race with a bounded deterministic garbage stack", async ({ page }) => {
  await page.locator("#mode-cheese-button").click();
  const race100 = page.locator("#cheese-100-button");
  await expect(race100).toBeVisible();
  await race100.click();
  await expect(race100).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#topbar-mode-label")).toHaveText("CHEESE 100L RACE");
  await expect(page.locator("#board-ruleset")).toHaveText("CHEESE · QUEUE V1");
  await expect(page.locator("#objective-total")).toHaveText("100");
  await expect(page.locator("#lines-left")).toHaveText("100");
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#lines-cleared")).toHaveText("0");
  await expect(page.locator("#lines-left")).toHaveText("100");
  await expect(page.locator("#board .board-cell.is-garbage")).toHaveCount(90);
  await expect(page.locator("#board .board-cell.is-locked")).toHaveCount(90);
});

test("offers a fresh seeded Cheese challenge after a terminal run", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { seed_words_hex: string[] };
  const nextSeed = ["abcdef01", "23456789", "87654321", "fedcba98"];

  await page.locator("#mode-cheese-button").click();
  await page.locator("#cheese-100-button").click();
  await page.evaluate(({ seed, events }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: { type: "press"; action: "hard_drop" } }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(events);
  }, {
    seed: fixture.seed_words_hex,
    events: Array.from({ length: 100 }, (_, tick) => ({
      tick, input: { type: "press" as const, action: "hard_drop" as const },
    })),
  });
  const hardDropEvents = Array.from({ length: 100 }, (_, tick) => ({
    tick, input: { type: "press" as const, action: "hard_drop" as const },
  }));
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("TOP OUT");
  await expect(page.locator("#new-challenge-button")).toBeVisible();
  await expect(page.locator("#start-button")).toBeInViewport();
  await expect(page.locator("#overlay-export-replay-button")).toBeVisible();
  await expect(page.locator("#overlay-export-replay-button")).toBeInViewport();
  const originalSeed = await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: { getCurrentSeed(): string[] };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    return api.getCurrentSeed();
  });
  expect(originalSeed).toEqual(fixture.seed_words_hex);
  expect(originalSeed).not.toEqual(nextSeed);

  await page.evaluate((events) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        schedule(events: Array<{ tick: number; input: { type: "press"; action: "hard_drop" } }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule(events);
  }, hardDropEvents);
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("TOP OUT");
  const retrySeed = await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: { getCurrentSeed(): string[] };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    return api.getCurrentSeed();
  });
  expect(retrySeed).toEqual(originalSeed);
  await expect(page.locator("#new-challenge-button")).toBeVisible();

  await page.evaluate((seed) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: { setNextSeed(seed: string[]): void };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
  }, nextSeed);
  await page.locator("#new-challenge-button").click();

  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#lines-left")).toHaveText("100");
  await expect(page.locator("#board .board-cell.is-garbage")).toHaveCount(90);
  await expect(page.locator("#new-challenge-button")).toBeHidden();
  const activeSeed = await page.evaluate(() => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: { getCurrentSeed(): string[] };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    return api.getCurrentSeed();
  });
  expect(activeSeed).toEqual(nextSeed);
});

test("reviews the owner's real 10L Cheese replay with a plain-language recap", async ({ page }) => {
  test.setTimeout(60_000);
  const ownerReplay = JSON.parse(readFileSync(
    new URL("../../../utetris-cheese-failed-2026-12-27T01-03-00-026Z.json", import.meta.url),
    "utf8",
  )) as Record<string, unknown>;
  // Keep the original events, challenge and expected result. Rebind only the
  // build identifier so the browser accepts this replay under the exact CI
  // build; deterministic terminal-result verification still has to match.
  ownerReplay.simulation_build_id = buildGoldenReplay().simulation_build_id;
  await page.locator("#replay-file-input").setInputFiles({
    name: "owner-10l-cheese.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(ownerReplay)),
  });

  await expect(page.locator("#replay-import-status")).toContainText("Verified Cheese replay owner-10l-cheese.json", { timeout: 45_000 });
  await expect(page.locator("#replay-coach-visual-summary")).toBeVisible();
  await expect(page.locator("#replay-coach-run-recap")).toContainText("7 of 10 original garbage rows");
  await expect(page.locator("#replay-move-review-count")).toContainText("307 / 307 PLACEMENTS REVIEWED");
  const keyMomentList = page.locator("#replay-key-moment-list");
  await expect(keyMomentList).toBeVisible();
  const keyMomentButtons = keyMomentList.locator("[data-key-moment-tick]");
  expect(await keyMomentButtons.count()).toBeGreaterThan(1);
  const firstKeyMoment = keyMomentButtons.first();
  const firstKeyMomentMove = await firstKeyMoment.getAttribute("data-key-moment-move");
  await firstKeyMoment.click();
  await expect(page.locator("#replay-move-review-label")).toContainText("PLACEMENT " + firstKeyMomentMove);
  const downstackPractice = page.locator("#replay-coach-practice");
  await expect(downstackPractice).toBeVisible();
  const selectedPlacementLabel = await page.locator("#replay-move-review-label").innerText();
  const selectedMoveNumber = Number(selectedPlacementLabel.match(/PLACEMENT (\d+)/)?.[1]);
  expect(Number.isSafeInteger(selectedMoveNumber)).toBe(true);
  await expect(downstackPractice).toContainText("MOVE " + selectedMoveNumber);
  const practiceKind = await downstackPractice.getAttribute("data-coach-practice-kind");
  const practiceNote = page.locator("#replay-coach-practice-note");
  if (practiceKind === "sampled-alternative") {
    await expect(practiceNote).toContainText("before move " + selectedMoveNumber);
  } else {
    await expect(practiceNote).toContainText("after move " + selectedMoveNumber);
  }
  await expect(page.locator("#replay-coach-run-metrics")).toContainText("116");
  await expect(page.locator("#replay-coach-run-metrics")).toContainText("307");
  await expect(page.locator("#replay-coach-run-metrics .replay-coach-run-metric")).toHaveCount(11);
  await expect(page.locator("#replay-coach-run-metrics")).toContainText("LEFT MOVES");
  await expect(page.locator("#replay-coach-run-metrics")).toContainText("TOTAL ACTION INPUTS");
  // Exercise the review's route panel at a narrow phone-sized viewport. This is
  // responsive Chromium coverage, not physical iPhone Safari validation.
  await page.setViewportSize({ width: 390, height: 844 });
  const routeDemo = page.locator("#replay-coach-route-demo");
  await routeDemo.scrollIntoViewIfNeeded();
  const routeDemoLayout = await routeDemo.evaluate(element => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
    viewportWidth: window.innerWidth,
    renderedWidth: element.getBoundingClientRect().width,
  }));
  expect(routeDemoLayout.scrollWidth).toBeLessThanOrEqual(routeDemoLayout.clientWidth);
  expect(routeDemoLayout.renderedWidth).toBeLessThanOrEqual(routeDemoLayout.viewportWidth);
  const routeStatus = routeDemo.locator(".replay-coach-route-status");
  const routeAnimation = routeDemo.locator(".replay-coach-route-animation-board");
  if (await routeStatus.count()) {
    await expect(routeDemo).toBeVisible();
    await expect(routeStatus).toContainText("MOVE 1 OF");
    const visibleRouteControls = routeDemo.locator(".replay-coach-route-controls button:visible");
    expect(await visibleRouteControls.count()).toBeGreaterThanOrEqual(2);
    for (const control of await visibleRouteControls.all()) {
      await expect(control).toBeVisible();
      const bounds = await control.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
      expect(bounds!.height).toBeGreaterThanOrEqual(38);
    }
    if (await routeAnimation.isVisible()) {
      await expect(routeAnimation).toHaveAttribute("data-route-replay", "verified");
      await routeDemo.getByRole("button", { name: "PLAY REPLAY" }).click();
      await expect.poll(async () => routeAnimation.getAttribute("data-route-frame")).toMatch(/^[1-9]\d*$/);
      await routeDemo.getByRole("button", { name: "PAUSE" }).click();
    } else {
      await expect(routeDemo.locator("#replay-coach-route-intro")).toContainText("static geometric witness");
      await expect(routeDemo.locator(".replay-coach-route-stage").first()).toBeVisible();
    }
    await routeDemo.getByRole("button", { name: "NEXT MOVE" }).click();
    await expect(routeStatus).toContainText("MOVE 2 OF");
    await routeDemo.getByRole("button", { name: "BACK" }).click();
    await expect(routeStatus).toContainText("MOVE 1 OF");
  } else {
    await expect(routeDemo).toBeVisible();
    await expect(routeDemo.locator("#replay-coach-route-search-status"))
      .toContainText(/No multi-piece (route was found within the bounded searches|search was run)/);
  }
  const visualSummaryPrecedesMoveReview = await page.evaluate(() => {
    const summary = document.querySelector("#replay-coach-visual-summary");
    const moveReview = document.querySelector("#replay-move-review");
    return Boolean(summary && moveReview &&
      (summary.compareDocumentPosition(moveReview) & Node.DOCUMENT_POSITION_FOLLOWING));
  });
  expect(visualSummaryPrecedesMoveReview).toBe(true);
  await expect(page.locator("#replay-coach-visual-title")).not.toBeEmpty();
  await expect(page.locator("#replay-coach-visual-next")).not.toBeEmpty();
  await expect(page.locator("#replay-advanced-analysis")).not.toHaveAttribute("open", "");
  await expect(page.locator("#replay-coach-visual-boards .replay-coach-visual-board-panel").first()).toBeVisible();
  const routeIntro = page.locator("#replay-coach-route-intro");
  if (await routeIntro.count()) {
    await expect(routeIntro).toContainText(/canonical|geometric witness/i);
  }

  const alternativePractice = page.locator("#replay-coach-practice[data-coach-practice-kind='sampled-alternative']");
  await expect(alternativePractice).toBeVisible();
  const alternativeTick = Number(await alternativePractice.getAttribute("data-coach-practice-tick"));
  expect(Number.isSafeInteger(alternativeTick)).toBe(true);
  await alternativePractice.click();
  await expect(page.locator("#topbar-mode-label")).toHaveText("REPLAY PLACEMENT RETRY");
  await expect(page.locator("#complete-line-status")).toHaveText("IN PROGRESS · 0 / 1 PLACEMENTS LOCKED");
  await page.keyboard.press("Space");
  await expect(page.locator("#complete-line-status")).toHaveText(/MATCHED SAMPLED ALTERNATIVE|ALTERNATIVE LANDING · REVIEW THE RESULT/);
  await expect(page.locator("#complete-line-feedback")).toContainText("sampled alternative");
  await page.locator("#complete-line-return").click();
  await expect(page.locator("#replay-coach-visual-summary")).toBeVisible();
});

for (const replayCase of [
  {
    target: "18L",
    filename: "utetris-cheese-failed-2026-12-27T12-41-31-435Z.json",
    pieces: 14,
    lines: 5,
  },
  {
    target: "100L",
    filename: "utetris-cheese-failed-2026-12-27T12-47-52-383Z.json",
    pieces: 91,
    lines: 32,
  },
]) {
  test(`reviews the owner's real ${replayCase.target} Cheese replay across every placement`, async ({ page }) => {
    test.setTimeout(180_000);
    const ownerReplay = JSON.parse(readFileSync(
      new URL(`../../../${replayCase.filename}`, import.meta.url),
      "utf8",
    )) as Record<string, unknown>;
    // Preserve the recorded inputs and expected result; only bind the replay
    // to the current CI simulation build so the browser can verify it.
    ownerReplay.simulation_build_id = buildGoldenReplay().simulation_build_id;
    await page.locator("#replay-file-input").setInputFiles({
      name: `owner-${replayCase.target.toLowerCase()}-cheese.json`,
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(ownerReplay)),
    });

    await expect(page.locator("#replay-import-status"))
      .toContainText(`Verified Cheese replay owner-${replayCase.target.toLowerCase()}-cheese.json`, { timeout: 120_000 });
    await expect(page.locator("#replay-coach-visual-summary")).toBeVisible();
    // The full real-player review must remain navigable at a phone-sized
    // viewport, not only in the desktop CI layout.
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileReviewLayout = await page.evaluate(() => {
      const review = document.querySelector<HTMLElement>("#replay-move-review");
      const moveList = document.querySelector<HTMLElement>("#replay-move-review-list");
      if (!review || !moveList) throw new Error("Replay review layout is unavailable");
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        reviewLeft: review.getBoundingClientRect().left,
        reviewRight: review.getBoundingClientRect().right,
        moveListWidth: moveList.clientWidth,
        moveListScrollWidth: moveList.scrollWidth,
      };
    });
    expect(mobileReviewLayout.documentWidth).toBeLessThanOrEqual(mobileReviewLayout.viewportWidth);
    expect(mobileReviewLayout.reviewLeft).toBeGreaterThanOrEqual(0);
    expect(mobileReviewLayout.reviewRight).toBeLessThanOrEqual(mobileReviewLayout.viewportWidth);
    expect(mobileReviewLayout.moveListScrollWidth).toBeLessThanOrEqual(mobileReviewLayout.moveListWidth);
    await expect(page.locator("#replay-move-review-count"))
      .toContainText(`${replayCase.pieces} / ${replayCase.pieces} PLACEMENTS REVIEWED`);

    const entries = page.locator("#replay-move-review-list .replay-move-review-entry");
    await expect(entries).toHaveCount(replayCase.pieces);
    await entries.last().click();
    await expect(page.locator("#replay-move-review-label"))
      .toContainText(`PLACEMENT ${replayCase.pieces}`);
    await expect(page.locator("#replay-coach-run-metrics")).toContainText(String(replayCase.lines));
    await expect(page.locator("#replay-coach-run-metrics")).toContainText(String(replayCase.pieces));
  });
}

test("discards deferred Cheese analysis when the player immediately retries", async ({ page }) => {
  test.setTimeout(60_000);
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { seed_words_hex: string[] };

  await page.goto("/");
  await page.locator("#mode-cheese-button").click();
  await page.locator("#cheese-100-button").click();
  await page.evaluate(({ seed }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: { type: "press"; action: "hard_drop" } }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(Array.from({ length: 100 }, (_, tick) => ({
      tick,
      input: { type: "press" as const, action: "hard_drop" as const },
    })));
  }, { seed: fixture.seed_words_hex });

  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("TOP OUT", { timeout: 10_000 });
  await expect(page.locator("#view-analysis-button")).toBeVisible();

  // Dispatch both actions in one browser task so retry happens before the
  // zero-delay analysis callback can execute.
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>("#view-analysis-button")!.click();
    document.querySelector<HTMLButtonElement>("#start-button")!.click();
  });
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await page.waitForTimeout(50);
  await expect(page.locator("#replay-import-status"))
    .toHaveText("Complete a Sprint to see its analysis here, or choose a saved replay.");
  await expect(page.locator("#view-analysis-button")).toBeHidden();
  await expect(page.locator("#replay-result-summary")).toBeHidden();
});

test("captures and verifies a terminal 100L Cheese replay with the queued challenge descriptor", async ({ page }) => {
  const browserErrors: string[] = [];
  await page.setViewportSize({ width: 390, height: 844 });
  page.on("console", message => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("pageerror", error => browserErrors.push(error.stack ?? error.message));
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { seed_words_hex: string[] };
  await page.locator("#mode-cheese-button").click();
  await page.locator("#cheese-100-button").click();
  await page.evaluate(({ seed, events }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: { type: "press"; action: "hard_drop" } }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(events);
  }, {
    seed: fixture.seed_words_hex,
    events: Array.from({ length: 100 }, (_, tick) => ({
      tick, input: { type: "press" as const, action: "hard_drop" as const },
    })),
  });
  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("TOP OUT", { timeout: 10_000 });
  await expect(page.locator("#overlay-copy")).toContainText("of 100 original garbage rows");
  await expect(page.locator("#replay-import-status")).toContainText("Cheese replay captured");
  await expect(page.locator("#replay-result-summary")).toContainText("CAPTURED CHEESE RUN");
  const exportReplayButton = page.locator("#export-replay-button");
  if (!(await exportReplayButton.isVisible())) {
    throw new Error("Captured Cheese replay was not exportable. Browser errors: " + browserErrors.join(" | "));
  }
  await page.locator("#view-analysis-button").click();
  await expect(page.locator("#replay-move-review-list .replay-move-review-entry").first()).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("#replay-move-review")).toBeVisible();
  await expect(page.locator("#replay-key-moment-nav")).toBeVisible();
  await expect(page.locator("#replay-key-moment-detail")).not.toBeEmpty();
  const cheeseReviewEntries = page.locator("#replay-move-review-list .replay-move-review-entry");
  await expect(cheeseReviewEntries.first()).toBeVisible();
  const cheeseReviewTick = Number(await cheeseReviewEntries.first().getAttribute("data-review-tick"));
  await cheeseReviewEntries.first().click();
  await expect(cheeseReviewEntries.first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#replay-tick-position")).toContainText("TICK " + (cheeseReviewTick + 1));
  await expect(page.locator("#replay-move-review-alternatives")).toBeVisible();
  await expect(page.locator("#replay-move-review-alternatives-title")).toContainText("Your landing vs alternative landings");
  await expect(page.locator("#replay-move-review-alternatives-boards .replay-move-review-alternative").first()).toContainText("YOUR PLACEMENT");

  const visualSummary = page.locator("#replay-coach-visual-summary");
  await expect(visualSummary).toBeVisible();
  await expect(page.locator("#replay-coach-visual-title")).not.toBeEmpty();
  await expect(page.locator("#replay-coach-visual-copy")).not.toBeEmpty();
  await expect(page.locator("#replay-coach-visual-next")).not.toBeEmpty();
  await expect(page.locator("#replay-coach-jump")).toBeVisible();
  await expect(page.locator("#replay-advanced-analysis")).not.toHaveAttribute("open", "");
  await expect(page.locator("#replay-coach-visual-boards .replay-coach-visual-board-panel").first()).toBeVisible();

  await page.locator("#replay-advanced-analysis > summary").click();
  const downstackReview = await page.locator("#replay-analytics").innerText();
  // Detailed metrics and per-position evidence remain available, but are
  // secondary to the plain-language visual review.
  expect(downstackReview).toContain("PRACTISE THIS POSITION");

  await page.locator("#replay-coach-jump").click();
  await expect(page.locator("#replay-tick-position")).not.toContainText("TICK 0 /");

  // This test validates the separate downstack drill; the visual CTA may now
  // practise a sampled alternative at a different replay position.
  const practiceEvidence = page.locator("[data-downstack-practice-tick]").first();
  await expect(practiceEvidence).toBeVisible();
  const scenarioKey = await practiceEvidence.getAttribute("data-downstack-scenario-key");
  expect(scenarioKey).toBeTruthy();
  const scenarioIdentity = JSON.parse(scenarioKey!);
  const witnessWindow = Number(await practiceEvidence.getAttribute("data-downstack-witness-window"));
  expect(witnessWindow).toBe(scenarioIdentity.maxPlacements);
  expect(scenarioIdentity.board).toHaveLength(400);
  expect(scenarioIdentity.garbageMask).toHaveLength(400);
  expect(scenarioIdentity.garbageRowsTarget).toBe(100);
  expect(scenarioIdentity.garbageGeneratorVersion).toBe("utetris.cheese-garbage-queue-v1");
  expect(scenarioIdentity.queue.pending.length).toBeGreaterThanOrEqual(witnessWindow - 1);
  expect(scenarioIdentity.queue.pending.length).toBeLessThanOrEqual(64);
  const garbageGeneratorVersion = scenarioIdentity.garbageGeneratorVersion as string;
  await practiceEvidence.click();
  await expect(page.locator("#topbar-mode-label")).toHaveText("REPLAY DOWNSTACK PRACTICE");
  await expect(page.locator("#objective-total")).toHaveText("1");
  await expect(page.locator("#objective-unit")).toHaveText("ORIGINAL GARBAGE ROWS");
  await expect(page.locator("#complete-line-status")).toContainText("IN PROGRESS · 0 / 1 ORIGINAL GARBAGE ROWS CLEARED");
  await expect(page.locator("#complete-line-feedback")).toContainText("No completed attempts on this exact position yet.");
  await expect(page.locator("#board .board-cell.is-garbage").first()).toBeVisible();
  await expect(page.locator("#next-pieces .next-item")).toHaveCount(5);
  // The source replay remains available for review/export while the derived
  // practice attempt runs; practice does not replace or rewrite that replay.
  await expect(page.locator("#export-replay-button")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#restart-button").click();
  await expect(page.locator("#complete-line-status")).toContainText("IN PROGRESS");
  await expect(page.locator("[data-downstack-position-history]").filter({ hasText: "1 ABANDONED" })).toContainText("1 ABANDONED");
  const history = await page.evaluate(() => JSON.parse(
    localStorage.getItem("utetris.practice-progress.v1") ?? "{\"attempts\":[]}",
  ));
  expect(history.attempts[0]).toMatchObject({
    exercise: "downstack",
    outcome: "abandoned",
    scenarioId: "replay-downstack",
    scenarioVersion: 1,
    placementsUsed: 0,
    garbageRowsCleared: 0,
  });
  expect(history.attempts[0].scenarioKey).toBe(scenarioKey);

  await page.reload();
  await page.locator("#profile-menu > summary").click();
  await expect(page.locator("#practice-history-rows")).toContainText("REPLAY DOWNSTACK");
  await expect(page.locator("#practice-history-rows")).toContainText("1 EXACT POSITION");
  await expect(page.locator("#practice-history-rows")).toContainText("1 ABANDONED");
  const windowHistory = page.locator(
    `[data-downstack-window-history="${witnessWindow}"][data-downstack-generator-version="${garbageGeneratorVersion}"][data-downstack-target-rows="100"]`,
  );
  await expect(windowHistory).toContainText("NO COMPLETED ATTEMPTS");
  await expect(windowHistory).toContainText("1 ABANDONED");

  // A repeated retry must not change the earliest completed result per position.
  const otherIdentity = { ...scenarioIdentity, seed: ["abcdef01", ...scenarioIdentity.seed.slice(1)] };
  await page.evaluate(({ firstKey, secondKey }) => {
    const attempts = [
      { exercise: "downstack", outcome: "passed", scenarioId: "replay-downstack", scenarioVersion: 1, scenarioKey: secondKey, elapsedTicks: 20, finishedAt: 300, placementsUsed: 1, garbageRowsCleared: 1 },
      { exercise: "downstack", outcome: "passed", scenarioId: "replay-downstack", scenarioVersion: 1, scenarioKey: firstKey, elapsedTicks: 20, finishedAt: 200, placementsUsed: 1, garbageRowsCleared: 1 },
      { exercise: "downstack", outcome: "failed", scenarioId: "replay-downstack", scenarioVersion: 1, scenarioKey: firstKey, elapsedTicks: 20, finishedAt: 100, placementsUsed: 2, garbageRowsCleared: 0 },
      { exercise: "downstack", outcome: "abandoned", scenarioId: "replay-downstack", scenarioVersion: 1, scenarioKey: firstKey, elapsedTicks: 0, finishedAt: 50, placementsUsed: 0, garbageRowsCleared: 0 },
    ];
    localStorage.setItem("utetris.practice-progress.v1", JSON.stringify({ attempts }));
  }, { firstKey: scenarioKey, secondKey: JSON.stringify(otherIdentity) });
  await page.reload();
  await page.locator("#profile-menu > summary").click();
  const crossRunRow = page.locator(
    `[data-downstack-window-history="${witnessWindow}"][data-downstack-generator-version="${garbageGeneratorVersion}"][data-downstack-target-rows="100"]`,
  );
  await expect(crossRunRow).toContainText("2/3 PASSED · 67%");
  await expect(crossRunRow).toContainText("EARLIEST RETAINED COMPLETED PER POSITION 1/2");
});


test("prepared line-clear lesson verifies the objective and replays its exact solution", async ({ page }) => {
  await page.evaluate(() => {
    const api = (window as Window & { __UTETRIS_E2E_API__?: { schedule(events: Array<{ tick: number; input: unknown }>): void } }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([{ tick: 0, input: { type: "press", action: "hard_drop" } }]);
  });
  await page.locator("#start-complete-line").click();
  await expect(page.locator("#topbar-mode-label")).toHaveText("COMPLETE THE LINE");
  await expect(page.locator("#objective-total")).toHaveText("1");
  await expect(page.locator("#run-status")).toHaveText("LESSON COMPLETE");
  await expect(page.locator("#lines-left")).toHaveText("0");
  await expect(page.locator("#complete-line-status")).toHaveText("PASSED · 1 / 1 LINES CLEARED");
  await expect(page.locator("#complete-line-feedback")).toContainText("filled all four empty cells");
  await expect(page.locator("#replay-import-status")).toContainText("exact prepared lesson board");
  const saved = await page.evaluate(() => ({
    progress: localStorage.getItem("utetris.local-progress.v1"),
    best: localStorage.getItem("utetris.sprint40.personal-best.v1"),
    foundations: localStorage.getItem("utetris.sprint-foundations.v1"),
  }));
  expect(saved.progress).toBeNull();
  expect(saved.best).toBeNull();
  expect(saved.foundations).toBeNull();
  await expect(page.locator("#replay-tick-position")).toHaveText("TICK 0 / 1");
  await expect(page.locator("#replay-result-board .is-locked")).toHaveCount(6);
  await page.locator("#replay-step-button").click();
  await expect(page.locator("#replay-tick-position")).toHaveText("TICK 1 / 1");
  await expect(page.locator("#replay-result-board .is-locked")).toHaveCount(0);
  await page.locator("#restart-button").click();
  await expect(page.locator("#run-status")).toHaveText("LINE-CLEAR LESSON");
  await expect(page.locator("#complete-line-status")).toHaveText("IN PROGRESS · 0 / 1 LINES CLEARED");
  await expect(page.locator("#board .is-locked")).toHaveCount(6);
  await expect(page.locator("#board .is-active")).toHaveCount(4);
});

test("prepared line-clear lesson explains a misplaced placement and permits retry", async ({ page }) => {
  await page.evaluate(() => {
    const api = (window as Window & { __UTETRIS_E2E_API__?: { schedule(events: Array<{ tick: number; input: unknown }>): void } }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([
      { tick: 0, input: { type: "key_down", control: "left" } },
      { tick: 0, input: { type: "press", action: "hard_drop" } },
    ]);
  });
  await page.locator("#start-complete-line").click();
  await expect(page.locator("#run-status")).toHaveText("LESSON NOT COMPLETED");
  await expect(page.locator("#complete-line-status")).toHaveText("NOT COMPLETED · PLACEMENT DID NOT CLEAR");
  await expect(page.locator("#complete-line-feedback")).toContainText("target row stayed uncleared");
  await page.locator("#restart-button").click();
  await expect(page.locator("#run-status")).toHaveText("LINE-CLEAR LESSON");
  await expect(page.locator("#complete-line-status")).toHaveText("IN PROGRESS · 0 / 1 LINES CLEARED");
  await expect(page.locator("#board .is-locked")).toHaveCount(6);
});

test("four-line well lesson verifies its movement, four-line clear and solution replay", async ({ page }) => {
  await page.evaluate(() => {
    const api = (window as Window & { __UTETRIS_E2E_API__?: { schedule(events: Array<{ tick: number; input: unknown }>): void } }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([
      { tick: 0, input: { type: "key_down", control: "right" } },
      { tick: 0, input: { type: "key_up", control: "right" } },
      { tick: 0, input: { type: "press", action: "hard_drop" } },
    ]);
  });
  await page.locator("#start-four-line-well").click();
  await expect(page.locator("#run-status")).toHaveText("LESSON COMPLETE");
  await expect(page.locator("#topbar-mode-label")).toHaveText("FOUR-LINE WELL LESSON");
  await expect(page.locator("#lines-cleared")).toHaveText("4");
  await expect(page.locator("#complete-line-status")).toHaveText("PASSED · 4 / 4 LINES CLEARED");
  await expect(page.locator("#complete-line-feedback")).toContainText("one-cell well");
  await expect(page.locator("#replay-import-status")).toContainText("exact prepared lesson board");
  await expect(page.locator("#replay-tick-position")).toHaveText("TICK 0 / 1");
  await page.locator("#replay-step-button").click();
  await expect(page.locator("#replay-tick-position")).toHaveText("TICK 1 / 1");
});

test("four-line well lesson explains a premature drop and restores the prepared board on retry", async ({ page }) => {
  await page.evaluate(() => {
    const api = (window as Window & { __UTETRIS_E2E_API__?: { schedule(events: Array<{ tick: number; input: unknown }>): void } }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.schedule([{ tick: 0, input: { type: "press", action: "hard_drop" } }]);
  });
  await page.locator("#start-four-line-well").click();
  await expect(page.locator("#run-status")).toHaveText("LESSON NOT COMPLETED");
  await expect(page.locator("#complete-line-feedback")).toContainText("Move it one column right");
  await page.locator("#restart-button").click();
  await expect(page.locator("#run-status")).toHaveText("FOUR-LINE WELL LESSON");
  await expect(page.locator("#complete-line-status")).toHaveText("IN PROGRESS · 0 / 4 LINES CLEARED");
  await expect(page.locator("#board .is-active")).toHaveCount(4);
});

test("placement continuation labels confirmed move numbers rather than simulation ticks", async ({ page }) => {
  const replay = buildGoldenReplay();
  replay.events = [
    { tick: 5, seq: 0, type: "press", action: "hard_drop" },
    { tick: 15, seq: 1, type: "press", action: "hard_drop" },
    { tick: 25, seq: 2, type: "press", action: "hard_drop" },
  ];
  replay.duration_ticks = 26;
  replay.expected_result = null;
  await page.locator("#replay-file-input").setInputFiles({
    name: "delayed-locks.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replay)),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Executed delayed-locks.json");
  await page.locator("#replay-advanced-placement > summary").click();
  const feedback = page.locator("#placement-continuation-feedback");
  await expect(feedback).toContainText("move 1:");
  await expect(feedback).toContainText("move 2:");
  await expect(feedback).not.toContainText("step 6:");
});

test("replay placement comparison renders the observed board and concrete alternatives", async ({ page }) => {
  await page.locator("#replay-file-input").setInputFiles({
    name: "golden-replay.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(buildGoldenReplay())),
  });
  await expect(page.locator("#replay-import-status")).toContainText("Verified golden-replay.json");
  await page.locator("#replay-advanced-placement > summary").click();
  await expect(page.locator("#placement-continuation")).toBeVisible();
  await expect(page.locator("#placement-board-comparison .placement-board-panel").first()).toContainText("YOUR PLACEMENT");
  await expect(page.locator("#placement-board-comparison .placement-board-panel").first()).toContainText("possible landings");
  const previewCells = await page.locator("#placement-board-comparison .placement-board-cell").count();
  expect(previewCells).toBeGreaterThanOrEqual(200);
});


for (const targetRows of [10, 18, 100] as const) {
  test(`mobile Cheese ${targetRows}L result actions export and retry through touchscreen input`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: "http://127.0.0.1:4173", viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    try {
      // A manually-created browser context does not inherit the page fixture's
      // navigation. Load the app before tapping its controls.
      await page.goto("/");
      const fixture = JSON.parse(readFileSync(
        new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
        "utf8",
      )) as { seed_words_hex: string[] };

      await page.locator("#mode-cheese-button").tap();
      await page.locator(`#cheese-${targetRows}-button`).tap();
      await page.evaluate(({ seed, events }) => {
        const api = (window as Window & {
          __UTETRIS_E2E_API__?: {
            setNextSeed(seed: string[]): void;
            schedule(events: Array<{ tick: number; input: { type: "press"; action: "hard_drop" } }>): void;
          };
        }).__UTETRIS_E2E_API__;
        if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
        api.setNextSeed(seed);
        api.schedule(events);
      }, {
        seed: fixture.seed_words_hex,
        events: Array.from({ length: 100 }, (_, tick) => ({
          tick, input: { type: "press" as const, action: "hard_drop" as const },
        })),
      });

      await page.locator("#start-button").tap();
      await expect(page.locator("#run-status")).toHaveText(/^(TOP OUT|CHEESE CLEARED)$/, { timeout: 10_000 });
      const retry = page.locator("#start-button");
      await expect(retry).toHaveText(/RUN IT BACK/);
      const overlayExport = page.locator("#overlay-export-replay-button");
      await expect(overlayExport).toBeVisible({ timeout: 10_000 });
      await expect(page.locator("#view-analysis-button")).toBeVisible();

      const downloadPromise = page.waitForEvent("download");
      await overlayExport.tap();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/^utetris-cheese-/);

      await retry.tap();
      await expect(page.locator("#run-status")).toHaveText("RUNNING");
      await expect(page.locator("#game-overlay")).toBeHidden();
      await expect(overlayExport).toBeHidden();
      await expect(page.locator("#new-challenge-button")).toBeHidden();
    } finally {
      await context.close().catch(() => undefined);
    }
  });
}
