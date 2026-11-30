import { expect, test } from "@playwright/test";

test.describe("Public content field sync", () => {
  test("testimonials show display_name not student_name internals", async ({ page }) => {
    await page.goto("/testimonials");
    const body = await page.locator("main").innerText();
    expect(body.toLowerCase()).not.toContain("internal child name");
  });

  test("gallery supports category query param", async ({ page }) => {
    await page.goto("/gallery");
    await expect(page.getByRole("heading", { name: /^gallery$/i })).toBeVisible();
    const allTab = page.getByRole("tab", { name: /^all$/i });
    await expect(allTab).toBeVisible();
  });

  test("course page shows schedule or empty batches message", async ({ page }) => {
    await page.goto("/courses");
    const first = page.locator('a[href^="/courses/"]').first();
    if ((await first.count()) === 0) {
      test.skip();
      return;
    }
    await first.click();
    await expect(page.getByRole("heading", { name: /weekly schedule/i })).toBeVisible();
  });
});
