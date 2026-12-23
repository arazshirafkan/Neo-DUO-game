import { expect, test, type Locator, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("araz-duo:settings")) localStorage.setItem("araz-duo:settings", JSON.stringify({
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

async function openChess(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: /explore the collection/i }).click();
  const search = page.getByRole("textbox", { name: /search the collection/i });
  await search.fill("Chess");
  await expect(page.locator(".result-count")).toContainText("1");
  await page.locator('a[href="#/games/chess"]').click();
  await expect(page.locator("main h1")).toHaveText("Chess");
  await page.locator('a[href="#/play/chess"]').click();
  await page.getByRole("button", { name: /start game/i }).click();
  return page.getByRole("grid", { name: "Chess board" });
}

async function playMove(board: Locator, from: RegExp, to: RegExp) {
  await board.getByRole("gridcell", { name: from }).click();
  await board.getByRole("gridcell", { name: to }).click();
}

test("plays legal moves and restores the current chess position", async ({ page }) => {
  const board = await openChess(page);
  await playMove(board, /e2, White pawn/, /e4, Empty square/);
  await expect(board.getByRole("gridcell", { name: /e4, White pawn/ })).toBeVisible();
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");

  await playMove(board, /e7, Black pawn/, /e5, Empty square/);
  await playMove(board, /g1, White knight/, /f3, Empty square/);
  await expect(page.locator(".chess-history-list")).toContainText("Nf3");
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");

  await page.reload();
  const restoredBoard = page.getByRole("grid", { name: "Chess board" });
  await expect(restoredBoard.getByRole("gridcell", { name: /f3, White knight/ })).toBeVisible();
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");
  await expect(page.locator(".chess-history-list")).toContainText("e4");
  await expect(page.locator(".chess-history-list")).toContainText("e5");
});

test("supports drag-and-drop as a desktop enhancement", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.toLowerCase().includes("mobile"), "Touch devices use tap-to-move.");
  const board = await openChess(page);
  await board.getByRole("gridcell", { name: /e2, White pawn/ }).dragTo(
    board.getByRole("gridcell", { name: /e4, Empty square/ }),
  );
  await expect(board.getByRole("gridcell", { name: /e4, White pawn/ })).toBeVisible();
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");
});

test("supports keyboard-only selection and movement across the board", async ({ page }) => {
  const board = await openChess(page);
  const source = board.getByRole("gridcell", { name: /e2, White pawn/ });
  await source.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowUp");
  await expect(board.getByRole("gridcell", { name: /e3, Empty square/ })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(board.getByRole("gridcell", { name: /e4, Empty square/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(board.getByRole("gridcell", { name: /e4, White pawn/ })).toBeVisible();
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");
});

test("recognizes checkmate and reports the winning player", async ({ page }) => {
  const board = await openChess(page);
  await playMove(board, /f2, White pawn/, /f3, Empty square/);
  await playMove(board, /e7, Black pawn/, /e5, Empty square/);
  await playMove(board, /g2, White pawn/, /g4, Empty square/);
  await playMove(board, /d8, Black queen/, /h4, Empty square/);
  await expect(page.locator(".chess-result")).toContainText("Checkmate");
  await expect(page.locator(".chess-result")).toContainText("Player two · Black");
  await expect(page.getByRole("button", { name: /play again/i })).toBeVisible();
});

test("supports undo, theme persistence and Persian RTL without mirroring the board", async ({ page }) => {
  const board = await openChess(page);
  await playMove(board, /e2, White pawn/, /e4, Empty square/);
  await playMove(board, /e7, Black pawn/, /e5, Empty square/);
  await page.getByRole("button", { name: /undo move/i }).click();
  await expect(board.getByRole("gridcell", { name: /e7, Black pawn/ })).toBeVisible();
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");

  await board.getByRole("gridcell", { name: /a8, Black rook/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(board.getByRole("gridcell", { name: /b8, Black knight/ })).toBeFocused();
  await page.getByRole("button", { name: /flip board/i }).click();
  await expect(board.locator("button").first()).toHaveAttribute("aria-label", /h1, White rook/);
  await page.getByRole("button", { name: /flip board/i }).click();

  await page.getByLabel("Board surface").selectOption({ index: 1 });
  await page.locator(".chess-theme-grid select").nth(2).selectOption({ index: 1 });
  await page.getByRole("button", { name: /فارسی/i }).click();
  await expect(page.locator(".chess-page")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "شطرنج" })).toBeVisible();
  await expect(page.getByRole("grid", { name: "صفحه شطرنج" })).toHaveAttribute("dir", "ltr");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "شطرنج" })).toBeVisible();
  await expect(page.getByLabel("سطح تخته")).toHaveValue("royal-gold");
  await expect(page.locator(".chess-theme-grid select").nth(2)).toHaveValue("jade-coral");
});


test("imports a validated PGN after confirming replacement of the current game", async ({ page }) => {
  const board = await openChess(page);
  await playMove(board, /e2, White pawn/, /e4, Empty square/);
  await playMove(board, /e7, Black pawn/, /e5, Empty square/);

  await page.locator(".chess-notation > summary").click();
  await page.getByLabel("Load PGN").fill("1. d4 d5 2. c4 e6");
  await page.getByRole("button", { name: "Load PGN" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Loading this position replaces the current game.");
  await dialog.getByRole("button", { name: "Load PGN" }).click();

  await expect(board.getByRole("gridcell", { name: /d4, White pawn/ })).toBeVisible();
  await expect(board.getByRole("gridcell", { name: /d5, Black pawn/ })).toBeVisible();
  await expect(board.getByRole("gridcell", { name: /c4, White pawn/ })).toBeVisible();
  await expect(board.getByRole("gridcell", { name: /e6, Black pawn/ })).toBeVisible();
  await expect(page.locator(".chess-history-list")).toContainText("d4");
  await expect(page.locator(".chess-history-list")).toContainText("e6");

  await page.getByLabel("Load FEN").fill("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1");
  await page.getByRole("button", { name: "Load FEN" }).click();
  const fenDialog = page.getByRole("dialog");
  await expect(fenDialog).toContainText("Loading this position replaces the current game.");
  await fenDialog.getByRole("button", { name: "Load FEN" }).click();
  await expect(page.locator(".chess-turn-banner")).toContainText("Player two · Black");
  await expect(board.getByRole("gridcell", { name: /e7, Black pawn/ })).toBeVisible();
});
