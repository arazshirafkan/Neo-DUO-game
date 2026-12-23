import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: {
        locale: "en",
        theme: "system",
        soundEnabled: true,
        motion: "system",
        favoriteGameIds: [],
        onboardingCompleted: true,
      },
    }));
  });
});

async function openPlayableGame(page: Page, gameId: string, gameName: string) {
  await page.goto("/");
  const main = page.locator("main");
  if (await main.getAttribute("dir") === "rtl") {
    await page.getByRole("button", { name: /english/i }).click();
    await expect(main).toHaveAttribute("dir", "ltr");
  }
  await page.getByRole("link", { name: /explore the collection/i }).click();
  const search = page.getByRole("textbox", { name: /search the collection/i });
  await search.fill(gameName);
  await expect(page.locator(".result-count")).toContainText("1");
  await page.locator(`a[href="#/games/${gameId}"]`).click();
  await expect(main.locator("h1")).toBeVisible();
  await page.locator(`a[href="#/play/${gameId}"]`).click();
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
  await openPlayableGame(page, "reaction-duel", "Reaction Duel");
  await page.getByRole("button", { name: /start game/i }).click();
  await expect(page.getByRole("button", { name: /wait for green/i })).toBeVisible();
});

test("Speed Click starts a timed round and accepts clicks", async ({ page }) => {
  await openPlayableGame(page, "speed-click", "Speed Click");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const clickPad = page.getByRole("button", { name: /click fast/i });
  await expect(clickPad).toBeVisible();
  await clickPad.click();
  await expect(page.getByText(/clicks/i).first()).toBeVisible();
});

test("Color Rush starts a round and accepts a color answer", async ({ page }) => {
  await openPlayableGame(page, "color-rush", "Color Rush");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const choices = page.getByRole("group", { name: /choose the matching color/i });
  await expect(choices).toBeVisible();
  await choices.getByRole("button").first().click();
  await expect(page.getByRole("button", { name: /start round/i })).toBeVisible();
});

test("Memory Flash reveals a sequence and accepts input", async ({ page }) => {
  await openPlayableGame(page, "memory-flash", "Memory Flash");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  await expect(page.getByRole("group", { name: /repeat the sequence/i })).toBeVisible({ timeout: 5000 });
  await page.getByRole("group", { name: /repeat the sequence/i }).getByRole("button").first().click();
});

test("Quick Math Duel generates answer choices", async ({ page }) => {
  await openPlayableGame(page, "quick-math-duel", "Quick Math Duel");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const choices = page.getByRole("group", { name: /choose the answer/i });
  await expect(choices).toBeVisible();
  await expect(choices.getByRole("button")).toHaveCount(4);
  await choices.getByRole("button").first().click();
});

test("Pattern Race generates a sequence and answer choices", async ({ page }) => {
  await openPlayableGame(page, "pattern-race", "Pattern Race");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();
  const choices = page.getByRole("group", { name: /choose the next symbol/i });
  await expect(choices).toBeVisible();
  await expect(choices.getByRole("button")).toHaveCount(4);
  await choices.getByRole("button").first().click();
});

test("IndexedDB adapter persists data and clears only its own key prefix", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const { IndexedDBStorageAdapter } = await import("/src/platform/storage/storage-adapter.ts");
    const adapter = new IndexedDBStorageAdapter({
      databaseName: `araz-duo-e2e-${crypto.randomUUID()}`,
    });
    await adapter.setItem("araz-duo:session:chess", "saved-state");
    await adapter.setItem("another-app:settings", "keep-this");
    const saved = await adapter.getItem("araz-duo:session:chess");
    await adapter.clear("araz-duo:");
    const removed = await adapter.getItem("araz-duo:session:chess");
    const preserved = await adapter.getItem("another-app:settings");
    adapter.close();
    return { saved, removed, preserved };
  });
  expect(result).toEqual({ saved: "saved-state", removed: null, preserved: "keep-this" });
});
