import { expect, test } from "@playwright/test";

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

test("Who Knows Who keeps answers private until both players submit", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /explore the collection/i }).click();
  await page.getByRole("textbox", { name: /search the collection/i }).fill("Who Knows Who");
  await page.locator('a[href="#/games/who-knows-who"]').click();
  await page.getByRole("link", { name: /play now/i }).click();
  await page.getByRole("button", { name: /start five rounds/i }).click();

  await expect(page.getByText("Prompt", { exact: true })).toBeVisible();
  await page.getByRole("textbox").fill("Tea");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByRole("heading", { name: /pass the device/i })).toBeVisible();
  await expect(page.getByText("Tea", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /edit my answer/i }).click();
  await page.getByRole("textbox").fill("Coffee");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("textbox").fill("coffee");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByRole("heading", { name: /round reveal/i })).toBeVisible();
  await expect(page.getByText("Coffee", { exact: true })).toBeVisible();
  await expect(page.getByText("coffee", { exact: true })).toBeVisible();
  await expect(page.getByText(/correct prediction/i)).toBeVisible();
});

test("Word Battle alternates turns and rejects a repeated word", async ({ page }) => {
  await page.goto("/#/play/word-battle");
  await page.getByRole("button", { name: /start round/i }).click();
  await page.getByPlaceholder(/enter one word/i).fill("cat");
  await page.getByPlaceholder(/enter one word/i).press("Enter");
  await expect(page.locator(".social-player-badge")).toContainText("Turn: Player 2");
  await page.getByPlaceholder(/enter one word/i).fill("CAT");
  await page.getByRole("button", { name: /submit word/i }).click();
  await expect(page.getByRole("heading", { name: /player 1/i })).toBeVisible();
  await expect(page.getByText(/already been used/i)).toBeVisible();
});


test("Word Battle exposes difficulty and timer configuration", async ({ page }) => {
  await page.goto("/#/play/word-battle");
  await page.getByLabel(/word difficulty/i).selectOption("hard");
  await page.getByLabel(/turn timer/i).selectOption("10");
  await page.getByRole("button", { name: /start round/i }).click();
  await expect(page.getByRole("heading", { name: /10 seconds/i })).toBeVisible();
});

test("Guess the Picture reveals staged hints and alternates the guesser", async ({ page }) => {
  await page.goto("/#/play/guess-the-picture");
  await page.getByRole("button", { name: /start game/i }).click();
  await expect(page.getByRole("img")).toBeVisible();
  await page.getByRole("button", { name: /reveal hint/i }).click();
  await expect(page.locator("ol li")).toHaveCount(1);
  await page.getByRole("button", { name: /skip riddle/i }).click();
  await page.getByRole("button", { name: /next riddle/i }).click();
  await expect(page.locator(".social-player-badge")).toContainText("Guesser: Player 2");
});

test("Two Truths and a Lie hides author input until the guesser takes over", async ({ page }) => {
  await page.goto("/#/play/two-truths-one-lie");
  await page.getByRole("button", { name: /start five rounds/i }).click();
  const inputs = page.getByRole("textbox");
  await inputs.nth(0).fill("I like tea");
  await inputs.nth(1).fill("I can speak three languages");
  await inputs.nth(2).fill("I have visited the moon");
  await page.getByLabel("Optional explanation").fill("The third statement is invented.");
  await page.getByRole("radio").nth(2).check();
  await page.getByRole("button", { name: /submit private statements/i }).click();
  await expect(page.getByText("I like tea")).toHaveCount(0);
  await page.getByRole("button", { name: /show statements/i }).click();
  await expect(page.getByRole("radio")).toHaveCount(3);
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: /lock in guess/i }).click();
  await expect(page.getByText("The third statement is invented.", { exact: true })).toBeVisible();
});

test("Our Memories keeps custom entries editable and local", async ({ page }) => {
  await page.goto("/#/play/our-memories");
  await page.getByLabel(/memory title/i).fill("A shared afternoon");
  await page.getByLabel(/memory details/i).fill("We explored the old town together.");
  await page.getByRole("button", { name: /save memory/i }).click();
  await expect(page.getByRole("heading", { name: "A shared afternoon" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("araz-duo:our-memories:v1"))).toContain("A shared afternoon");
  await page.getByRole("button", { name: /edit/i }).click();
  await page.getByLabel(/memory title/i).fill("A memorable afternoon");
  await page.getByRole("button", { name: /update memory/i }).click();
  await expect(page.getByRole("heading", { name: "A memorable afternoon" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /export json/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("araz-duo-memories.json");
  await page.getByRole("button", { name: /play this memory/i }).click();
  await page.getByRole("textbox").nth(2).fill("The red bicycle");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByText("The red bicycle", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("textbox").nth(2).fill("A red bicycle");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByText("The red bicycle", { exact: true })).toBeVisible();
});

test("Truth or Dare alternates players and lets them skip", async ({ page }) => {
  await page.goto("/#/play/truth-or-dare");
  await page.getByRole("button", { name: /^light$/i }).click();
  await page.getByRole("button", { name: /start game/i }).click();
  await page.getByRole("button", { name: /^truth$/i }).click();
  await page.getByRole("button", { name: /completed/i }).click();
  await expect(page.locator(".social-game-topline")).toContainText("Turn: Player 2");
  await page.getByRole("button", { name: /^dare$/i }).click();
  await page.getByRole("button", { name: /^skip$/i }).click();
  await expect(page.locator(".social-game-topline")).toContainText("Turn: Player 1");
});

test("How Well Do You Know Me keeps the answer private and awards a match", async ({ page }) => {
  await page.goto("/#/play/how-well-do-you-know-me");
  await page.getByRole("button", { name: /start five rounds/i }).click();
  await page.getByRole("textbox").fill("Tea");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByText("Tea")).toHaveCount(0);
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("textbox").fill("tea");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByText(/correct prediction/i)).toBeVisible();
});

test("Couple Quiz filters themed prompts before a private round", async ({ page }) => {
  await page.goto("/#/play/couple-quiz");
  await page.getByRole("button", { name: /^travel$/i }).click();
  await page.getByRole("button", { name: /start quiz/i }).click();
  await expect(page.getByText(/for a holiday, would i prefer nature or a city/i)).toBeVisible();
  await page.getByRole("textbox").fill("Nature");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByRole("heading", { name: /pass the device to the next player/i })).toBeVisible();
});


test("Couple Quiz supports a no-score conversation round", async ({ page }) => {
  await page.goto("/#/play/couple-quiz");
  await page.getByRole("button", { name: /no-score conversation/i }).click();
  await page.getByRole("button", { name: /^travel$/i }).click();
  await page.getByRole("button", { name: /start quiz/i }).click();
  await page.getByRole("textbox").fill("Nature");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("textbox").fill("Nature");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByText(/your answers matched/i)).toBeVisible();
  await expect(page.getByText(/player 2: 1/i)).toHaveCount(0);
});

test("Relationship Challenges shows a shared completion criterion", async ({ page }) => {
  await page.goto("/#/play/relationship-challenges");
  await page.getByRole("button", { name: /start five challenges/i }).click();
  await expect(page.getByText(/completion criteria/i)).toBeVisible();
  await page.getByRole("button", { name: /completed together/i }).click();
  await expect(page.getByText(/challenge 2 \/ 5/i)).toBeVisible();
});

test("Would You Rather privately compares both players' choices", async ({ page }) => {
  await page.goto("/#/play/would-you-rather");
  await page.getByRole("button", { name: /start game/i }).click();
  const options = page.locator(".social-game-actions").first().getByRole("button");
  await options.first().click();
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.locator(".social-game-actions").first().getByRole("button").first().click();
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByRole("status").filter({ hasText: /you both chose the same option/i })).toBeVisible();
});

test("This or That compares two private preference choices", async ({ page }) => {
  await page.goto("/#/play/this-or-that");
  await page.getByRole("button", { name: /start game/i }).click();
  await page.locator(".social-game-actions").first().getByRole("button").first().click();
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.locator(".social-game-actions").first().getByRole("button").last().click();
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByRole("status").filter({ hasText: /you chose differently|you both chose the same option/i })).toBeVisible();
});

test("Deep Questions filters by intensity and keeps answers private", async ({ page }) => {
  await page.goto("/#/play/deep-questions");
  await page.getByRole("button", { name: /^deep$/i }).click();
  await page.getByRole("button", { name: /start game/i }).click();
  await expect(page.getByText("DEEP", { exact: true })).toBeVisible();
  await page.getByRole("textbox").fill("A thoughtful answer");
  await page.getByRole("button", { name: /submit private answer/i }).click();
  await expect(page.getByText("A thoughtful answer")).toHaveCount(0);
  await page.getByRole("button", { name: /continue/i }).click();
  await expect(page.getByRole("textbox")).toBeVisible();
});

test("Persian social game pages render with RTL direction and localized controls", async ({ page }) => {
  await page.addInitScript(() => {
    const current = JSON.parse(localStorage.getItem("araz-duo:settings") ?? "{}");
    current.data = { ...(current.data ?? {}), locale: "fa" };
    current.schemaVersion = 2;
    localStorage.setItem("araz-duo:settings", JSON.stringify(current));
  });
  await page.goto("/#/play/truth-or-dare");
  await expect(page.locator(".app")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "حقیقت یا جرئت" })).toBeVisible();
  await expect(page.getByRole("button", { name: "شروع بازی" })).toBeVisible();
});
