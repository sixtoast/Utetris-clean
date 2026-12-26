import { test, expect } from "@playwright/test";

test("Sprint timer freezes while paused, resumes, and resets on restart", async ({ page }) => {
  const status = page.locator("#run-status");
  const timer = page.locator("#timer");
  const start = page.locator("#start-button");
  const pause = page.locator("#pause-button");
  const restart = page.locator("#restart-button");

  await page.goto("/");
  await start.click();
  await expect(status).toHaveText("RUNNING");
  await expect.poll(() => timer.innerText(), { timeout: 5_000 }).not.toBe("00:00.00");

  await pause.click();
  await expect(status).toHaveText("PAUSED");
  const pausedTime = await timer.innerText();
  await page.waitForTimeout(250);
  await expect(timer).toHaveText(pausedTime);

  await start.click();
  await expect(status).toHaveText("RUNNING");
  await expect.poll(() => timer.innerText(), { timeout: 5_000 }).not.toBe(pausedTime);

  page.once("dialog", (dialog) => dialog.accept());
  await restart.click();
  await expect(status).toHaveText("RUNNING");
  // The timer is live again immediately after restart, so assert a near-zero
  // elapsed value rather than waiting for an exact zero that lasts only one frame.
  await expect(timer).toHaveText(/^00:00\.[0-4]\d$/);
});
