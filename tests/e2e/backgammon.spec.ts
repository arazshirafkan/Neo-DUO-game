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


type PersistedBackgammonSnapshot = {
  readonly gameId: string;
  status: string;
  state: Record<string, unknown>;
  readonly players: readonly { readonly id: string; readonly name: string }[];
  currentPlayerId: string | null;
  turnNumber: number;
  revision: number;
  result: unknown;
  canUndo: boolean;
  undoHistory: unknown[];
};

async function readIndexedDbSnapshot(page: import("@playwright/test").Page): Promise<PersistedBackgammonSnapshot | null> {
  const raw = await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo", 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise<string | null>((resolve, reject) => {
      const transaction = database.transaction("key-value", "readonly");
      const request = transaction.objectStore("key-value").get("araz-duo:session:backgammon");
      request.onsuccess = () => resolve(typeof request.result === "string" ? request.result : null);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return value;
  });
  if (!raw) return null;
  const envelope = JSON.parse(raw) as { readonly data?: { readonly snapshot?: PersistedBackgammonSnapshot } };
  return envelope.data?.snapshot ?? null;
}

async function writeIndexedDbSnapshot(
  page: import("@playwright/test").Page,
  snapshot: PersistedBackgammonSnapshot,
) {
  await page.goto("/#/");
  await page.waitForTimeout(100);
  await page.evaluate(async (savedSnapshot) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo", 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction("key-value", "readwrite");
      transaction.objectStore("key-value").put(JSON.stringify({
        schemaVersion: 1,
        data: { snapshot: savedSnapshot, savedAt: Date.now() },
      }), "araz-duo:session:backgammon");
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    database.close();
  }, snapshot);
  await page.goto("/#/play/backgammon");
}

function makeMatchRecord(
  gameNumber: number,
  winnerId: string,
  points: number,
  scoreAfter: Readonly<Record<string, number>>,
  crawfordGame = false,
  multiplier = points === 2 ? 2 : 1,
): {
  readonly gameNumber: number;
  readonly winnerId: string;
  readonly points: number;
  readonly reason: string;
  readonly crawfordGame: boolean;
  readonly scoreAfter: Readonly<Record<string, number>>;
} {
  return {
    gameNumber,
    winnerId,
    points,
    reason: "bear-off:" + points + ":" + multiplier + "x",
    crawfordGame,
    scoreAfter,
  };
}

function configurePersistedMatch(
  snapshot: PersistedBackgammonSnapshot,
  options: { readonly scores: readonly [number, number]; readonly gameNumber: number; readonly crawfordPlayed: boolean; readonly crawfordActive: boolean; readonly history: readonly ReturnType<typeof makeMatchRecord>[]; readonly currentPlayerIndex: 0 | 1 },
): PersistedBackgammonSnapshot {
  const playerIds = snapshot.state["playerIds"] as readonly [string, string];
  snapshot.state["phase"] = "awaiting-roll";
  snapshot.state["lastRoll"] = null;
  snapshot.state["remainingDice"] = [];
  snapshot.state["turnEnded"] = false;
  snapshot.state["openingPlayerId"] = null;
  snapshot.state["doubleOfferById"] = null;
  snapshot.state["resignationWinnerId"] = null;
  snapshot.state["cubeValue"] = 1;
  snapshot.state["cubeOwnerId"] = null;
  snapshot.state["match"] = {
    target: 5,
    scores: { [playerIds[0]]: options.scores[0], [playerIds[1]]: options.scores[1] },
    gameNumber: options.gameNumber,
    crawfordPlayed: options.crawfordPlayed,
    crawfordActive: options.crawfordActive,
    legacyCompatibility: false,
    history: options.history,
  };
  snapshot.status = "playing";
  snapshot.result = null;
  snapshot.currentPlayerId = playerIds[options.currentPlayerIndex];
  snapshot.canUndo = false;
  snapshot.undoHistory = [];
  return snapshot;
}

test("selects and restores a configurable match target", async ({ page }) => {
  await installBackgammonContext(page);
  await page.goto("/#/play/backgammon");
  const names = page.getByRole("textbox", { name: "Player name" });
  await names.nth(0).fill("Mina");
  await names.nth(1).fill("Arman");
  await page.getByLabel("Play to").selectOption("7");
  await page.getByRole("button", { name: "Start match" }).click();

  await expect(page.locator(".backgammon-match-banner")).toContainText("Game 1");
  await expect(page.locator(".backgammon-match-banner")).toContainText("0 : 0 / 7");
  await expect.poll(async () => {
    const saved = await readIndexedDbSnapshot(page);
    const match = saved?.state["match"] as Record<string, unknown> | undefined;
    return match?.["target"] ?? null;
  }).toBe(7);

  await page.reload();
  await expect(page.locator(".backgammon-match-banner")).toContainText("0 : 0 / 7");
});

test("enforces Crawford and dead-cube restrictions after restoring a match", async ({ page }) => {
  test.setTimeout(30_000);
  await installBackgammonContext(page);
  await page.goto("/#/play/backgammon");
  await page.getByRole("button", { name: "Start match" }).click();
  await expect(page.locator(".backgammon-match-banner")).toBeVisible();

  const saved = await readIndexedDbSnapshot(page);
  expect(saved).not.toBeNull();
  const snapshot = saved!;
  const playerIds = snapshot.state["playerIds"] as readonly [string, string];
  const beforeCrawfordHistory = [
    makeMatchRecord(1, playerIds[0], 2, { [playerIds[0]]: 2, [playerIds[1]]: 0 }),
    makeMatchRecord(2, playerIds[0], 2, { [playerIds[0]]: 4, [playerIds[1]]: 0 }),
  ];
  configurePersistedMatch(snapshot, {
    scores: [4, 0],
    gameNumber: 3,
    crawfordPlayed: true,
    crawfordActive: true,
    history: beforeCrawfordHistory,
    currentPlayerIndex: 0,
  });
  await writeIndexedDbSnapshot(page, snapshot);
  await expect(page.locator(".backgammon-crawford-banner")).toBeVisible();
  await expect(page.getByRole("button", { name: "Offer double" })).toHaveCount(0);
  await expect(page.locator(".backgammon-match-banner")).toContainText("4 : 0 / 5");

  const postCrawfordHistory = [
    ...beforeCrawfordHistory,
    makeMatchRecord(3, playerIds[1], 1, { [playerIds[0]]: 4, [playerIds[1]]: 1 }, true),
  ];
  configurePersistedMatch(snapshot, {
    scores: [4, 1],
    gameNumber: 4,
    crawfordPlayed: true,
    crawfordActive: false,
    history: postCrawfordHistory,
    currentPlayerIndex: 0,
  });
  await writeIndexedDbSnapshot(page, snapshot);
  await expect(page.locator(".backgammon-crawford-banner")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Offer double" })).toHaveCount(0);

  snapshot.currentPlayerId = playerIds[1];
  await writeIndexedDbSnapshot(page, snapshot);
  await expect(page.getByRole("button", { name: "Offer double" })).toBeVisible();
});

test("Backgammon plays a legal move, restores IndexedDB state, and falls back to LocalStorage", async ({ page }) => {
  await installBackgammonContext(page);
  page.on("console", (message) => {
    if (message.type() === "warning" || message.type() === "error") {
      console.log("BROWSER", message.type().toUpperCase() + ":", message.text());
    }
  });
  page.on("dialog", (dialog) => { void dialog.accept(); });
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

  const readSavedSession = async () => page.evaluate(async () => {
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
    return typeof value === "string" ? value : null;
  });
  await expect.poll(readSavedSession).toContain('"status":"playing"');
  const savedSessionRaw = await readSavedSession();
  expect(savedSessionRaw).toContain('"status":"playing"');
  const beforeReloadTimeOrigin = await page.evaluate(() => performance.timeOrigin);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Backgammon" })).toBeVisible();
  await expect(page.locator(".backgammon-board")).toBeVisible();
  await expect(page.locator(".backgammon-dice-panel").or(page.getByRole("button", { name: "Roll dice" }))).toBeVisible();
  const playerStrip = page.locator(".backgammon-player-strip");
  await expect(playerStrip.getByText("Mina", { exact: true })).toBeVisible();
  await expect(playerStrip.getByText("Arman", { exact: true })).toBeVisible();
  const storageAfterIndexedDbRestore = await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("IndexedDB open was blocked."));
    });
    const keys = await new Promise<IDBValidKey[]>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .getAllKeys();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return {
      origin: location.origin,
      timeOrigin: performance.timeOrigin,
      databaseNames: await indexedDB.databases(),
      keys: keys.map(String),
      localStorageKeys: Object.keys(localStorage),
      sessionStorageKeys: Object.keys(sessionStorage),
    };
  });
  console.log("Backgammon storage after IndexedDB restore:", JSON.stringify(storageAfterIndexedDbRestore));
  expect(storageAfterIndexedDbRestore.timeOrigin).not.toBe(beforeReloadTimeOrigin);

  // Reuse the verified snapshot and simulate a browser where IndexedDB is denied.
  await page.evaluate((raw) => {
    localStorage.setItem("araz-duo:session:backgammon", raw);
    sessionStorage.setItem("__force_indexeddb_failure", "1");
  }, savedSessionRaw);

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
