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
