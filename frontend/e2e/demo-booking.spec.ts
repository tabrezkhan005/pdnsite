import { expect, test } from "@playwright/test";

test.describe("Demo booking form", () => {
  test("submits request with consent against mocked API", async ({ page }) => {
    let postedBody: Record<string, unknown> = {};

    await page.route("**/v1/auth/csrf/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ detail: "ok" }),
        headers: { "Set-Cookie": "csrftoken=test-csrf-token; Path=/" },
      });
    });

    await page.route("**/v1/communications/demo-bookings/**", async (route) => {
      if (route.request().method() === "POST") {
        postedBody = (route.request().postDataJSON() || {}) as Record<string, unknown>;
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({ id: "00000000-0000-0000-0000-000000000099", status: "REQUESTED" }),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto("/demo");
    await expect(page.getByRole("heading", { name: /demo class/i })).toBeVisible();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 7);
    const iso = tomorrow.toISOString().slice(0, 10);

    await page.getByLabel(/student name/i).fill("Demo Student");
    await page.getByLabel(/^phone/i).fill("+919811122233");
    await page.getByLabel(/^course/i).selectOption({ index: 1 });
    await page.getByLabel(/preferred date/i).fill(iso);
    await page.getByLabel(/time band/i).selectOption("EVENING");
    await page.getByRole("checkbox", { name: /privacy policy/i }).check();
    await page.getByRole("button", { name: /request demo class/i }).click();

    await expect(page.getByRole("status")).toContainText(/request|not a confirmed/i);
    expect(postedBody?.consent_given).toBe(true);
    expect(postedBody?.preferred_time_band).toBe("EVENING");
  });
});
