import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Crazy Choices keeps the first choice private and reveals a bilingual consequence log", async ({ page }) => {
  await page.goto("/#/play/crazy-choices");
  await expect(page.getByRole("heading", { name: "Crazy Choices" })).toBeVisible();
  await page.getByRole("button", { name: /start game/i }).click();

  const firstChoice = page.getByRole("button", { name: /^Player 1:/ }).first();
  const firstChoiceName = await firstChoice.getAttribute("aria-label");
  await firstChoice.click();
  await expect(page.getByRole("heading", { name: /player 2's turn/i })).toBeVisible();
  await expect(page.getByRole("button", { name: firstChoiceName ?? "" })).toHaveCount(0);

  await page.getByRole("button", { name: /^continue$/i }).click();
  await page.getByRole("button", { name: /^Player 2:/ }).first().click();
  await expect(page.getByRole("heading", { name: /choice reveal/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /round log/i })).toBeVisible();
  await expect(page.getByText(/matching outcome|different-choice outcome/i)).toBeVisible();
});

test("Crazy Choices supports no-score conversation mode and Persian RTL", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/crazy-choices");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("انتخاب‌های عجیب");
  await page.getByRole("checkbox", { name: /حالت گفت‌وگو، بدون امتیاز/i }).check();
  await page.getByRole("button", { name: /شروع بازی/i }).click();
  await expect(page.getByRole("heading", { name: /انتخاب خودت را ثبت کن/i })).toBeVisible();
});
