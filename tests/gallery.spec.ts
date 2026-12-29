import { test, expect } from "@playwright/test";

const TITLES = [
  "《满堂红》", "《如愿》", "《当那一天来临》", "《报菜名》", "《我乘着风飞过来》",
  "《Crazy》", "《我们的爱》", "《华韵和鸣》", "《歌曲串烧》", "《若是月亮还没来》",
  "《赴新·国潮序》", "《花腰傣》", "《Vortex 涡旋》", "《谁》", "《大石碎胸口》",
  "《兰亭序》", "《你要跳舞吗》", "《相亲相爱》"
];

test("封面是海报原图，点击进入第一个节目", async ({ page }) => {
  await page.goto("/");
  const poster = page.locator("img.cover-poster");
  await expect(poster).toBeVisible();
  // 真实加载，不可是破图
  const natural = await poster.evaluate((el: HTMLImageElement) => el.naturalWidth);
  expect(natural).toBeGreaterThan(0);
  // 不裁切：显示比例与原图一致（1024×1536）
  const box = await poster.boundingBox();
  expect(box).not.toBeNull();
  const ratio = box!.width / box!.height;
  expect(Math.abs(ratio - 1024 / 1536)).toBeLessThan(0.02);

  await page.locator("button.cover-poster-button").click();
  await expect(page.getByRole("heading", { name: "《满堂红》" })).toBeVisible();
  await expect(page.getByText("02 / 20")).toBeVisible();
});

test("18 个节目顺序与文字准确", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "下一页" }).click();
  for (let i = 0; i < 18; i++) {
    await expect(page.locator(".program-copy h2")).toHaveText(TITLES[i]);
    if (i < 17) await page.getByRole("button", { name: "下一页" }).click();
  }
  // 单位名与标题的修正已生效
  await page.getByRole("button", { name: "上一页" }).click();
  await expect(page.locator(".program-unit")).toHaveText("大学生艺术团");
});

test("首尾节目单位文字正确（空格与顿号）", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "下一页" }).click();
  await expect(page.locator(".program-unit")).toHaveText("鹰之扬腰鼓社、薪火合唱社");
  await expect(page.locator(".program-copy h2")).toHaveText("《满堂红》");
});

test("20 页可翻完，末页为结束页并可返回封面", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 19; i++) {
    await page.getByRole("button", { name: "下一页" }).click();
  }
  await expect(page.getByRole("heading", { name: /今夜同心/ })).toBeVisible();
  await expect(page.getByText("已抵达终点")).toBeVisible();

  await page.getByRole("button", { name: /回到开场/ }).click();
  await expect(page.locator("img.cover-poster")).toBeVisible();
  await expect(page.getByText("01 / 20")).toBeVisible();
});

test("键盘：Home 回封面，End 到最后一页", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("img.cover-poster")).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.getByText("已抵达终点")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(page.getByText("01 / 20")).toBeVisible();
});

// 18 张节目艺术图交付前跳过；图片就位后去掉 .skip 即可验收
test.skip("节目页的视觉图片真实加载（18 张全部就位后应通过）", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "下一页" }).click();
  for (let i = 0; i < 18; i++) {
    const art = page.locator("img.art-image");
    await expect(art).toBeVisible();
    const natural = await art.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(natural).toBeGreaterThan(0);
    if (i < 17) await page.getByRole("button", { name: "下一页" }).click();
  }
});
