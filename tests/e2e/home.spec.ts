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

test("IndexedDB adapter isolates ARAZ DUO keys and supports persistence",async({page})=>{
  await page.goto("/");
  const result=await page.evaluate(async()=>{
    const {IndexedDBStorageAdapter}=await import("/src/platform/storage/storage-adapter.ts");
    const adapter=new IndexedDBStorageAdapter({databaseName:`araz-duo-e2e-${crypto.randomUUID()}`,namespace:"araz-duo:"});
    await adapter.setItem("araz-duo:session:chess","saved-state");
    await adapter.setItem("another-app:settings","keep-this");
    const saved=await adapter.getItem("araz-duo:session:chess");
    await adapter.clear();
    const removed=await adapter.getItem("araz-duo:session:chess");
    const preserved=await adapter.getItem("another-app:settings");
    adapter.close();
    return {saved,removed,preserved};
  });
  expect(result).toEqual({saved:"saved-state",removed:null,preserved:"keep-this"});
});
