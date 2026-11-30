import { expect, test } from "@playwright/test";

test.describe("Enquiry form", () => {
  test("submits against a mocked API with consent_given", async ({ page }) => {
    let enquiryPosted = false;
    let postedBody: Record<string, unknown> = {};

    await page.route("**/v1/auth/csrf/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ detail: "ok" }),
        headers: {
          "Set-Cookie": "csrftoken=test-csrf-token; Path=/",
        },
      });
    });

    await page.route("**/v1/communications/enquiries/**", async (route) => {
      if (route.request().method() === "POST") {
        enquiryPosted = true;
        postedBody = (route.request().postDataJSON() || {}) as Record<string, unknown>;
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            student_name: "Test Student",
            phone: "+919876543210",
          }),
        });
        return;
      }
      await route.fallback();
    });

    await page.goto("/admissions#enquiry");
    await expect(page.getByRole("heading", { name: /enquiry/i })).toBeVisible();

    await page.getByLabel(/student name/i).fill("Test Student");
    await page.getByLabel(/^phone/i).fill("+919876543210");
    await page.getByLabel(/parent \/ guardian name/i).fill("Test Parent");
    await page.getByRole("checkbox", { name: /privacy policy/i }).check();

    await page.getByRole("button", { name: /submit enquiry/i }).click();

    await expect(page.getByRole("status")).toContainText(/thank you|received/i);
    expect(enquiryPosted).toBe(true);
    expect(postedBody?.consent_given).toBe(true);
  });
});
