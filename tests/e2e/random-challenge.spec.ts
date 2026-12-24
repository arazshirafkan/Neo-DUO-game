import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Random Challenge runs, pauses, resumes, completes, skips and stops", async ({ page }) => {
  await page.goto("/#/play/random-challenge");
  await expect(page.getByRole("heading", { name: "Random Challenge", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /start challenges/i }).click();
  await expect(page.locator(".coop-game-panel h2").first()).toBeVisible();
  await expect(page.getByText(/accessible alternative/i)).toBeVisible();

  const timer = page.getByRole("timer");
  await expect(timer).toHaveText("00:45");
  await page.getByRole("button", { name: /start timer/i }).click();
  await expect(timer).not.toHaveText("00:45");
  await page.getByRole("button", { name: /^pause$/i }).click();
  await expect(page.getByRole("status").filter({ hasText: "Pause" })).toBeVisible();
  await page.getByRole("button", { name: /resume timer/i }).click();
  await page.getByRole("button", { name: /mark complete/i }).click();
  await expect(page.getByText(/completed: 1/i)).toBeVisible();
  await page.getByRole("button", { name: /skip challenge/i }).click();
  await expect(page.getByText(/skipped: 1/i)).toBeVisible();
  await page.getByRole("button", { name: /stop session/i }).click();
  await expect(page.getByRole("heading", { name: /challenge set complete/i })).toBeVisible();
});

test("Random Challenge filters categories and provides Persian accessible alternatives", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/random-challenge");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("چالش تصادفی");
  await page.getByLabel("دسته‌بندی").selectOption("movement");
  await page.getByRole("button", { name: /شروع چالش‌ها/i }).click();
  await page.getByText("جایگزین دسترس‌پذیر").click();
  await expect(page.getByText(/مهره کاغذی|از نگاه، حرکت کوچک انگشت/i)).toBeVisible();
});
