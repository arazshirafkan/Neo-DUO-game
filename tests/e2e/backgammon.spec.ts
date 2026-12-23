import { expect, test } from "@playwright/test";

async function installBackgammonContext(page: import("@playwright/test").Page) {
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

    // Force the storage fallback only on the second load in the persistence test.
    if (sessionStorage.getItem("__force_indexeddb_failure") === "1") {
      Object.defineProperty(indexedDB, "open", {
        configurable: true,
        value: () => {
          throw new DOMException("IndexedDB is unavailable in this test pass.", "InvalidStateError");
        },
      });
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

test("Backgammon plays a legal move, restores IndexedDB state, and falls back to LocalStorage", async ({ page }) => {
  page.on("console", (message) => {
    if (message.type() === "warning" || message.type() === "error") {
      console.log(`BROWSER ${message.type()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => console.log(`BROWSER PAGE ERROR: ${error.message}`));
  await installBackgammonContext(page);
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
      request.onblocked = () => reject(new Error("IndexedDB open was blocked."));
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
  const playerStrip = page.locator(".backgammon-player-strip");
  await expect(playerStrip.getByText("Mina", { exact: true })).toBeVisible();
  await expect(playerStrip.getByText("Arman", { exact: true })).toBeVisible();

  // Save the active snapshot to LocalStorage, then simulate a browser where IndexedDB is denied.
  const fallbackSnapshot = await page.evaluate(async () => {
    const key = "araz-duo:session:backgammon";
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("IndexedDB open was blocked."));
    });
    const raw = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (typeof raw !== "string") {
      database.close();
      throw new Error("Expected the saved IndexedDB session to exist.");
    }
    const envelope = JSON.parse(raw) as { schemaVersion?: unknown; data?: { snapshot?: Record<string, unknown> } };
    const snapshot = envelope.data?.snapshot;
    const state = snapshot?.["state"] as Record<string, unknown> | null | undefined;
    localStorage.setItem(key, raw);
    sessionStorage.setItem("__force_indexeddb_failure", "1");
    database.close();
    return {
      schemaVersion: envelope.schemaVersion,
      gameId: snapshot?.["gameId"],
      status: snapshot?.["status"],
      players: snapshot?.["players"],
      currentPlayerId: snapshot?.["currentPlayerId"],
      turnNumber: snapshot?.["turnNumber"],
      state: state ? {
        phase: state["phase"],
        turnEnded: state["turnEnded"],
        remainingDice: state["remainingDice"],
        lastRoll: state["lastRoll"],
        openingPlayerId: state["openingPlayerId"],
      } : null,
      undoHistoryLength: Array.isArray(snapshot?.["undoHistory"]) ? snapshot["undoHistory"].length : null,
    };
  });
  console.log("Backgammon fallback snapshot:", JSON.stringify(fallbackSnapshot));

  await page.reload();
  await expect(page.getByRole("heading", { name: "Backgammon" })).toBeVisible();
  await expect(page.locator(".backgammon-board")).toBeVisible();
  await expect(page.locator(".backgammon-dice-panel").or(page.getByRole("button", { name: "Roll dice" }))).toBeVisible();
  await expect(playerStrip.getByText("Mina", { exact: true })).toBeVisible();
  await expect(playerStrip.getByText("Arman", { exact: true })).toBeVisible();
  await expect(page.getByText("Game progress could not be saved in this browser.")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => {
    const raw = localStorage.getItem("araz-duo:session:backgammon");
    return typeof raw === "string" && raw.includes('"status":"playing"');
  })).toBe(true);

  const hasHorizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("Backgammon themes are independent and the board supports Persian RTL", async ({ page }) => {
  await installBackgammonContext(page);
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
