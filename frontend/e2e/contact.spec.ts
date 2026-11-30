import { expect, test } from "@playwright/test";

test.describe("Contact form", () => {
  test("submits with consent_given against mocked API", async ({ page }) => {
    let postedBody: Record<string, unknown> = {};

    await page.route("**/v1/auth/csrf/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ detail: "ok" }),
        headers: { "Set-Cookie": "csrftoken=test-csrf-token; Path=/" },
      });
    });

    await page.route("**/v1/communications/contact/**", async (route) => {
      if (route.request().method() === "POST") {
        postedBody = (route.request().postDataJSON() || {}) as Record<string, unknown>;
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({ name: "Parent", email: "p@example.com" }),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto("/contact");
    await page.getByLabel(/^name/i).fill("Parent Example");
    await page.getByLabel(/^email/i).fill("parent@example.com");
    await page.getByLabel(/^subject/i).fill("Question");
    await page.getByLabel(/^message/i).fill("Hello from the contact form test.");
    await page.getByRole("checkbox", { name: /privacy policy/i }).check();
    await page.getByRole("button", { name: /send message/i }).click();

    await expect(page.getByRole("status")).toContainText(/message sent|thank you/i);
    expect(postedBody?.consent_given).toBe(true);
  });
});
