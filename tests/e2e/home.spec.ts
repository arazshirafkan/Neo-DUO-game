import { expect, test, type Page } from "@playwright/test";

async function openPlayableGame(page: Page, gameName: string) {
  await page.goto("/");
  await page.getByRole("link", { name: /explore the collection/i }).click();
  const search = page.getByRole("textbox", { name: /search the collection/i });
  await search.fill(gameName);
  await page.getByRole("link", { name: new RegExp(gameName, "i") }).click();
  await expect(page.getByRole("heading", { level: 1, name: new RegExp(gameName, "i") })).toBeVisible();
  await page.getByRole("link", { name: /play now/i }).click();
}

test("landing page exposes the game packs and language switch", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/ARAZ DUO/);
  await expect(page.getByRole("heading", { name: /good times/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /backgammon/i })).toBeVisible();
  await page.getByRole("button", { name: /فارسی/i }).click();
  await expect(page.locator("main")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("link", { name: /تخته‌نرد/i })).toBeVisible();
});

test("Reaction Duel starts and exposes the reaction control", async ({ page }) => {
  await openPlayableGame(page, "Reaction Duel");
  await page.getByRole("button", { name: /start game/i }).click();
  await expect(page.getByRole("button", { name: /wait for green/i })).toBeVisible();
});

test("Speed Click starts a timed round and accepts clicks", async ({ page }) => {
  await openPlayableGame(page, "Speed Click");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const clickPad = page.getByRole("button", { name: /click fast/i });
  await expect(clickPad).toBeVisible();
  await clickPad.click();
  await expect(page.getByText(/clicks/i).first()).toBeVisible();
});

test("Color Rush starts a round and accepts a color answer", async ({ page }) => {
  await openPlayableGame(page, "Color Rush");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const choices = page.getByRole("group", { name: /choose the matching color/i });
  await expect(choices).toBeVisible();
  await choices.getByRole("button").first().click();
  await expect(page.getByRole("button", { name: /start round/i })).toBeVisible();
});

test("Memory Flash reveals a sequence and accepts input", async ({ page }) => {
  await openPlayableGame(page, "Memory Flash");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  await expect(page.getByRole("group", { name: /repeat the sequence/i })).toBeVisible({ timeout: 5000 });
  await page.getByRole("group", { name: /repeat the sequence/i }).getByRole("button").first().click();
});

test("Quick Math Duel generates answer choices", async ({ page }) => {
  await openPlayableGame(page, "Quick Math Duel");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const choices = page.getByRole("group", { name: /choose the answer/i });
  await expect(choices).toBeVisible();
  await expect(choices.getByRole("button")).toHaveCount(4);
  await choices.getByRole("button").first().click();
});

test("Pattern Race generates a sequence and answer choices", async ({ page }) => {
  await openPlayableGame(page, "Pattern Race");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const choices = page.getByRole("group", { name: /choose the next symbol/i });
  await expect(choices).toBeVisible();
  await expect(choices.getByRole("button")).toHaveCount(4);
  await choices.getByRole("button").first().click();
});
