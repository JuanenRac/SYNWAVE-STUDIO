// SYNWAVE-STUDIO - browser tests: the multiplex of the editor applied to the real DAB chain service and multiplexer of
// SYNWAVE-MUX through the server, a refusal and the way back. Simulation, no RF. Runs when SYNWAVE_MUX_DIR (the checkout)
// and SYNWAVE_MUXD (the built program) are set.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startStack, type Stack } from "../stack";

const mux = process.env.SYNWAVE_MUX_DIR ?? "";
const muxd = process.env.SYNWAVE_MUXD ?? "";
const PASSWORD = `Run-${randomUUID()}-phrase`;

test.skip(mux === "" || muxd === "", "SYNWAVE_MUX_DIR and SYNWAVE_MUXD are not set");

let stack: Stack;
let folder: string;
let chain: ChildProcess;
let example: string;

test.beforeAll(async ({ playwright }) => {
  folder = mkdtempSync(join(tmpdir(), "synwave-e2e-chain-"));
  example = readFileSync(join(mux, "docs", "examples", "multiplex.conf"), "utf8");
  writeFileSync(join(folder, "multiplex.conf"), example);
  writeFileSync(join(folder, "silent.mp2"), Buffer.alloc(144));
  writeFileSync(join(folder, "chain.conf"), [
    "multiplex_file = multiplex.conf", `mux_program = ${muxd}`, "data_dir = out", "statistics_interval_ms = 200",
    "apply_file = request.json", "source.5 = file:silent.mp2", "",
  ].join("\n"));
  chain = spawn("python3", [join(mux, "tools", "synwave_chain.py"), "--config", join(folder, "chain.conf")], { stdio: "inherit" });
  stack = await startStack({
    SYNWAVE_DAB_CHAIN_FILE: join(folder, "out", "statistics.json"), SYNWAVE_DAB_APPLY_FILE: join(folder, "request.json"),
  });
  const admin = await playwright.request.newContext({ baseURL: stack.url, extraHTTPHeaders: { authorization: `Bearer ${stack.adminToken}` } });
  expect((await admin.post("/api/admin/users", { data: { name: "builder", password: PASSWORD, role: "engineer" } })).status()).toBe(200);
  await admin.dispose();
});

test.afterAll(async () => {
  await stack?.stop();
  if (chain && chain.exitCode === null) {
    const ended = new Promise((done) => chain.once("exit", done));
    chain.kill("SIGTERM");
    await ended;
  }
  if (folder) rmSync(folder, { recursive: true, force: true });
});

test("a multiplex is applied from the editor, a refused one changes nothing and the way back works", async ({ page }) => {
  await page.goto(stack.url);
  await page.locator('input[name="by-password"]').check();
  await page.locator('input[name="user"]').fill("builder");
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('form.login button[type="submit"]').click();
  await page.locator('nav button[data-area="broadcast"]').click();
  const panel = page.getByTestId("apply-multiplex");
  const state = panel.getByTestId("apply-state");
  const open = (text: string) => page.locator('input[name="multiplex-file"]').setInputFiles({ name: "multiplex.conf", mimeType: "text/plain", buffer: Buffer.from(text) });
  const apply = async () => {
    await panel.locator('[data-action="apply-multiplex"]').click();
    await panel.locator('[data-action="multiplex-confirm"]').click();
  };
  await expect(state).toHaveAttribute("data-state", "idle");

  // Without sub-channel 5, which the settings of the chain name as a source: the editor allows it, the service does not.
  await open(example);
  await page.locator('[data-action="remove-sub"]').nth(1).click();
  await page.locator('[data-action="remove-service"]').nth(1).click();
  await apply();
  await expect(state).toHaveAttribute("data-state", "rejected", { timeout: 20_000 });
  await expect(panel.getByTestId("apply-detail")).toContainText("sub-channel 5");

  await open(example);
  await page.locator('input[name="ensemble-label"]').fill("SYNWAVE Two");
  await apply();
  await expect(state).toHaveAttribute("data-state", "applied", { timeout: 30_000 });
  const chainLabel = async () => {
    await page.locator('nav button[data-area="dab"]').click();
    await expect(page.getByText("SYNWAVE Two").first()).toBeVisible();
    await page.locator('nav button[data-area="broadcast"]').click();
  };
  await chainLabel();

  await panel.locator('[data-action="revert-multiplex"]').click();
  await panel.locator('[data-action="multiplex-confirm"]').click();
  await expect(state).toHaveAttribute("data-state", "applied", { timeout: 30_000 });
  await page.locator('nav button[data-area="dab"]').click();
  await expect(page.getByText("SYNWAVE Lab").first()).toBeVisible();
});
