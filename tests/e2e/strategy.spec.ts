import { expect, test, type Page } from "@playwright/test";

test("Tic Tac Toe restores a saved move after reload", async ({ page }) => {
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
    if (!sessionStorage.getItem("__strategy_database_cleared")) {
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.deleteDatabase("araz-duo");
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
        request.onblocked = () => resolve();
      });
      sessionStorage.setItem("__strategy_database_cleared", "1");
    }
  });

  await page.goto("/#/play/tic-tac-toe-pro");
  await expect(page.getByRole("heading", { name: /tic tac toe pro/i })).toBeVisible();
  await page.getByRole("button", { name: "Start game" }).click();
  const firstCell = page.getByRole("button", { name: "Cell 1" });
  await firstCell.click();
  await expect(firstCell).toContainText("×");
  await page.getByRole("button", { name: "Undo move" }).click();
  await expect(firstCell).toHaveText("");
  await firstCell.click();
  await expect(firstCell).toContainText("×");

  await expect.poll(async () => page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("araz-duo");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const value = await new Promise<unknown>((resolve, reject) => {
      const request = database.transaction("key-value", "readonly")
        .objectStore("key-value")
        .get("araz-duo:session:tic-tac-toe-pro");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return typeof value === "string" ? value : "";
  })).toContain('"status":"playing"');

  await page.reload();
  const restoredFirstCell = page.getByRole("button", { name: "Cell 1" });
  await expect(restoredFirstCell).toContainText("×");
  await page.getByRole("button", { name: "Undo move" }).click();
  await expect(restoredFirstCell).toHaveText("");
  await restoredFirstCell.click();
  await page.getByRole("button", { name: "Cell 4" }).click();
  await page.getByRole("button", { name: "Cell 2" }).click();
  await page.getByRole("button", { name: "Cell 5" }).click();
  await page.getByRole("button", { name: "Cell 3" }).click();
  await expect(page.getByRole("heading", { name: /player one wins/i })).toBeVisible();
  await page.getByRole("button", { name: "Undo move" }).click();
  await expect(page.getByRole("group", { name: /tic tac toe pro/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cell 3" })).toHaveText("");
});


test("all six strategy games launch and render their playable boards", async ({ page }) => {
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

  const games = [
    { id: "tic-tac-toe-pro", title: /tic tac toe pro/i, board: (page: Page) => page.getByRole("group", { name: /tic tac toe pro/i }) },
    { id: "connect-four", title: /connect four/i, board: (page: Page) => page.getByRole("group", { name: /connect four/i }) },
    { id: "dots-and-boxes", title: /dots & boxes/i, board: (page: Page) => page.getByRole("group", { name: /dots & boxes/i }) },
    { id: "reversi", title: /reversi/i, board: (page: Page) => page.getByRole("group", { name: /reversi/i }) },
    { id: "battleship", title: /battleship/i, board: (page: Page) => page.getByRole("group", { name: "Your fleet" }) },
    { id: "nim", title: /nim/i, board: (page: Page) => page.getByRole("button", { name: /take 1/i }).first() },
  ] as const;

  for (const game of games) {
    await page.goto(`/#/play/${game.id}`);
    await expect(page.getByRole("heading", { name: game.title })).toBeVisible();
    await expect(page.getByText("Example move")).toBeVisible();
    await page.getByRole("button", { name: "Start game" }).click();
    await expect(game.board(page)).toBeVisible();
    const unnamedButtons = await page.getByRole("button").evaluateAll((buttons) =>
      buttons.filter((button) => !(
        button.getAttribute("aria-label")?.trim() ||
        button.getAttribute("title")?.trim() ||
        button.textContent?.trim()
      )).length,
    );
    expect(unnamedButtons).toBe(0);

    if (game.id === "tic-tac-toe-pro") {
      const cell = page.getByRole("button", { name: "Cell 1" });
      await cell.click();
      await expect(cell).toContainText("×");
    } else if (game.id === "connect-four") {
      await page.getByRole("button", { name: /drop a piece in column 1/i }).click();
      await expect(page.locator(".connect-four-cell.disc-one")).toHaveCount(1);
    } else if (game.id === "dots-and-boxes") {
      await page.getByRole("button", { name: /draw edge 1, 1, horizontal/i }).click();
      await expect(page.locator(".dots-edge-hitbox.is-drawn")).toHaveCount(1);
    } else if (game.id === "reversi") {
      await page.locator(".reversi-cell.is-legal").first().click();
      await expect(page.locator(".reversi-disc")).toHaveCount(5);
    } else if (game.id === "battleship") {
      await page.locator(".battleship-cell.is-valid-placement").first().click();
      await expect(page.locator(".battleship-cell.is-ship")).toHaveCount(5);
    } else if (game.id === "nim") {
      await page.getByRole("button", { name: /take 1/i }).first().click();
      await expect(page.locator(".nim-token")).toHaveCount(11);
    }

    const hasHorizontalOverflow = await page.evaluate(() =>
      document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  }
});
