import { expect, test, type Page } from "@playwright/test";

async function openPlayableGame(page: Page, gameId: string, gameName: string) {
  await page.goto("/");
  const main = page.locator("main");
  if (await main.getAttribute("dir") === "rtl") {
    await page.getByRole("button", { name: /english/i }).click();
    await expect(main).toHaveAttribute("dir", "ltr");
  }
  await page.getByRole("link", { name: /explore the collection/i }).click();
  await page.getByRole("textbox", { name: /search the collection/i }).fill(gameName);
  await expect(page.locator(".result-count")).toContainText("1");
  await page.locator(`a[href="#/games/${gameId}"]`).click();
  await expect(main.locator("h1")).toBeVisible();
  await page.locator(`a[href="#/play/${gameId}"]`).click();
}

async function readStoredSession(page: Page, key: string): Promise<unknown> {
  return page.evaluate(async (storageKey) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo", 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<unknown>((resolve, reject) => {
        const transaction = database.transaction("key-value", "readonly");
        const request = transaction.objectStore("key-value").get(storageKey);
        request.onsuccess = () => resolve(request.result ?? null);
        request.onerror = () => reject(request.error);
      });
    } finally {
      database.close();
    }
  }, key);
}

test("restores a saved game session after a browser reload", async ({ page }) => {
  await openPlayableGame(page, "color-rush", "Color Rush");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /start round/i }).click();

  const choices = page.getByRole("group", { name: /choose the matching color/i });
  await expect(choices).toBeVisible();
  await choices.getByRole("button").first().click();

  await expect.poll(async () => {
    const raw = await readStoredSession(page, "araz-duo:session:color-rush");
    if (typeof raw !== "string") return null;
    try {
      const envelope = JSON.parse(raw) as { data?: { snapshot?: { status?: string; currentPlayerId?: string | null } } };
      return envelope.data?.snapshot?.status === "playing" && envelope.data.snapshot.currentPlayerId
        ? "saved"
        : null;
    } catch {
      return null;
    }
  }).toBe("saved");

  await page.reload();
  await expect(page.getByRole("status").filter({ hasText: /saved game was restored/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /start round/i })).toBeVisible();
});
