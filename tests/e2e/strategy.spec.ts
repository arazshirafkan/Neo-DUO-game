import { expect, test } from "@playwright/test";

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
  await expect(page.getByRole("button", { name: "Cell 1" })).toContainText("×");
});
