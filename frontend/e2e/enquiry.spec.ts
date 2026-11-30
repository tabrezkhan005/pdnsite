import { expect, test } from "@playwright/test";

test.describe("Enquiry form", () => {
  test("submits against a mocked API", async ({ page }) => {
    let enquiryPosted = false;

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
    await page.getByLabel(/i have read the/i).check();

    await page.getByRole("button", { name: /submit enquiry|request demo/i }).click();

    await expect(page.getByRole("status")).toContainText(/thank you|received/i);
    expect(enquiryPosted).toBe(true);
  });
});
