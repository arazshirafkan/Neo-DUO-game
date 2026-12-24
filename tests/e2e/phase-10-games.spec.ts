import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Rock Paper Scissors Arena hides choices until both players submit and resolves a best-of-three", async ({ page }) => {
  await page.goto("/#/play/rock-paper-scissors-arena");
  await page.getByRole("button", { name: /start match/i }).click();

  await page.getByRole("button", { name: "Player 1: Rock" }).click();
  await expect(page.getByRole("heading", { name: /player 2's turn/i })).toBeVisible();
  await expect(page.getByText("Rock", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /^continue$/i }).click();
  await page.getByRole("button", { name: "Player 2: Scissors" }).click();
  await expect(page.getByText(/player 1 wins this round/i)).toBeVisible();

  await page.getByRole("button", { name: /next round/i }).click();
  await page.getByRole("button", { name: "Player 1: Rock" }).click();
  await page.getByRole("button", { name: /^continue$/i }).click();
  await page.getByRole("button", { name: "Player 2: Paper" }).click();
  await expect(page.getByText(/player 2 wins this round/i)).toBeVisible();

  await page.getByRole("button", { name: /next round/i }).click();
  await page.getByRole("button", { name: "Player 1: Rock" }).click();
  await page.getByRole("button", { name: /^continue$/i }).click();
  await page.getByRole("button", { name: "Player 2: Scissors" }).click();
  await expect(page.getByRole("heading", { name: /player 1 wins the match/i })).toBeVisible();
});

test("Memory Partners flips cards cooperatively and resolves a mismatch explicitly", async ({ page }) => {
  await page.goto("/#/play/memory-partners");
  await page.getByLabel("Coordination mode").selectOption("relay");
  await page.getByRole("button", { name: /start game/i }).click();
  await expect(page.locator(".memory-card")).toHaveCount(12);
  await page.locator(".memory-card").nth(0).click();
  await page.locator(".memory-card").nth(1).click();
  await expect(page.getByText("Moves: 1")).toBeVisible();
  await expect(page.getByText("Turn: Player 2")).toBeVisible();
  const hideButton = page.getByRole("button", { name: /hide cards/i });
  if (await hideButton.isVisible()) {
    await hideButton.click();
    await expect(page.locator(".memory-card[aria-pressed=true]")).toHaveCount(0);
  }
  await expect(page.locator(".memory-card")).toHaveCount(12);
});


test("Phase 10 games render localized Persian controls with RTL direction", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "fa", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
  await page.goto("/#/play/memory-partners");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".coop-game-header h1")).toHaveText("حافظه مشترک");
  await page.getByRole("button", { name: /شروع بازی/i }).click();
  await expect(page.locator(".memory-card")).toHaveCount(12);
});


test("Memory Partners supports larger boards and a timed challenge", async ({ page }) => {
  await page.goto("/#/play/memory-partners");
  await page.getByLabel("Board size and difficulty").selectOption("10");
  await page.getByLabel("Time mode").selectOption("60");
  await page.getByRole("button", { name: /start game/i }).click();
  await expect(page.locator(".memory-card")).toHaveCount(20);
  await expect(page.getByText(/time left:/i)).toBeVisible();
});
