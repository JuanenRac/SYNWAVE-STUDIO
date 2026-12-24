// SYNWAVE-STUDIO - browser tests: arm, activate and stop through the real server, with a stand-in for the simulated
// supervisor on a local socket. Everything is simulated: nothing is transmitted.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomUUID()}-phrase`;

/** Starts disarmed, takes each order as asked and keeps it. */
function supervisor(orders: string[]): Server {
  let state = "DISARMED_READY";
  const line = () => {
    const onAir = state === "TX_ACTIVE";
    return `${JSON.stringify({
      v: 1, status: "completed", state, rf_requested: onAir || state === "ARMED_MUTED", fault: "",
      command_mute: !onAir, rf_permit: onAir || state === "ARMED_MUTED", rf_silent: !onAir, blockers: "", simulated: true,
      level_ceiling_dbm: 0, // Nothing is armed without a ceiling of the output level.
    })}\n`;
  };
  return createServer((client) => {
    client.on("error", () => {});
    client.once("data", (chunk) => {
      const order = (JSON.parse(chunk.toString()) as { action?: string }).action ?? "state";
      if (order === "state") return void client.end(line());
      orders.push(order);
      if (order === "mute") {
        state = "DISARMED_READY";
        return void client.end('{"v":1,"status":"completed","reason":"RF reads muted"}\n');
      }
      if (order === "arm") {
        state = "ARMED_MUTED";
        return void client.end('{"v":1,"status":"completed","reason":"armed","arm_id":1,"expires_in_ms":45000}\n');
      }
      state = "TX_ACTIVE";
      client.end('{"v":1,"status":"completed","reason":"on air"}\n');
    });
  });
}

let stack: Stack;
let stand: Server;
let folder: string;
const orders: string[] = [];
test.beforeAll(async ({ playwright }) => {
  folder = mkdtempSync(join(tmpdir(), "syn-"));
  const socket = process.platform === "win32" ? `\\\\.\\pipe\\${folder.replaceAll(/[\\:]/g, "-")}` : join(folder, "s.sock");
  stand = supervisor(orders);
  await new Promise<void>((done) => stand.listen(socket, done));
  stack = await startStack({ SYNWAVE_BACKEND: "supervisor", SYNWAVE_SUPERVISOR_SOCKET: socket, SYNWAVE_ARM_ENABLED: "1" });
  const admin = await playwright.request.newContext({ baseURL: stack.url, extraHTTPHeaders: { authorization: `Bearer ${stack.adminToken}` } });
  expect((await admin.post("/api/admin/users", { data: { name: "onair", password: PASSWORD, role: "operator" } })).status()).toBe(200);
  await admin.dispose();
});
test.afterAll(async () => {
  await stack?.stop();
  stand?.close();
  rmSync(folder, { recursive: true, force: true });
});

test("arm, read the summary, activate and stop, each confirmed by a reading", async ({ page }) => {
  await page.goto(stack.url);
  await page.locator('input[name="by-password"]').check();
  await page.locator('input[name="user"]').fill("onair");
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('form.login button[type="submit"]').click();
  await page.locator('nav button[data-area="rf"]').click();

  await page.locator('button[data-action="arm"]').click();
  expect(orders).toEqual([]);
  await page.locator('button[data-action="arm-confirm"]').click();
  await expect(page.getByTestId("arm-summary")).toContainText("Dummy load");
  await expect(page.getByTestId("order")).toHaveAttribute("data-status", "CONFIRMED");

  await page.locator('button[data-action="activate"]').click();
  await page.locator('button[data-action="activate-confirm"]').click();
  await expect(page.getByTestId("unit")).toContainText("TX_ACTIVE");
  await expect(page.getByTestId("order")).toHaveAttribute("data-status", "CONFIRMED");

  await page.locator('header button[data-action="stop"]').click();
  await expect(page.getByTestId("unit")).toContainText("DISARMED_READY");
  await expect(page.getByTestId("mute-state")).toHaveAttribute("data-mute", "CONFIRMED");
  expect(orders.filter((order) => order !== "mute")).toEqual(["arm", "activate"]);
});
