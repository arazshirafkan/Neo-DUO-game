import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Lucky Battle keeps choices private, manages energy and completes five event rounds", async ({ page }) => {
  await page.goto("/#/play/lucky-battle");
  await page.getByRole("button", { name: /start battle/i }).click();
  await expect(page.getByText(/round event/i)).toBeVisible();

  for (let round = 1; round <= 5; round += 1) {
    await expect(page.getByText(new RegExp(`Round ${round} / 5`, "i"))).toBeVisible();
    await page.getByRole("button", { name: "Player 1: Brace" }).click();
    await expect(page.getByRole("heading", { name: /player 2's turn/i })).toBeVisible();
    await expect(page.getByRole("button", { name: "Player 1: Brace" })).toHaveCount(0);
    await page.getByRole("button", { name: /^continue$/i }).click();
    await page.getByRole("button", { name: "Player 2: Adapt" }).click();
    await expect(page.getByRole("heading", { name: /round results/i })).toBeVisible();
    if (round < 5) await page.getByRole("button", { name: /next round/i }).click();
  }

  await page.getByRole("button", { name: /next round/i }).click();
  await expect(page.getByRole("heading", { name: /battle complete/i })).toBeVisible();
  await expect(page.getByText(/player 1 wins|player 2 wins|battle is a draw/i)).toBeVisible();
});

test("Lucky Battle renders Persian controls in RTL", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/lucky-battle");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("نبرد شانس");
  await page.getByRole("button", { name: /شروع نبرد/i }).click();
  await expect(page.getByText(/رویداد این دور/i)).toBeVisible();
});
