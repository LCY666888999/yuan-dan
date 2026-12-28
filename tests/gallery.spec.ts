import { test, expect } from "@playwright/test";

test("cover opens the first program", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "元旦迎新晚会" })).toBeVisible();
  await page.getByRole("button", { name: /开启数字画廊/ }).click();
  await expect(page.getByRole("heading", { name: "《满堂红》" })).toBeVisible();
  await expect(page.getByText("02 / 20")).toBeVisible();
});

test("next-page navigation reaches the finale", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 19; i++) {
    await page.getByRole("button", { name: "下一页" }).click();
  }
  await expect(page.getByRole("heading", { name: /今夜同心/ })).toBeVisible();
  await expect(page.getByText("已抵达终点")).toBeVisible();
});
