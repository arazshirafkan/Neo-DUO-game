import { expect, test } from "@playwright/test";

test("landing page exposes the game packs and language switch", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/ARAZ DUO/);
  await expect(page.getByRole("heading", { name: /good times/i })).toBeVisible();
  await expect(page.getByText("Backgammon")).toBeVisible();
  await page.getByRole("button", { name: /فارسی/i }).click();
  await expect(page.locator("main")).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("تخته‌نرد")).toBeVisible();
});

test("opens Reaction Duel from the Reflex pack", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /play reaction duel/i }).click();
  await expect(page.getByRole("heading", { name: /reaction duel/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /start game/i })).toBeVisible();
  await expect(page.getByLabel("Player 1")).toBeVisible();
});

test("records an early tap as a false start and passes the turn", async ({ page }) => {
  await page.goto("/#/play/reaction-duel");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /wait for the signal/i }).click();
  await expect(page.getByText("Too early! False start recorded.")).toBeVisible();
  await expect(page.locator(".current-turn")).toContainText("Player 2");
  await expect(page.locator(".game-player-card").first()).toContainText("0/5");
});

test("records a valid reaction after the signal", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto("/#/play/reaction-duel");
  await page.getByRole("button", { name: /start game/i }).click();
  const reactionButton = page.getByRole("button", { name: /tap now/i });
  await expect(reactionButton).toBeVisible({ timeout: 5000 });
  await reactionButton.click();
  await expect(page.getByText("Reaction recorded.")).toBeVisible();
  await expect(page.locator(".current-turn")).toContainText("Player 2");
});
