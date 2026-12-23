import { expect, test } from "@playwright/test";

async function installCleanBackgammonContext(page: import("@playwright/test").Page) {
  await page.addInitScript(async () => {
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

    if (!sessionStorage.getItem("__backgammon_database_cleared")) {
      await new Promise<void>((resolve) => {
        const request = indexedDB.deleteDatabase("araz-duo");
        request.onsuccess = () => resolve();
        request.onerror = () => resolve();
        request.onblocked = () => resolve();
      });
      sessionStorage.setItem("__backgammon_database_cleared", "1");
    }

    let diceCall = 0;
    const deterministicValues = [0, 1, 0, 1, 0, 1, 0, 1];
    Object.defineProperty(crypto, "getRandomValues", {
      configurable: true,
      value: (array: Uint32Array) => {
        array[0] = deterministicValues[diceCall % deterministicValues.length]!;
        diceCall += 1;
        return array;
      },
    });
  });
}

test("Backgammon plays a legal opening move and restores the saved match", async ({ page }) => {
  await installCleanBackgammonContext(page);
  await page.goto("/#/play/backgammon");

  await expect(page.getByRole("heading", { name: "Backgammon" })).toBeVisible();
  const names = page.getByRole("textbox", { name: "Player name" });
  await expect(names).toHaveCount(2);
  await expect(names.first()).toBeEnabled();
  await names.nth(0).fill("Mina");
  await names.nth(1).fill("Arman");

  await page.getByRole("button", { name: "Start match" }).click();
  const openingRoll = page.getByRole("button", { name: "Roll to decide who starts" });
  await expect(openingRoll).toBeVisible();
  await openingRoll.click();
  await expect(page.locator(".backgammon-dice-panel").or(page.getByRole("button", { name: "Roll dice" }))).toBeVisible();

  const legalSources = page.locator('.backgammon-point[aria-disabled="false"]');
  await expect(legalSources.first()).toBeVisible();
  await legalSources.first().click();
  await expect(page.locator(".backgammon-point.is-selected")).toHaveCount(1);

  const firstDestination = page.locator(".backgammon-point.is-target").first();
  await expect(firstDestination).toBeVisible();
  await firstDestination.click();
  const moveChoices = page.locator(".backgammon-move-list button");
  if (await moveChoices.count()) await moveChoices.first().click();
  await expect(page.locator(".backgammon-point.is-selected")).toHaveCount(0);

  await expect.poll(async () => page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .get("araz-duo:session:backgammon");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return typeof value === "string" && value.includes('"status":"playing"');
  })).toBe(true);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Backgammon" })).toBeVisible();
  await expect(page.locator(".backgammon-board")).toBeVisible();
  await expect(page.locator(".backgammon-dice-panel").or(page.getByRole("button", { name: "Roll dice" }))).toBeVisible();
  await expect(page.locator(".backgammon-player-strip").getByText("Mina", { exact: true })).toBeVisible();
  await expect(page.locator(".backgammon-player-strip").getByText("Arman", { exact: true })).toBeVisible();

  // Simulate recovery from a previous LocalStorage fallback after IndexedDB becomes available again.
  await page.evaluate(async () => {
    const key = "araz-duo:session:backgammon";
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const raw = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (typeof raw !== "string") throw new Error("Expected the IndexedDB session to exist before fallback simulation.");
    localStorage.setItem(key, raw);
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction("key-value", "readwrite");
      transaction.objectStore("key-value").delete(key);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    database.close();
  });

  await page.reload();
  await expect(page.getByRole("heading", { name: "Backgammon" })).toBeVisible();
  await expect(page.locator(".backgammon-dice-panel").or(page.getByRole("button", { name: "Roll dice" }))).toBeVisible();
  await expect(page.locator(".backgammon-player-strip").getByText("Mina", { exact: true })).toBeVisible();
  await expect(page.locator(".backgammon-player-strip").getByText("Arman", { exact: true })).toBeVisible();
  await expect.poll(async () => page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .get("araz-duo:session:backgammon");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return typeof value === "string" && value.includes('"status":"playing"');
  })).toBe(true);
  const fallbackWasMigratedWithoutChangingTheSnapshot = await page.evaluate(async () => {
    const key = "araz-duo:session:backgammon";
    const fallbackRaw = localStorage.getItem(key);
    if (!fallbackRaw) return false;
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const indexedRaw = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();
    if (typeof indexedRaw !== "string") return false;
    const fallback = JSON.parse(fallbackRaw) as { data?: { snapshot?: unknown } };
    const indexed = JSON.parse(indexedRaw) as { data?: { snapshot?: unknown } };
    return JSON.stringify(fallback.data?.snapshot) === JSON.stringify(indexed.data?.snapshot);
  });
  expect(fallbackWasMigratedWithoutChangingTheSnapshot).toBe(true);

  const hasHorizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("Backgammon themes are independent and the board supports Persian RTL", async ({ page }) => {
  await installCleanBackgammonContext(page);
  await page.goto("/#/play/backgammon");

  await expect(page.getByRole("heading", { name: "Backgammon" })).toBeVisible();
  await page.getByText("Board appearance", { exact: true }).click();
  const boardTheme = page.locator(".backgammon-theme-grid select").first();
  await expect(boardTheme).toBeEnabled();
  await boardTheme.selectOption("white-marble");
  await expect.poll(async () => page.locator(".backgammon-page").evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--board-surface").trim(),
  )).toBe("#d9d6cf");

  await page.getByRole("button", { name: "فارسی" }).click();
  await expect(page.locator(".backgammon-page")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "تخته‌نرد" })).toBeVisible();
  await expect(page.getByText("ظاهر صفحه بازی", { exact: true })).toBeVisible();
});
