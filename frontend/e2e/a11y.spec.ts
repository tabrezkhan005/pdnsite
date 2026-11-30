import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { A11Y_SAMPLE_ROUTES } from "./routes";

test.describe("axe accessibility", () => {
  for (const path of A11Y_SAMPLE_ROUTES) {
    test(`${path} has no serious or critical axe violations`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const serious = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );

      expect(
        serious,
        serious.map((v) => `${v.id}: ${v.help}`).join("\n"),
      ).toEqual([]);
    });
  }
});
