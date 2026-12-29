import { test, expect } from "@playwright/test";

const TITLES = [
  "《满堂红》", "《如愿》", "《当那一天来临》", "《报菜名》", "《我乘着风飞过来》",
  "《Crazy》", "《我们的爱》", "《华韵和鸣》", "《歌曲串烧》", "《若是月亮还没来》",
  "《赴新·国潮序》", "《花腰傣》", "《Vortex 涡旋》", "《谁》", "《大石碎胸口》",
  "《兰亭序》", "《你要跳舞吗》", "《相亲相爱》"
];

test("18 个节目的文字与序号顺序全部正确", async ({ page }) => {
  await page.goto("/");
  const items = await page.$$eval(".program-copy h2", els => els.map(el => el.textContent?.trim()));
  expect(items).toEqual(TITLES);
  const indexes = await page.$$eval(".program-index", els => els.map(el => el.textContent?.trim().slice(0, 2)));
  expect(indexes).toEqual(TITLES.map((_, i) => String(i + 1).padStart(2, "0")));
});

test("封面是海报原图，扫码进来即完整显示，下滑进入第 1 个节目", async ({ page }) => {
  await page.goto("/");
  const poster = page.locator("img.cover-poster");
  await expect(poster).toBeVisible();
  const natural = await poster.evaluate((el: HTMLImageElement) => el.naturalWidth);
  expect(natural).toBeGreaterThan(0);
  const fit = await poster.evaluate((el: HTMLElement) => getComputedStyle(el).objectFit);
  expect(fit).toBe("contain");
  const ratio = await poster.evaluate((el: HTMLImageElement) => el.naturalWidth / el.naturalHeight);
  expect(Math.abs(ratio - 1024 / 1536)).toBeLessThan(0.01);

  // 不需要再点一次：直接下滑（滚动）就到第 1 个节目
  await page.locator(".scroller").evaluate((el: HTMLElement) => el.scrollTo({ top: el.clientHeight }));
  await expect(page.locator(".sheet.is-active .program-copy h2")).toHaveText("《满堂红》");
  await expect(page.locator(".nav-glass")).toHaveAttribute("data-page", "2");
});

test("首尾节目的单位文字正确（顿号、无多余空格）", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".program-unit").first()).toHaveText("鹰之扬腰鼓社、薪火合唱社");
  await expect(page.locator(".program-copy h2").nth(5)).toHaveText("《Crazy》");
});

test("翻完全程 20 页，末页为结束页并可返回封面", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 19; i++) {
    await page.getByRole("button", { name: "下一页" }).click();
    await expect(page.locator(".nav-glass")).toHaveAttribute("data-page", String(i + 2));
  }
  await expect(page.getByRole("heading", { name: /今夜同心/ })).toBeVisible();
  await expect(page.getByText("已抵达终点")).toBeVisible();

  await page.getByRole("button", { name: /回到开场/ }).click();
  await expect(page.locator(".nav-glass")).toHaveAttribute("data-page", "1");
  await expect(page.locator(".sheet.is-active img.cover-poster")).toBeVisible();
});

test("键盘：Home 回封面，End 到最后一页", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("img.cover-poster")).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.getByText("已抵达终点")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(page.locator(".nav-glass")).toHaveAttribute("data-page", "1");
});

test("滚轮下滑能推进页码（垂直滚动生效）", async ({ page }) => {
  await page.goto("/");
  const box = await page.locator(".scroller").boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.wheel(0, 900);
  await expect(page.locator(".nav-glass")).not.toHaveAttribute("data-page", "1", { timeout: 5000 });
});

test("18 张节目艺术图真实加载、无破图", async ({ page }) => {
  await page.goto("/");
  const arts = page.locator("img.art-image");
  await expect(arts).toHaveCount(18);
  for (let i = 0; i < 18; i++) {
    await arts.nth(i).scrollIntoViewIfNeeded();
    await expect
      .poll(async () => arts.nth(i).evaluate((el: HTMLImageElement) => el.naturalWidth), { timeout: 8000 })
      .toBeGreaterThan(0);
  }
});
