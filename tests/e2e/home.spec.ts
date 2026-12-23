import { expect,test } from "@playwright/test";
test("landing page exposes the game packs and language switch",async({page})=>{
  await page.goto("/");
  await expect(page).toHaveTitle(/ARAZ DUO/);
  await expect(page.getByRole("heading",{name:/good times/i})).toBeVisible();
  await expect(page.getByRole("link",{name:/Backgammon/i})).toBeVisible();
  await page.getByRole("button",{name:/فارسی/i}).click();
  await expect(page.locator("main")).toHaveAttribute("dir","rtl");
  await expect(page.getByRole("link",{name:/تخته‌نرد/i})).toBeVisible();
});

test("launches the first playable Reflex game",async({page})=>{
  await page.goto("/");
  await page.getByRole("link",{name:/Reaction Duel/i}).click();
  await expect(page.getByRole("heading",{level:1,name:/Reaction Duel/i})).toBeVisible();
  await page.getByRole("link",{name:/Play now/i}).click();
  await expect(page.getByRole("heading",{level:1,name:/Reaction Duel/i})).toBeVisible();
  await page.getByRole("button",{name:/Start game/i}).click();
  await expect(page.getByRole("button",{name:/Wait for green/i})).toBeVisible();
});


test("launches Speed Click and starts a timed round",async({page})=>{
  await page.goto("/");
  await page.getByRole("link",{name:/Speed Click/i}).click();
  await expect(page.getByRole("heading",{level:1,name:/Speed Click/i})).toBeVisible();
  await page.getByRole("link",{name:/Play now/i}).click();
  await page.getByRole("button",{name:/Start game/i}).click();
  await page.getByRole("button",{name:/Start round/i}).click();
  await expect(page.getByRole("button",{name:/Click fast/i})).toBeVisible();
});
