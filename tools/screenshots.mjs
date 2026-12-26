// =============================================================================
// SYNWAVE - tools/screenshots.mjs
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Takes the screenshots of the README in docs/screenshots: the built Studio
// against a built SYNWAVE-SERVER (SYNWAVE_SERVER_DIR) with its simulated
// subsystem and users made for this run only. Every value on screen is simulated.
// The update package is made and signed here with a throwaway key; the server only plays its installation.
// The secret of the second factor and the recovery codes are covered in the pictures.
// The analyzer pictures use SYNWAVE-RF-ANALYZER (SYNWAVE_ANALYZER_DIR) with its synthetic signal; it needs Python and NumPy.
// Needs Playwright with Chromium: see .github/workflows/screenshots.yml.
import { spawn } from "node:child_process";
import { createHash, createHmac, generateKeyPairSync, randomBytes, randomUUID, sign } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const serverDir = resolve(process.env.SYNWAVE_SERVER_DIR || join(root, "..", "SYNWAVE-SERVER"));
const output = join(root, "docs", "screenshots");
const api = "http://127.0.0.1:8481";
const studio = "http://127.0.0.1:5179";
const analyzerDir = resolve(process.env.SYNWAVE_ANALYZER_DIR || join(root, "..", "SYNWAVE-RF-ANALYZER"));

const folder = mkdtempSync(join(tmpdir(), "synwave-shots-"));
const token = randomBytes(32).toString("base64url");
const adminToken = randomBytes(32).toString("base64url");
const password = randomBytes(18).toString("base64url");
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const updateKey = publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
const securityFile = join(folder, "security.json");
writeFileSync(securityFile, JSON.stringify({
  tokens: [
    { actor: "demo-engineer", role: "engineer", token_sha256: createHash("sha256").update(token).digest("hex") },
    { actor: "demo-setup", role: "administrator", token_sha256: createHash("sha256").update(adminToken).digest("hex") },
  ],
}));
mkdirSync(output, { recursive: true });

const children = [
  spawn("python3", ["-m", "synwave_analyzer", "serve", "--synthetic"], {
    cwd: folder, stdio: "inherit", env: { ...process.env, PYTHONPATH: join(analyzerDir, "python") },
  }),
  spawn(process.execPath, ["dist/server.mjs"], {
    cwd: serverDir,
    stdio: "inherit",
    env: {
      ...process.env, SYNWAVE_PORT: "8481", SYNWAVE_SECURITY_FILE: securityFile, SYNWAVE_SIMULATOR_CONTROL: "1", SYNWAVE_ANALYZER_URL: "http://127.0.0.1:8095",
      SYNWAVE_ALLOWED_ORIGINS: studio, SYNWAVE_MQTT_URL: "", SYNWAVE_DATA_DIR: join(folder, "data"),
      SYNWAVE_UPDATE_SIMULATE: "1", SYNWAVE_UPDATE_UPLOAD: "1", SYNWAVE_UPDATE_GITHUB: "1", SYNWAVE_UPDATE_PUBLIC_KEY: updateKey,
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

async function addUser(name, role) {
  const response = await fetch(`${api}/api/admin/users`, {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name, role, password }),
  });
  if (!response.ok) throw new Error(`user ${name}: ${response.status} ${await response.text()}`);
}

/** A package of plain files, as the server expects one, signed with the key of this run. */
function updatePackage(version) {
  const blocks = [];
  for (const [name, text] of Object.entries({ "dist/server.mjs": "// made for the screenshots\n", "package.json": JSON.stringify({ version }) })) {
    const data = Buffer.from(text);
    const header = Buffer.alloc(512);
    header.write(name, 0, 100);
    header.write("0000644\0", 100);
    header.write(`${data.length.toString(8).padStart(11, "0")}\0`, 124);
    header.write("0", 156);
    header.write("ustar\0", 257);
    header.fill(" ", 148, 156);
    header.write(`${header.reduce((sum, byte) => sum + byte, 0).toString(8).padStart(6, "0")}\0`, 148);
    blocks.push(header, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  const archive = gzipSync(Buffer.concat(blocks));
  const digest = createHash("sha256").update(archive).digest("hex");
  const signature = sign(null, Buffer.from(`synwave-pkg/1|server|${version}|${digest}`), privateKey).toString("hex");
  return { name: `synwave-server-${version}.tgz`, archive, signature };
}

/** The one-time code of a base32 secret, as an authenticator application computes it. */
function oneTimeCode(secret) {
  const bits = [...secret].map((letter) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(letter).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((byte) => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const mac = createHmac("sha1", key).update(counter).digest();
  const offset = mac[mac.length - 1] & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** The schedule grid with a week of made-up programmes; only the week is pictured, which shows no date. */
async function gridPicture(page) {
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const current = await (await fetch(`${api}/api/grid`, { headers })).json();
  const slot = (id, name, days, start, end) => ({ id, name, enabled: true, priority: 1, days, start, end, changes: { service_label: name } });
  const week = [slot("w1", "Morning", [1, 2, 3, 4, 5], "07:00", "10:00"), slot("w2", "Music", [1, 2, 3, 4, 5], "10:00", "14:00"),
    slot("w3", "Afternoon", [1, 2, 3, 4, 5], "16:00", "20:00"), slot("w4", "Weekend", [6, 7], "09:00", "14:00"),
    slot("w5", "Night", [1, 2, 3, 4, 5, 6, 7], "22:00", "24:00"), slot("w6", "Holiday", [8], "10:00", "18:00")];
  const response = await fetch(`${api}/api/grid`, {
    method: "POST", headers,
    body: JSON.stringify({ base_revision: current.data.revision, grid: { enabled: true, ramp_seconds: 0, holidays: [], defaults: {}, week, events: [] } }),
  });
  if (!response.ok) throw new Error(`grid: ${response.status} ${await response.text()}`);
  await page.click('nav [data-area="grid"]');
  const panel = page.locator('[data-panel="week"]');
  await panel.locator("text=Morning").first().waitFor();
  const size = page.viewportSize();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.setViewportSize({ width: size.width, height: await page.evaluate(() => document.documentElement.scrollHeight) });
  await page.waitForTimeout(700);
  await panel.screenshot({ path: join(output, "grid.png") });
  await page.setViewportSize(size);
}

let browser;
try {
  await ready(`${api}/api/health`);
  await ready(studio);
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: "dark", locale: "en-GB", reducedMotion: "reduce" });
  // The window is made as tall as the page for the picture: the header and the foot bar stay at their ends instead of being drawn across the middle.
  const whole = async (name, options = {}) => {
    const size = page.viewportSize();
    await page.evaluate(() => window.scrollTo(0, 0));
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: size.width, height: Math.max(size.height, height) });
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(output, `${name}.png`), ...options });
    await page.setViewportSize(size);
  };
  const shot = (name) => whole(name);
  const area = (name) => page.click(`nav [data-area="${name}"]`);

  await page.goto(studio);
  await page.selectOption('select[name="language"]', "en");
  await shot("sign-in");

  await page.check('input[name="by-token"]');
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

  // A multiplex made in the editor: a document of the browser, nothing is sent to the server.
  await area("broadcast");
  await page.fill('input[name="ensemble-label"]', "SYNWAVE Demo");
  await page.fill('input[name="ensemble-short"]', "SYNWAVE");
  for (const [index, [label, short]] of [["Radio One", "One"], ["Radio Two", "Two"]].entries()) {
    await page.click('[data-action="add-sub"]');
    await page.click('[data-action="add-service"]');
    await page.locator('input[name="service-label"]').nth(index).fill(label);
    await page.locator('input[name="service-short"]').nth(index).fill(short);
  }
  await page.locator('[data-testid="multiplex-ok"]').waitFor();
  await shot("multiplex");

  // The readings of the simulated equipment; a few seconds give the graphs something to draw.
  for (const panel of ["pa", "power"]) {
    await area(panel);
    await page.locator(".equipment .card").first().waitFor();
    await page.waitForTimeout(4000);
    await page.click('[data-action="show-history"]');
    await page.locator('[data-testid="history-graph"]').waitFor();
    await shot(`panel-${panel}`);
  }

  // The FM and DAB signal of the simulated equipment, and the settings of the catalog.
  for (const panel of ["fm", "dab"]) {
    await area(panel);
    await page.locator(".broadcast .channel").first().waitFor();
    await shot(`panel-${panel}`);
  }
  // The audio processor, with the meters and listening at the points of the path.
  await area("processor");
  await page.locator('[data-testid="processor-which"]').waitFor();
  await page.waitForTimeout(2000);
  await shot("audio-processor");
  await area("settings");
  await page.locator(".settings [data-setting]").first().waitFor();
  // The top of the page only: with every setting it is several screens long.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(output, "settings.png") });

  // The analyzer receives its own synthetic signal; a few blocks fill the waterfall.
  await area("analyzer");
  const spectrum = page.locator('[data-testid="live-spectrum"] canvas').first();
  await spectrum.waitFor({ timeout: 60_000 });
  await page.waitForTimeout(20_000);
  await page.setViewportSize({ width: 1280, height: 2600 });
  await page.locator('[data-action="live-peak"], [data-testid="live-spectrum"] button:has-text("Marker to peak")').first().click().catch(() => {});
  await page.waitForTimeout(1500);
  await page.locator('[data-testid="live-spectrum"]').screenshot({ path: join(output, "analyzer-live.png") });
  await page.setViewportSize({ width: 1280, height: 800 });

  await area("validation");
  await page.locator('[data-testid="validation"] table, [data-testid="validation"] li').first().waitFor();
  await shot("validation");
  await area("sync");
  await page.locator('[data-testid="sync-source"]').waitFor();
  await shot("sync");
  await area("about");
  await page.locator('[data-testid="about-server"]').filter({ hasText: /\d/ }).waitFor();
  await shot("about");

  await page.setViewportSize({ width: 390, height: 844 });
  await area("dashboard");
  await page.setViewportSize({ width: 390, height: 1900 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(output, "dashboard-narrow.png") });
  await page.setViewportSize({ width: 1280, height: 800 });

  // The same dashboard in other themes; the choice is the one of the picker.
  for (const theme of ["synwave-light", "midnight", "contrast-dark"]) {
    await page.selectOption('select[name="theme"]', theme);
    await shot(`theme-${theme}`);
  }
  await page.selectOption('select[name="theme"]', "synwave");

  await addUser("demo-admin", "administrator");
  await addUser("demo-engineer-2", "engineer");
  await addUser("demo-viewer", "viewer");
  await page.click('[data-testid="sign-out"]');
  await page.fill('input[name="user"]', "demo-admin");
  await page.fill('input[name="password"]', password);
  await shot("sign-in-password");
  await page.click('button[type="submit"]');
  await page.locator('[data-testid="sign-out"]').waitFor();

  // What only an administrator sees: the settings of the server and the network.
  await area("settings");
  await page.locator('[data-testid="server-settings"] .server-setting').first().waitFor();
  // The first screens of it only: with every group it is much longer.
  await page.setViewportSize({ width: 1280, height: 1700 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(output, "server-settings.png") });
  await page.setViewportSize({ width: 1280, height: 800 });
  await area("network");
  await page.locator('[data-testid="network-phones"]').waitFor();
  await page.waitForTimeout(1500);
  await shot("network");

  await area("security");
  await page.locator('[data-user="demo-viewer"]').waitFor();
  await page.locator('[data-testid="audit"]').waitFor();
  // The times of the audit are the ones of this run: they are covered.
  await whole("security-users", { mask: [page.locator('[data-testid="audit"] td:first-child')], maskColor: "#5e656e" });

  // Second factor: what is secret is covered before the picture is taken.
  const security = page.locator('[data-testid="security"]');
  const switchOn = security.locator("form").nth(1);
  await switchOn.locator('input[name="current"]').fill(password);
  await switchOn.locator('button[type="submit"]').click();
  await page.locator('[data-testid="qr"]').waitFor();
  const secret = (await page.locator('[data-testid="secret"]').textContent()).trim();
  const upToUsers = async () => {
    const box = await security.locator("h2").nth(1).boundingBox();
    return { x: 0, y: 0, width: 1280, height: Math.ceil(box.y + await page.evaluate(() => window.scrollY)) - 8 };
  };
  const covered = async (name, ...secrets) => {
    const size = page.viewportSize();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.setViewportSize({ width: size.width, height: Math.max(size.height, await page.evaluate(() => document.documentElement.scrollHeight)) });
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(output, `${name}.png`), clip: await upToUsers(), mask: secrets, maskColor: "#5e656e" });
    await page.setViewportSize(size);
  };
  await covered("two-factor-setup", page.locator('[data-testid="qr"]'), page.locator('[data-testid="secret"]'), security.locator('a[href^="otpauth"]'));
  await page.fill('input[name="code"]', oneTimeCode(secret));
  await security.locator('form:has(input[name="code"]) button[type="submit"]').click();
  await page.locator('[data-testid="recovery-codes"]').waitFor();
  await covered("two-factor-recovery-codes", page.locator('[data-testid="recovery-codes"] code'));
  await page.locator('[data-testid="recovery-codes"] button').click();

  await area("maintenance");
  const update = updatePackage("9.9.9");
  await page.setInputFiles('input[name="package"]', { name: update.name, mimeType: "application/gzip", buffer: update.archive });
  await page.setInputFiles('input[name="signature"]', { name: `${update.name}.sig`, mimeType: "text/plain", buffer: Buffer.from(`${update.signature}\n`) });
  await page.locator('form:has(input[name="package"]) button[type="submit"]').click();
  await page.locator('[data-testid="update-plan"]').waitFor();
  await shot("maintenance");

  await gridPicture(page);

  // Last, two simulated faults, so that the other pictures are not taken with alarms active.
  await fault("sensor_fault", true);
  await fault("critical_fault", true);
  await area("dashboard");
  await page.locator('[data-action="panel-acknowledge"]').nth(1).waitFor();
  await page.locator('[data-action="panel-acknowledge"]').first().click();
  await shot("dashboard-alarms");
  await area("alarms");
  await shot("alarms");
} finally {
  await browser?.close();
  for (const child of children) child.kill();
  rmSync(folder, { recursive: true, force: true });
}
