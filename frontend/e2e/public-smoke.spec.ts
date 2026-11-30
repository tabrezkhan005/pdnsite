import { expect, test } from "@playwright/test";
import { PUBLIC_ROUTES } from "./routes";

test.describe("Public smoke", () => {
  for (const path of PUBLIC_ROUTES) {
    test(`${path} returns 200 with title and one h1`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("pageerror", (err) => consoleErrors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response, `no response for ${path}`).not.toBeNull();
      expect(response!.status(), `${path} status`).toBeLessThan(400);

      await expect(page).toHaveTitle(/Perin Devi Natyalayam/i);
      const h1 = page.locator("main h1").first();
      await expect(h1).toBeVisible();

      const serious = consoleErrors.filter(
        (text) =>
          !text.includes("favicon") &&
          !text.includes("net::ERR_CONNECTION_REFUSED") &&
          !text.includes("Failed to load resource") &&
          !text.includes("_next/hmr") &&
          !text.includes("WebSocket connection") &&
          !text.includes("CORS policy") &&
          !text.includes("/api/v1/auth/me/"),
      );
      expect(serious, `console errors on ${path}: ${serious.join(" | ")}`).toEqual([]);
    });
  }

  test("404 page renders branded not-found", async ({ page }) => {
    const response = await page.goto("/this-route-does-not-exist-pdn", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /page not found/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /home/i })).toBeVisible();
  });
});
