// SYNWAVE-STUDIO - browser tests: status, a configuration transaction, a silence request, alarms, events and the clearing of a
// fault, on the simulated subsystem of the server. Faults are put in with the simulator route, which Studio itself never calls.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { startStack, type Stack } from "../stack";

test.describe.configure({ mode: "serial" });

let stack: Stack;
let page: Page;
let engineer: string;
const failures: string[] = [];
// Made for the run: nothing here is a real password.
const PASSWORD = `Run-${randomUUID()}-phrase`;

async function api(path: string, token: string | null, body: unknown) {
  const response = await fetch(`${stack.url}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token === null ? {} : { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
  expect(response.status, path).toBe(200);
  return ((await response.json()) as { data: Record<string, unknown> }).data;
}

const fault = (name: string, active: boolean) =>
  api("/api/v1/sim/faults", engineer, {
    command_id: randomUUID(), actor: "eng", target: "simulator", action: "sim.fault", timestamp_utc: new Date().toISOString(),
    parameters: { fault: name, active },
  });

test.beforeAll(async ({ browser }) => {
  stack = await startStack({ SYNWAVE_SIMULATOR_CONTROL: "1" });
  await api("/api/admin/users", stack.adminToken, { name: "eng", role: "engineer", password: PASSWORD });
  await api("/api/admin/users", stack.adminToken, { name: "tech", role: "service", password: PASSWORD });
  engineer = (await api("/api/auth/login", null, { user: "eng", password: PASSWORD })).token as string;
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
const step = (name: string) => page.locator(`button[data-step="${name}"]`).click();
const state = () => page.getByTestId("txn-state");

async function signIn(name: string) {
  await page.locator('input[name="by-password"]').check();
  await page.locator('input[name="user"]').fill(name);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByTestId("user")).toContainText(name);
}

async function propose(value: string) {
  await page.locator('input[name="setting-name"]').fill("test.level");
  await page.locator('input[name="setting-value"]').fill(value);
  await page.getByRole("button", { name: "Create", exact: true }).click();
  for (const [name, reached] of [["stage", "STAGED"], ["validate", "VALIDATED"], ["prepare", "PREPARED"]] as const) {
    await step(name);
    await expect(state()).toHaveAttribute("data-state", reached);
  }
}

test("the status of the station is shown", async () => {
  await page.goto("/");
  await signIn("eng");
  await expect(page.getByTestId("connection")).toContainText("Live");
  await expect(page.getByTestId("transmitter")).toContainText("Stopped");
  await expect(page.getByTestId("rf")).toContainText("Muted");
  await expect(page.getByTestId("health")).toHaveText("Online");
  await expect(page.locator("tbody tr", { hasText: "supply.rail_voltage#fpga" })).toContainText("12 V");
});

test("a configuration change goes through each step, and a blocked one is abandoned", async () => {
  await area("profiles");
  await propose("5");
  await step("commit");
  await step("confirm");
  await expect(state()).toHaveAttribute("data-state", "COMPLETE");
  await expect(page.locator("main dl").filter({ hasText: "test.level" }).first()).toContainText("5");

  await step("new");
  await propose("9");
  await fault("armed", true);
  await step("commit");
  await step("confirm");
  await expect(page.locator("main [role=alert] li")).toHaveCount(1);
  await expect(state()).toHaveAttribute("data-state", "PREPARED");
  await fault("armed", false);
  await step("abort");
  await expect(state()).toHaveAttribute("data-state", "ABORTED");
});

test("a fault is shown, silenced and acknowledged", async () => {
  await area("alarms");
  await fault("critical_fault", true);
  const alarm = page.locator("ul.alarms li", { hasText: "SIM_CRITICAL_FAULT" });
  await expect(alarm).toContainText("Latched");
  await expect(page.getByTestId("transmitter")).toContainText("Muted by a fault");
  await page.locator('button[data-action="mute"]').click();
  await page.locator('button[data-action="mute-confirm"]').click();
  await expect(page.getByTestId("mute-state")).toHaveAttribute("data-mute", "CONFIRMED");
  await alarm.locator('[data-action="acknowledge"]').click();
  await expect(alarm).toContainText("Acknowledged by eng");
  // An engineer may not clear it.
  await expect(alarm.locator('[data-action="clear-fault"]')).toHaveCount(0);
  await page.getByTestId("sign-out").click();
});

test("the technician clears it once the cause is gone, and the events tell it", async () => {
  await signIn("tech");
  await area("alarms");
  const alarm = page.locator("ul.alarms li", { hasText: "SIM_CRITICAL_FAULT" });
  const clear = async () => {
    await alarm.locator('[data-action="clear-fault"]').click();
    await alarm.locator('[data-action="clear-confirm"]').click();
  };
  await clear();
  await expect(page.locator("main [role=alert]").first()).toBeVisible();
  await expect(alarm.locator('[data-action="clear-fault"]')).toBeEnabled();
  await fault("critical_fault", false);
  await clear();
  await expect(alarm.locator('[data-action="clear-fault"]')).toHaveCount(0);
  await expect(page.getByTestId("transmitter")).toContainText("Stopped");
  await expect(page.locator("ul.events")).toContainText("FAULT_CLEARED");
  await expect(page.getByTestId("rf")).toContainText("Muted");
});
