import { expect, test } from "@playwright/test";

test("Puzzle Partners hides the clue during handoff and alternates clue-holder roles", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/puzzle-partners");
  await page.getByRole("button", { name: /start mission/i }).click();
  await expect(page.getByText("🌙 ⭐ 🍃 🎈", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /pass device/i }).click();
  await expect(page.getByText("🌙 ⭐ 🍃 🎈", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /ready to solve/i }).click();
  for (const symbol of ["🌙", "⭐", "🍃", "🎈"]) {
    await page.getByRole("button", { name: "Choose " + symbol }).click();
  }
  await page.getByRole("button", { name: /submit answer/i }).click();
  await expect(page.getByRole("heading", { name: /puzzle solved/i })).toBeVisible();
  await page.getByRole("button", { name: /next puzzle/i }).click();
  await expect(page.getByText(/Clue holder: Player 2/i)).toBeVisible();
});
