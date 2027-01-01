import { expect, test } from "@playwright/test";

test("Finesse Foundations verifies an exact open-field placement with keyboard input", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#finesse-open")).toBeVisible();
  await page.locator("#finesse-open").click();

  const dialog = page.locator("#finesse-dialog");
  await expect(dialog).toBeVisible();
  // A native dialog initially focuses its first button (Close). Focus the
  // lesson board so Space is interpreted as gameplay hard drop, not Close.
  await page.locator("#finesse-board").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#finesse-status")).toContainText("PLACEMENT NOT MATCHED", { timeout: 5_000 });
  await expect(page.locator("#finesse-history")).toContainText("0 verified passes from 1 completed attempt");

  // Focused lesson buttons must retain native keyboard activation; the global
  // game keyboard handler must not swallow Enter/Space before the button click.
  await page.locator("#finesse-retry").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#finesse-status")).toContainText("Ready.");
  await page.locator("#finesse-board").focus();
  await page.keyboard.press("x");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");

  await expect(page.locator("#finesse-status")).toContainText("TARGET MATCHED", { timeout: 5_000 });
  await expect(page.locator("#finesse-observed")).toContainText("Rotate clockwise");
  await expect(page.locator("#finesse-history")).toContainText("1 verified pass from 2 completed attempts");

  await expect(page.locator("#finesse-next")).toBeVisible();
  await page.locator("#finesse-next").click();
  await expect(page.locator("#finesse-lesson-label")).toContainText("LESSON 02");
  await expect(page.locator("#finesse-dialog-title")).toHaveText("Mirror the movement");
  await expect(page.locator("#finesse-status")).toContainText("counter-clockwise");
  await page.locator("#finesse-board").focus();
  await page.keyboard.press("z");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");

  await expect(page.locator("#finesse-status")).toContainText("TARGET MATCHED", { timeout: 5_000 });
  await expect(page.locator("#finesse-observed")).toContainText("Rotate counter-clockwise");
  await expect(page.locator("#finesse-observed")).toContainText("Move left");
  await expect(page.locator("#finesse-history")).toContainText("2 verified passes from 3 completed attempts");

  // Each subsequent lesson is gated by a verified lock. Complete its
  // documented reference route before expecting Next Lesson to appear.
  const remainingLessons = [
    { label: "LESSON 03", title: "Turn the I piece", rotation: "x", movement: "ArrowLeft" },
    { label: "LESSON 04", title: "Move without rotating", rotation: null, movement: "ArrowRight" },
    { label: "LESSON 05", title: "Turn and position the J", rotation: "x", movement: "ArrowRight" },
    { label: "LESSON 06", title: "Mirror the J-piece route", rotation: "z", movement: "ArrowLeft" },
    { label: "LESSON 07", title: "Rotate and shift the S", rotation: "x", movement: "ArrowRight" },
    { label: "LESSON 08", title: "Mirror the S-piece route", rotation: "z", movement: "ArrowLeft" },
  ];
  for (const lesson of remainingLessons) {
    await page.locator("#finesse-next").click();
    await expect(page.locator("#finesse-lesson-label")).toContainText(lesson.label);
    await expect(page.locator("#finesse-dialog-title")).toHaveText(lesson.title);
    if (lesson.label === "LESSON 04") {
      await expect(page.locator("#finesse-status")).toContainText("O piece does not need a rotation");
    }
    await page.locator("#finesse-board").focus();
    if (lesson.rotation) await page.keyboard.press(lesson.rotation);
    await page.keyboard.press(lesson.movement);
    await page.keyboard.press("Space");
    await expect(page.locator("#finesse-status")).toContainText("TARGET MATCHED", { timeout: 5_000 });
    await expect(page.locator("#finesse-next")).toBeVisible();
  }
  await expect(page.locator("#finesse-next")).toBeHidden();
});

test("Finesse Foundations reuses and restores the gameplay touch controls", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  try {
    await page.goto("/");
    const gameplayControls = page.locator("#controls .touch-controls");
    await expect(gameplayControls).toHaveCount(1);

    await page.locator("#finesse-open").tap();
    await expect(page.locator("#finesse-dialog")).toBeVisible();
    const finesseTouchControls = page.locator("#finesse-dialog .touch-controls");
    await expect(finesseTouchControls).toHaveCount(1);
    await expect(page.locator("#controls .touch-controls")).toHaveCount(0);

    const initialDock = await finesseTouchControls.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { position: getComputedStyle(element).position, bottomGap: window.innerHeight - rect.bottom };
    });
    expect(initialDock.position).toBe("fixed");
    expect(initialDock.bottomGap).toBeLessThanOrEqual(2);

    // Scroll the lesson content: the touch panel must remain docked to the
    // viewport instead of scrolling away with the board and instructions.
    await page.locator("#finesse-dialog .finesse-dialog-inner").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    const scrolledDock = await finesseTouchControls.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { bottomGap: window.innerHeight - rect.bottom, height: rect.height };
    });
    expect(scrolledDock.bottomGap).toBeLessThanOrEqual(2);
    expect(scrolledDock.height).toBeGreaterThan(100);

    await page.locator('#finesse-dialog [data-action="rotate_clockwise"]').tap();
    await page.locator('#finesse-dialog [data-control="right"]').tap();
    await page.locator('#finesse-dialog [data-action="hard_drop"]').tap();

    await expect(page.locator("#finesse-status")).toContainText("TARGET MATCHED", { timeout: 5_000 });
    await expect(page.locator("#finesse-board")).toBeVisible();
    await page.locator("#finesse-close").tap();
    await expect(page.locator("#controls .touch-controls")).toHaveCount(1);
    await expect(page.locator("#finesse-dialog .touch-controls")).toHaveCount(0);
  } finally {
    await context.close().catch(() => undefined);
  }
});
