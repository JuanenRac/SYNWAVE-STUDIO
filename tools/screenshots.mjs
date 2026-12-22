// =============================================================================
// SYNWAVE - tools/screenshots.mjs
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Takes the screenshots of the README in docs/screenshots: the built Studio
// against a built SYNWAVE-SERVER (SYNWAVE_SERVER_DIR) with its simulated
// subsystem and users made for this run only. Every value on screen is simulated.
// Needs Playwright with Chromium: see .github/workflows/screenshots.yml.
import { spawn } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const serverDir = resolve(process.env.SYNWAVE_SERVER_DIR || join(root, "..", "SYNWAVE-SERVER"));
const output = join(root, "docs", "screenshots");
const api = "http://127.0.0.1:8481";
const studio = "http://127.0.0.1:5179";

const folder = mkdtempSync(join(tmpdir(), "synwave-shots-"));
const token = randomBytes(32).toString("base64url");
const securityFile = join(folder, "security.json");
writeFileSync(securityFile, JSON.stringify({
  tokens: [{ actor: "demo-engineer", role: "engineer", token_sha256: createHash("sha256").update(token).digest("hex") }],
}));
mkdirSync(output, { recursive: true });

const children = [
  spawn(process.execPath, ["dist/server.mjs"], {
    cwd: serverDir,
    stdio: "inherit",
    env: {
      ...process.env, SYNWAVE_PORT: "8481", SYNWAVE_SECURITY_FILE: securityFile, SYNWAVE_SIMULATOR_CONTROL: "1",
      SYNWAVE_ALLOWED_ORIGINS: studio, SYNWAVE_MQTT_URL: "",
    },
  }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", "5179", "--strictPort"], {
    cwd: root, stdio: "inherit", env: { ...process.env, SYNWAVE_SERVER_URL: api },
  }),
];

async function ready(url) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await fetch(url).then((response) => response.ok, () => false)) return;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error(`nothing answered at ${url}; build both repositories first (npm ci && npm run build)`);
}

async function fault(name, active) {
  const response = await fetch(`${api}/api/v1/sim/faults`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      command_id: randomUUID(), actor: "demo-engineer", target: "simulator", action: "sim.fault", timestamp_utc: new Date().toISOString(),
      parameters: { fault: name, active },
    }),
  });
  if (!response.ok) throw new Error(`fault ${name}: ${response.status} ${await response.text()}`);
}

let browser;
try {
  await ready(`${api}/api/health`);
  await ready(studio);
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: "dark", locale: "en-GB", reducedMotion: "reduce" });
  const shot = async (name) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(output, `${name}.png`), fullPage: true });
  };
  const area = (name) => page.click(`nav [data-area="${name}"]`);

  await page.goto(studio);
  await page.selectOption('select[name="language"]', "en");
  await shot("sign-in");

  await page.fill('input[name="token"]', token);
  await page.click('button[type="submit"]');
  await page.locator('[data-testid="health"]').filter({ hasText: /online/i }).waitFor();
  await shot("dashboard");

  await page.click('[data-action="mute"]');
  await shot("mute-request");
  await page.click('[data-action="mute-cancel"]');

  await area("profiles");
  await page.fill('input[name="setting-name"]', "demo.level");
  await page.fill('input[name="setting-value"]', "3");
  await page.click('button[type="submit"]');
  for (const step of ["stage", "validate", "prepare"]) await page.click(`[data-step="${step}"]`);
  await page.click('[data-step="commit"]');
  await shot("configuration-transaction");
  await page.click('[data-step="confirm"]');
  await page.locator('[data-testid="txn-state"][data-state="COMPLETE"]').waitFor();
  await shot("configuration-complete");

  await fault("sensor_fault", true);
  await fault("critical_fault", true);
  await area("dashboard");
  await page.locator('[data-action="panel-acknowledge"]').nth(1).waitFor();
  await page.locator('[data-action="panel-acknowledge"]').first().click();
  await shot("dashboard-alarms");
  await area("alarms");
  await shot("alarms");

  await area("broadcast");
  await shot("area-pending");

  await page.setViewportSize({ width: 390, height: 844 });
  await area("dashboard");
  await shot("dashboard-narrow");
} finally {
  await browser?.close();
  for (const child of children) child.kill();
  rmSync(folder, { recursive: true, force: true });
}
