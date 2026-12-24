import { expect, test } from "@playwright/test";

const shippedGameIds = [
  "reaction-duel",
  "speed-click",
  "color-rush",
  "memory-flash",
  "quick-math-duel",
  "pattern-race",
  "tic-tac-toe-pro",
  "connect-four",
  "dots-and-boxes",
  "reversi",
  "battleship",
  "nim",
  "who-knows-who",
  "truth-or-dare",
  "word-battle",
  "guess-the-picture",
  "two-truths-one-lie",
  "would-you-rather",
  "how-well-do-you-know-me",
  "our-memories",
  "couple-quiz",
  "this-or-that",
  "deep-questions",
  "relationship-challenges",
  "escape-together",
  "puzzle-partners",
  "twin-control",
  "shared-mission",
  "memory-partners",
  "drawing-duel",
  "rock-paper-scissors-arena",
  "lucky-battle",
  "crazy-choices",
  "random-challenge",
  "backgammon",
  "ludo",
  "chess",
] as const;

test("every catalogue entry marked playable has a working detail and play route", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Full catalogue route sweep runs once on desktop; other projects cover responsive smoke journeys.");
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });

  for (const gameId of shippedGameIds) {
    await page.goto(`/#/games/${gameId}`);
    await expect(page.locator("main h1"), `${gameId} detail page should render a heading`).toBeVisible();
    await expect(page.locator(`a[href="#/play/${gameId}"]`), `${gameId} should expose its play route`).toBeVisible();

    await page.goto(`/#/play/${gameId}`);
    await expect(page.locator("main h1"), `${gameId} play route should render a heading`).toBeVisible();
  }
});
