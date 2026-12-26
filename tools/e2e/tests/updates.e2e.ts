// SYNWAVE-STUDIO - browser tests: updating from a signed package, on the simulated machine of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { startStack, type Stack } from "../stack";

let stack: Stack;
test.beforeAll(async () => {
  stack = await startStack();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("a signed package is checked, installed only after confirming, and can be undone", async ({ page }) => {
  await page.goto(stack.url);
  await page.locator('input[name="by-token"]').check();
  await page.locator('input[name="token"]').fill(stack.adminToken);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.locator('nav button[data-area="maintenance"]').click();
  const updates = page.getByTestId("updates");
  await expect(updates.getByText("The update is only rehearsed: nothing on the disk changes.")).toBeVisible();

  // A server that asks twice answers with a second question; an older one does it at once.
  const confirmAgain = async (done: import("@playwright/test").Locator) => {
    const again = updates.locator('[data-action="update-again"]');
    await expect(again.or(done).first()).toBeVisible();
    if (await again.isVisible()) await again.click();
  };

  const choose = async (version: string, signature?: string) => {
    const made = stack.signedPackage(version);
    await updates.locator('input[name="package"]').setInputFiles({ name: made.name, mimeType: "application/gzip", buffer: made.archive });
    await updates.locator('input[name="signature"]').setInputFiles({ name: `${made.name}.sig`, mimeType: "text/plain", buffer: Buffer.from(signature ?? made.signature) });
    await updates.getByRole("button", { name: "Upload and check" }).click();
  };
  await choose("9.0.0", "0".repeat(128));
  await expect(updates.getByRole("alert")).toHaveText("The signature is not valid for this package.");

  for (const version of ["9.0.0", "9.0.1"]) {
    await choose(version);
    await expect(updates.getByTestId("update-plan")).toContainText(version);
    await updates.locator('[data-action="update-install"]').click();
    await updates.locator('[data-action="update-install-confirm"]').click();
    await confirmAgain(updates.getByTestId("update-report").filter({ hasText: version }));
    await expect(updates.getByTestId("update-report")).toContainText(version);
  }
  const studio = updates.locator('li[data-component="studio"]');
  await expect(studio).toContainText("9.0.1");
  await studio.locator('[data-action="update-restore"]').click();
  await studio.locator('[data-action="update-restore-confirm"]').click();
  await confirmAgain(studio.filter({ hasText: "9.0.0" }));
  await expect(studio).toContainText("9.0.0");
});
