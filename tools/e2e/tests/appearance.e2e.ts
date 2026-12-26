// SYNWAVE-STUDIO - browser tests: themes, the eight languages and narrow windows.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { devices, expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { startStack, type Stack } from "../stack";

const themes = (JSON.parse(readFileSync(new URL("../../../src/themes.json", import.meta.url), "utf8")) as { themes: { id: string; tokens: { bg: string } }[] }).themes;
const LANGUAGES = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];
const AREAS = ["dashboard", "broadcast", "programme", "profiles", "validation", "rf", "analyzer", "pa", "sync", "power", "network", "alarms", "maintenance", "security"];
const PASSWORD = `Run-${randomUUID()}-phrase`;
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(", ")})`;

let stack: Stack;
test.beforeAll(async ({ playwright }) => {
  stack = await startStack();
  const request = await playwright.request.newContext({ baseURL: stack.url, extraHTTPHeaders: { authorization: `Bearer ${stack.adminToken}` } });
  // The longest name the server takes, to see that it does not push the page wider than the window.
  for (const [name, role] of [["boss", "administrator"], ["an-engineer-with-a-long-name.001", "engineer"]]) {
    expect((await request.post("/api/admin/users", { data: { name, password: PASSWORD, role } })).status()).toBe(200);
  }
  await request.dispose();
});
test.afterAll(async () => {
  await stack?.stop();
});

/** How many pixels the page is wider than the window, and the first elements that stick out. */
const overflow = (page: Page) => page.evaluate((width) => {
  if (document.documentElement.scrollWidth <= width) return "";
  const out = [...document.querySelectorAll("body *")].filter((element) => element.getBoundingClientRect().right > width + 0.5);
  return `${document.documentElement.scrollWidth - width}px: ${out.slice(0, 4).map((element) => element.outerHTML.slice(0, 100)).join(" | ")}`;
}, page.viewportSize()!.width);

test("every theme paints the page and the choice is kept", async ({ page }) => {
  await page.goto(stack.url);
  const picker = page.locator('select[name="theme"]');
  for (const theme of themes) {
    await picker.selectOption(theme.id);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme.id);
    await expect(page.locator("body")).toHaveCSS("background-color", rgb(theme.tokens.bg));
  }
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", themes.at(-1)!.id);
});

test("each of the eight languages is shown, said to the browser and kept", async ({ page }) => {
  await page.goto(stack.url);
  const picker = page.locator('select[name="language"]');
  const seen = new Set<string>();
  for (const language of LANGUAGES) {
    await picker.selectOption(language);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    seen.add(await page.locator("main").innerText());
  }
  expect(seen.size).toBe(LANGUAGES.length);
  await page.reload();
  await expect(picker).toHaveValue("pt");
});

test("the language of the browser is the one of a first visit", async ({ browser }) => {
  const context = await browser.newContext({ locale: "ja-JP" });
  const page = await context.newPage();
  await page.goto(stack.url);
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await context.close();
});

for (const [label, options] of [
  ["a narrow window", { viewport: { width: 640, height: 800 } }],
  ["a phone", { ...devices["Pixel 7"], defaultBrowserType: undefined }],
  ["the narrowest phone", { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }],
] as const) {
  test(`${label}: signing in and every area fit in all the languages`, async ({ browser }) => {
    test.setTimeout(360_000);
    // The instruments do not glide here: a machine without a graphics card draws every frame on its processor.
    const context = await browser.newContext({ ...options, locale: "en-US", reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(stack.url);
    for (const language of LANGUAGES) {
      await page.locator('select[name="language"]').selectOption(language);
      expect(await overflow(page), `signed out, ${language}`).toBe("");
    }
    await page.locator('input[name="user"]').fill("boss");
    await page.locator('input[name="password"]').fill(PASSWORD);
    await page.locator('form.login button[type="submit"]').click();
    await expect(page.getByTestId("connection")).toBeVisible();
    for (const language of LANGUAGES) {
      await page.locator('select[name="language"]').selectOption(language);
      for (const name of AREAS) {
        await page.locator(`nav button[data-area="${name}"]`).click();
        if (name === "security") await expect(page.getByTestId("audit")).toBeVisible();
        if (name === "maintenance") await expect(page.getByTestId("updates").locator("li").first()).toBeVisible();
        if (name === "dashboard") {
          await expect(page.getByTestId("chains")).toBeVisible();
          await expect(page.getByTestId("all-readings")).toBeVisible();
        }
        expect(await overflow(page), `${name}, ${language}`).toBe("");
      }
    }
    // The request to mute stays in reach wherever the page is scrolled to, and what stays in view leaves room for the page.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('button[data-action="mute"]')).toBeInViewport();
    await page.locator('button[data-action="mute"]').click();
    await expect(page.locator('button[data-action="mute-confirm"]')).toBeInViewport({ ratio: 1 });
    expect(await overflow(page), "mute confirmation").toBe("");
    const kept = await page.locator(options.viewport!.width <= 640 ? '[data-testid="rf-mute"]' : "header").boundingBox();
    expect(kept!.height, "what stays in view leaves room for the page").toBeLessThan(page.viewportSize()!.height / 2);
    await context.close();
  });
}
