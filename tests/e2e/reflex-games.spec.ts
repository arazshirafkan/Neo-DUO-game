import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { locale: "en", theme: "system", soundEnabled: true, motion: "system", favoriteGameIds: [], onboardingCompleted: true },
    }));
  });
});

test("Reaction Duel completes five reaction attempts for each player", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#/play/reaction-duel");
  await page.getByRole("button", { name: "Start game" }).click();
  const pad = page.locator(".reaction-pad");

  for (let attempt = 0; attempt < 10; attempt += 1) {
    await expect(pad).toHaveAttribute("aria-label", /wait for green/i);
    await page.clock.fastForward(3_100);
    await expect(pad).toHaveAttribute("aria-label", /tap now/i);
    await pad.click();
  }

  await expect(page.locator(".reaction-result")).toBeVisible();
  await expect(page.getByRole("heading", { name: /wins|draw/i })).toBeVisible();
});

test("Speed Click records three timed rounds for each player", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#/play/speed-click");
  await page.getByRole("button", { name: "Start game" }).click();
  const startRound = page.getByRole("button", { name: "Start round" });
  const clickPad = page.getByRole("button", { name: /click fast/i });

  for (let round = 0; round < 6; round += 1) {
    await startRound.click();
    await expect(clickPad).toBeVisible();
    for (let click = 0; click < 12; click += 1) await clickPad.click();
    await page.clock.fastForward(10_100);
    if (round < 5) await expect(startRound).toBeVisible();
  }

  await expect(page.locator(".reaction-result")).toBeVisible();
  await expect(page.getByRole("heading", { name: /wins|draw/i })).toBeVisible();
});

test("Color Rush completes five color challenges for each player", async ({ page }) => {
  await page.goto("/#/play/color-rush");
  await page.getByRole("button", { name: "Start game" }).click();
  const startRound = page.getByRole("button", { name: "Start round" });

  for (let round = 0; round < 10; round += 1) {
    await startRound.click();
    const target = await page.locator(".color-target strong").innerText();
    await page.getByRole("button", { name: target, exact: true }).click();
    if (round < 9) await expect(startRound).toBeVisible();
  }

  await expect(page.locator(".reaction-result")).toBeVisible();
});

test("Quick Math Duel completes five arithmetic rounds for each player", async ({ page }) => {
  await page.goto("/#/play/quick-math-duel");
  await page.getByRole("button", { name: "Start game" }).click();
  const startRound = page.getByRole("button", { name: "Start round" });

  for (let round = 0; round < 10; round += 1) {
    await startRound.click();
    const prompt = await page.locator(".timed-challenge-prompt").innerText();
    const match = prompt.match(/(\d+)\s*([+−×])\s*(\d+)\s*=/);
    if (!match) throw new Error(`Unexpected arithmetic prompt: ${prompt}`);
    const first = Number(match[1]);
    const second = Number(match[3]);
    const answer = match[2] === "+" ? first + second : match[2] === "−" ? first - second : first * second;
    await page.getByRole("button", { name: String(answer), exact: true }).click();
    if (round < 9) await expect(startRound).toBeVisible();
  }

  await expect(page.locator(".reaction-result")).toBeVisible();
});

test("Pattern Race completes five sequence rounds for each player", async ({ page }) => {
  await page.goto("/#/play/pattern-race");
  await page.getByRole("button", { name: "Start game" }).click();
  const startRound = page.getByRole("button", { name: "Start round" });

  for (let round = 0; round < 10; round += 1) {
    await startRound.click();
    const prompt = await page.locator(".timed-challenge-prompt").innerText();
    const [a, b, c, , e] = prompt.trim().split(/\s+/).slice(0, 5);
    let answerGlyph: string;
    if (a === c && b !== a && a === e) answerGlyph = b!;
    else if (a === b && c !== a && a === e) answerGlyph = a!;
    else if (a !== b && a === prompt.trim().split(/\s+/)[3] && b === e) answerGlyph = c!;
    else throw new Error(`Unrecognized pattern: ${prompt}`);

    const options = page.locator(".timed-option");
    let selected = false;
    for (let index = 0; index < await options.count(); index += 1) {
      if ((await options.nth(index).innerText()).trim() === answerGlyph) {
        await options.nth(index).click();
        selected = true;
        break;
      }
    }
    if (!selected) throw new Error(`Correct pattern option ${answerGlyph} was not rendered.`);
    if (round < 9) await expect(startRound).toBeVisible();
  }

  await expect(page.locator(".reaction-result")).toBeVisible();
});

test("Memory Flash completes all three sequence levels for both players", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#/play/memory-flash");
  await page.getByRole("button", { name: "Start game" }).click();
  const startRound = page.getByRole("button", { name: "Start round" });
  const sequenceLengths = [3, 3, 4, 4, 5, 5];
  const labels: Record<string, string> = {
    "●": "Circle",
    "■": "Square",
    "▲": "Triangle",
    "◆": "Diamond",
  };

  for (let round = 0; round < sequenceLengths.length; round += 1) {
    await expect(page.locator(".current-turn strong")).toHaveText(round % 2 === 0 ? "Player one" : "Player two");
    await startRound.click();
    const sequence: string[] = [];
    const shownSymbol = page.locator(".memory-symbol-stage .memory-symbol");
    for (let index = 0; index < sequenceLengths[round]!; index += 1) {
      await expect(shownSymbol).toBeVisible();
      sequence.push((await shownSymbol.innerText()).trim());
      await page.clock.fastForward(660);
      if (index < sequenceLengths[round]! - 1) {
        await expect(page.locator(".memory-sequence-stage strong")).toHaveText(`${sequenceLengths[round]} / ${index + 2}`);
      }
    }
    await expect(page.locator(".memory-choice-grid")).toBeVisible();
    for (const symbol of sequence) {
      const label = labels[symbol];
      if (!label) throw new Error(`Unknown memory symbol: ${symbol}`);
      await page.getByRole("button", { name: label, exact: true }).click();
    }
    const playerAttempts = page.locator(".game-player-card").nth(round % 2).locator(".game-player-stats strong").nth(1);
    await expect(playerAttempts).toHaveText(`${Math.floor(round / 2) + 1}/3`);
    if (round < sequenceLengths.length - 1) await expect(startRound).toBeVisible();
  }

  await expect(page.locator(".reaction-result")).toBeVisible();
  await expect(page.getByRole("heading", { name: /wins|draw/i })).toBeVisible();
});
