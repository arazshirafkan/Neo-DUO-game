import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Twin Control applies simultaneous keyboard input and touch controls", async ({ page }) => {
  await page.goto("/#/play/twin-control");
  await expect(page.getByRole("heading", { name: "Twin Control", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /start moving/i }).click();
  const avatar = page.locator(".twin-avatar");
  const initial = await avatar.evaluate((element) => ({ left: parseFloat((element as HTMLElement).style.left), top: parseFloat((element as HTMLElement).style.top) }));

  await page.keyboard.down("ArrowRight");
  await page.keyboard.down("w");
  await page.waitForTimeout(350);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.up("w");
  const moved = await avatar.evaluate((element) => ({ left: parseFloat((element as HTMLElement).style.left), top: parseFloat((element as HTMLElement).style.top) }));
  expect(moved.left).toBeGreaterThan(initial.left);
  expect(moved.top).toBeLessThan(initial.top);

  const right = page.getByRole("button", { name: "Right" });
  const rightBounds = await right.boundingBox();
  if (!rightBounds) throw new Error("Right touch control is not visible.");
  await page.mouse.move(rightBounds.x + rightBounds.width / 2, rightBounds.y + rightBounds.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(250);
  await page.mouse.up();
  const touched = await avatar.evaluate((element) => parseFloat((element as HTMLElement).style.left));
  expect(touched).toBeGreaterThan(moved.left);
});

test("Twin Control pauses when the tab is hidden and resumes on request", async ({ page }) => {
  await page.goto("/#/play/twin-control");
  await page.getByRole("button", { name: /start moving/i }).click();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(250);
  await page.keyboard.up("ArrowRight");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByRole("status")).toContainText(/game paused/i);
  const pausedPosition = await page.locator(".twin-avatar").getAttribute("style");
  await page.waitForTimeout(300);
  await expect(page.locator(".twin-avatar")).toHaveAttribute("style", pausedPosition ?? "");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.getByRole("button", { name: /resume/i }).click();
  await expect(page.getByRole("button", { name: /pause/i })).toBeVisible();
});

test("Twin Control supports Persian RTL and separated touch-control ownership", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/twin-control");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("کنترل دوقلو");
  await page.getByRole("button", { name: /شروع حرکت/i }).click();
  await expect(page.getByRole("region", { name: /بازیکن اول · محور افقی/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /بازیکن دوم · محور عمودی/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "چپ" })).toBeVisible();
  await expect(page.getByRole("button", { name: "بالا" })).toBeVisible();
});
