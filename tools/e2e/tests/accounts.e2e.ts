// SYNWAVE-STUDIO - browser tests: first user, signing in, users and roles, two-step verification, backup and restore.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { startStack, totp, type Stack } from "../stack";

test.describe.configure({ mode: "serial" });

let stack: Stack;
let page: Page;
const failures: string[] = [];
// Made for the run: nothing here is a real password.
const PASSWORD = `Run-${randomUUID()}-phrase`;
const NEW_PASSWORD = `${PASSWORD}-changed`;

test.beforeAll(async ({ browser }) => {
  stack = await startStack();
  page = await browser.newPage({ baseURL: stack.url, locale: "en-US" });
  page.on("pageerror", (error) => failures.push(String(error)));
});

test.afterAll(async () => {
  await page?.close();
  await stack?.stop();
});

test.afterEach(() => {
  expect(failures).toEqual([]);
});

const area = (name: string) => page.locator(`nav button[data-area="${name}"]`).click();
const user = (name: string) => page.locator(`li[data-user="${name}"]`);
const security = () => page.getByTestId("security");

async function withToken(token: string) {
  await page.locator('input[name="token"]').fill(token);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

async function signIn(name: string, password: string) {
  const byPassword = page.locator('input[name="by-password"]');
  await byPassword.check();
  await page.locator('input[name="user"]').fill(name);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

async function signOut() {
  await page.getByTestId("sign-out").click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
}

async function addUser(name: string, role: string) {
  const form = page.getByTestId("new-user");
  await form.locator('input[name="name"]').fill(name);
  await form.locator('select[name="role"]').selectOption(role);
  await form.locator('input[name="password"]').fill(PASSWORD);
  await form.getByRole("button", { name: "Create" }).click();
  await expect(user(name)).toBeVisible();
}

test("a wrong token is refused with words", async () => {
  await page.goto("/");
  await withToken("not-a-token-of-this-server");
  await expect(page.getByRole("alert")).toHaveText("The token was not accepted.");
});

test("a token of the security file makes the first users", async () => {
  await withToken(stack.adminToken);
  await expect(page.getByTestId("user")).toContainText("setup");
  await expect(page.getByTestId("connection")).toContainText("Live");
  await area("security");
  await expect(page.getByTestId("account-token")).toBeVisible();
  await addUser("boss", "administrator");
  await addUser("oper", "operator");
  await addUser("view", "viewer");
  await signOut();
});

test("a user signs in with a password, and a wrong one says so", async () => {
  await signIn("boss", `${PASSWORD}-wrong`);
  await expect(page.getByRole("alert")).toHaveText("Wrong user name or password.");
  await signIn("boss", PASSWORD);
  await expect(page.getByTestId("user")).toContainText("boss (Administrator)");
  await expect(page.getByTestId("transmitter")).toContainText("Stopped");
  await expect(page.getByTestId("health")).toHaveText("Online");
  await area("security");
  await expect(user("oper")).toBeVisible();
  await expect(page.getByTestId("audit")).toContainText("boss");
});

test("each role is offered only what it may do", async () => {
  await user("view").getByRole("combobox").selectOption("operator");
  await expect(user("view").getByRole("combobox")).toHaveValue("operator");
  await user("view").getByRole("combobox").selectOption("viewer");
  await expect(user("view").getByRole("combobox")).toHaveValue("viewer");
  await signOut();

  await signIn("view", PASSWORD);
  await expect(page.getByTestId("user")).toContainText("view (Viewer)");
  await expect(page.getByTestId("rf-mute")).toHaveCount(0);
  await area("security");
  await expect(security().getByRole("heading", { name: "Users" })).toHaveCount(0);
  await expect(page.getByTestId("audit")).toHaveCount(0);
  await area("maintenance");
  await expect(page.getByText(/Only .*administrator.* can update the programs/)).toBeVisible();
  await signOut();

  await signIn("oper", PASSWORD);
  await page.locator('button[data-action="mute"]').click();
  await page.locator('button[data-action="mute-confirm"]').click();
  await expect(page.getByText("Mute requested. Check the RF condition.")).toBeVisible();
  await expect(page.getByTestId("rf")).toContainText("Muted");
});

test("the own password can be changed", async () => {
  await area("security");
  const form = security().locator("form", { has: page.getByRole("button", { name: "Change password" }) }).first();
  await form.getByLabel("Current password").fill(PASSWORD);
  await form.getByLabel("New password").fill(NEW_PASSWORD);
  await form.getByRole("button", { name: "Change password" }).click();
  await expect(security().getByText("Done.")).toBeVisible();
  await signOut();
  await signIn("oper", NEW_PASSWORD);
  await expect(page.getByTestId("user")).toContainText("oper");
  await signOut();
});

test("two-step verification is switched on with a QR code, takes a recovery code once and is switched off", async () => {
  await signIn("view", PASSWORD);
  await area("security");
  await security().getByLabel("Current password").last().fill(PASSWORD);
  await security().getByRole("button", { name: "Switch on" }).click();
  const secret = (await page.getByTestId("secret").innerText()).replace(/\s/g, "");
  await expect(security().locator("form svg")).toBeVisible();
  await security().locator('input[name="code"]').fill(totp(secret));
  await security().getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByTestId("two-factor")).toContainText("on");
  await expect(security().getByRole("button", { name: "Switch off" })).toBeVisible();
  const codes = page.getByTestId("recovery-codes").locator("code");
  await expect(codes.first()).toBeVisible();
  const issued = await codes.allInnerTexts();
  // The codes and the rest of the page fit a phone.
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 360, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.setViewportSize(size);
  await signOut();

  await signIn("view", PASSWORD);
  await expect(page.locator('input[name="code"]')).toBeVisible();
  // A code is used once: the one of the next half minute, which the server also takes.
  await page.locator('input[name="code"]').fill(totp(secret, 1));
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByTestId("user")).toContainText("view");
  await signOut();

  // A recovery code stands in for the application, one time only.
  const withCode = async (value: string) => {
    await signIn("view", PASSWORD);
    await page.locator('input[name="code"]').fill(value);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
  };
  await withCode(issued[0]!);
  await area("security");
  await expect(page.getByTestId("recovery-left")).toContainText(String(issued.length - 1));
  await signOut();
  await withCode(issued[0]!);
  await expect(page.getByRole("alert")).toBeVisible();
  await page.locator('input[name="code"]').fill(issued[1]!);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await area("security");
  await security().getByLabel("Current password").last().fill(PASSWORD);
  await security().getByRole("button", { name: "Switch off" }).click();
  await expect(security().getByRole("button", { name: "Switch on" })).toBeVisible();
  await signOut();
});

test("a disabled user cannot sign in, and a deleted one is gone", async () => {
  await signIn("boss", PASSWORD);
  await area("security");
  await user("view").locator('[data-action="user-toggle"]').click();
  await expect(user("view").getByRole("button", { name: "Enable" })).toBeVisible();
  await signOut();
  await signIn("view", PASSWORD);
  await expect(page.getByRole("alert")).toBeVisible();
  await signIn("boss", PASSWORD);
  await area("security");
  await user("view").locator('[data-action="user-toggle"]').click();
  await expect(user("view").getByRole("button", { name: "Disable" })).toBeVisible();
});

test("a backup is downloaded and restored", async () => {
  await area("maintenance");
  const backup = page.getByTestId("backup");
  await backup.locator('input[name="passphrase"]').fill(PASSWORD);
  const [download] = await Promise.all([page.waitForEvent("download"), backup.locator('[data-action="backup-create"]').click()]);
  const content = await readFile(await download.path());
  await expect(backup.getByText("Done.")).toBeVisible();

  await area("security");
  await user("oper").locator('[data-action="user-delete"]').click();
  await user("oper").locator('[data-action="user-delete-confirm"]').click();
  await expect(user("oper")).toHaveCount(0);

  await area("maintenance");
  await backup.locator('input[name="passphrase"]').fill(PASSWORD);
  await backup.locator('input[name="backup"]').setInputFiles({ name: download.suggestedFilename(), mimeType: "application/json", buffer: content });
  await backup.locator('[data-action="backup-restore"]').click();
  await backup.locator('[data-action="backup-restore-confirm"]').click();
  // Restoring ends every session.
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await signIn("boss", PASSWORD);
  await area("security");
  await expect(user("oper")).toBeVisible();
});

test("the browser remembers a user only when asked, until signing out", async () => {
  await signOut();
  await page.locator('input[name="remember"]').check();
  await signIn("boss", PASSWORD);
  await expect(page.getByTestId("user")).toContainText("boss");
  await page.reload();
  await expect(page.getByTestId("user")).toContainText("boss");
  await signOut();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});
