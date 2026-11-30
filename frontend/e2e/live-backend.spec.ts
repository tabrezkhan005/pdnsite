import { execFileSync } from "node:child_process";
import path from "node:path";
import { expect, test } from "@playwright/test";

const REPO_ROOT = path.resolve(__dirname, "..", "..");

function countEnquiriesByPhone(phone: string): number {
  const code = (
    "from apps.communications.models import AdmissionEnquiry; "
    + `print(AdmissionEnquiry.objects.filter(phone=${JSON.stringify(phone)}).count())`
  );
  const out = execFileSync(
    "docker",
    [
      "compose",
      "exec",
      "-T",
      "-e",
      "IP_HASH_KEY=docker-compose-ip-hash-key-not-secret-key",
      "backend",
      "python",
      "manage.py",
      "shell",
      "-c",
      code,
    ],
    { cwd: REPO_ROOT, encoding: "utf8" },
  );
  const lines = out
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const last = lines[lines.length - 1];
  return Number.parseInt(last, 10);
}

test.describe("Live Docker backend", () => {
  test("enquiry creates a real AdmissionEnquiry row", async ({ page }) => {
    test.setTimeout(120_000);
    const phone = `+9198${String(Date.now()).slice(-8)}`;

    await page.goto("/admissions#enquiry");
    await page.getByLabel(/student name/i).fill("Live E2E Student");
    await page.getByLabel(/^phone/i).fill(phone);
    await page.getByLabel(/parent \/ guardian name/i).fill("Live E2E Parent");
    await page.getByRole("checkbox", { name: /privacy policy/i }).check();
    await page.getByRole("button", { name: /submit enquiry/i }).click();
    await expect(page.getByRole("status")).toContainText(/thank you|received/i);

    const count = countEnquiriesByPhone(phone);
    expect(count).toBe(1);
  });
});
