import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("a slower successful Sprint keeps the existing personal best and Foundations baseline", async ({ page }) => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { seed_words_hex: string[]; canonical_actions_by_tick: string[]; expected_result: {
    elapsed_ticks: number; lines_cleared: number; pieces_locked: number;
  } };

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("utetris.sprint40.personal-best.v1", "80");
    localStorage.setItem("utetris.local-progress.v1", JSON.stringify({
      runsStarted: 7,
      runsCompleted: 6,
      totalLinesCleared: 240,
      totalPiecesPlaced: 390,
      recentRuns: [{
        status: "complete",
        elapsedTicks: 80,
        linesCleared: 40,
        piecesLocked: 65,
        finishedAt: 123456,
      }],
    }));
    localStorage.setItem("utetris.sprint-foundations.v1", JSON.stringify({
      baseline: { elapsedTicks: 48, piecesLocked: 55, recordedAt: 123456 },
      completedAttempts: 4,
    }));
  });
  await page.reload();

  const events = fixture.canonical_actions_by_tick.flatMap((actions, tick) => {
    const inputs: Array<{ tick: number; input: unknown }> = [];
    for (const action of actions) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        inputs.push({ tick, input: { type: "key_down", control } });
        inputs.push({ tick, input: { type: "key_up", control } });
      } else if (action === "C" || action === "A") {
        inputs.push({
          tick,
          input: { type: "press", action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise" },
        });
      } else {
        throw new Error(`Unsupported golden live-input action: ${action}`);
      }
    }
    inputs.push({ tick, input: { type: "press", action: "hard_drop" } });
    return inputs;
  });

  await page.evaluate(({ seed, scheduled }) => {
    const api = (window as Window & {
      __UTETRIS_E2E_API__?: {
        setNextSeed(seed: string[]): void;
        schedule(events: Array<{ tick: number; input: unknown }>): void;
      };
    }).__UTETRIS_E2E_API__;
    if (!api) throw new Error("E2E-only deterministic input seam is unavailable");
    api.setNextSeed(seed);
    api.schedule(scheduled);
  }, { seed: fixture.seed_words_hex, scheduled: events });

  await page.locator("#start-button").click();
  await expect(page.locator("#run-status")).toHaveText("RUNNING");
  await expect(page.locator("#run-status")).toHaveText("COMPLETE", { timeout: 10_000 });

  // The seeded PB (80 ticks) is faster than this valid 100-tick completion.
  await expect(page.locator("#personal-best")).toHaveText("00:00.33");
  await expect(page.locator("#overlay-title")).toContainText("Forty lines.");
  await expect(page.locator("#overlay-title")).not.toContainText("New personal");
  await expect(page.locator("#overlay-copy")).toContainText("personal best remains 00:00.33");
  await expect(page.locator("#sprint-foundations-status")).toHaveText("BASELINE SET · 00:00.20");
  await expect(page.locator("#replay-import-status")).toContainText("Live Sprint replay verified");

  const saved = await page.evaluate(() => ({
    personalBest: localStorage.getItem("utetris.sprint40.personal-best.v1"),
    foundations: JSON.parse(localStorage.getItem("utetris.sprint-foundations.v1") ?? "null"),
    progress: JSON.parse(localStorage.getItem("utetris.local-progress.v1") ?? "null"),
  }));
  expect(saved.personalBest).toBe("80");
  expect(saved.foundations).toEqual({
    baseline: { elapsedTicks: 48, piecesLocked: 55, recordedAt: 123456 },
    completedAttempts: 5,
  });
  expect(saved.progress.runsStarted).toBe(8);
  expect(saved.progress.runsCompleted).toBe(7);
  expect(saved.progress.recentRuns[0]).toMatchObject({
    status: "complete",
    elapsedTicks: fixture.expected_result.elapsed_ticks,
    linesCleared: fixture.expected_result.lines_cleared,
    piecesLocked: fixture.expected_result.pieces_locked,
  });
});
