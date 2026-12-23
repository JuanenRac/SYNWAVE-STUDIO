// SYNWAVE-STUDIO - browser tests: the programme area, with a timetable saved through the server, on a phone in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { startStack, type Stack } from "../stack";

const LANGUAGES = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];
const PASSWORD = `Run-${randomUUID()}-phrase`;

let stack: Stack;
test.beforeAll(async ({ playwright }) => {
  stack = await startStack();
  const admin = await playwright.request.newContext({ baseURL: stack.url, extraHTTPHeaders: { authorization: `Bearer ${stack.adminToken}` } });
  expect((await admin.post("/api/admin/users", { data: { name: "planner", password: PASSWORD, role: "engineer" } })).status()).toBe(200);
  await admin.dispose();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("a timetable is edited, saved and shown on a narrow phone in every language", async ({ browser }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, locale: "en-US" });
  const page = await context.newPage();
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(String(error)));
  await page.goto(stack.url);
  await page.locator('input[name="by-password"]').check();
  await page.locator('input[name="user"]').fill("planner");
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('form.login button[type="submit"]').click();
  await page.locator('nav button[data-area="programme"]').click();

  const editor = page.getByTestId("editor");
  await editor.locator('input[name="defaults-service_label"]').fill("My station");
  await editor.locator('button[data-action="add-weekly"]').click();
  const entry = editor.locator("fieldset[data-entry]").first();
  await entry.locator('input[name="name"]').fill("A-long-name-of-a-programme-without-any-space-in-it");
  await entry.locator('input[name="start"]').fill("00:00");
  await entry.locator('input[name="end"]').fill("24:00");
  await entry.locator('input[name="day-6"]').check();
  await entry.locator('input[name="day-7"]').check();
  await entry.locator('input[name="w0-dls"]').fill("Alldayandallnightwithoutanyspaceatalltoseethatitwraps");
  await editor.locator('button[data-action="save"]').click();
  await expect(page.getByTestId("in-force")).toContainText("My station");

  const override = page.getByTestId("override");
  await override.locator('input[name="override-radiotext"]').fill("By hand");
  await override.locator('button[data-action="override"]').click();
  await expect(page.getByTestId("override-active")).toBeVisible();

  for (const language of LANGUAGES) {
    await page.locator('select[name="language"]').selectOption(language);
    await expect(page.getByTestId("week")).toBeVisible();
    const wider = await page.evaluate(() => {
      if (document.documentElement.scrollWidth <= 320) return "";
      const out = [...document.querySelectorAll("body *")].filter((element) => element.getBoundingClientRect().right > 320.5);
      return out.slice(0, 4).map((element) => element.outerHTML.slice(0, 100)).join(" | ");
    });
    expect(wider, language).toBe("");
  }
  await expect(page.getByTestId("transmitter")).not.toContainText("Transmitting");
  expect(failures).toEqual([]);
  await context.close();
});
