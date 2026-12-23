// =============================================================================
// SYNWAVE - tools/server_check.mjs
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Starts a built SYNWAVE-SERVER (SYNWAVE_SERVER_DIR) with throwaway users and
// runs src/server.e2e.test.ts against it. The tokens are made for this run only.
import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const serverDir = resolve(process.env.SYNWAVE_SERVER_DIR || join(root, "..", "SYNWAVE-SERVER"));
const port = Number(process.env.SYNWAVE_E2E_PORT || 8479);
const base = `http://127.0.0.1:${port}`;

const folder = mkdtempSync(join(tmpdir(), "synwave-studio-"));
const env = {};
const tokens = ["viewer", "operator", "engineer", "service", "auditor"].map((role) => {
  const token = randomBytes(32).toString("base64url");
  env[`SYNWAVE_E2E_${role.toUpperCase()}`] = token;
  return { actor: role, role, token_sha256: createHash("sha256").update(token).digest("hex") };
});
const securityFile = join(folder, "security.json");
writeFileSync(securityFile, JSON.stringify({ tokens }));

const server = spawn(process.execPath, ["dist/server.mjs"], {
  cwd: serverDir,
  stdio: "inherit",
  env: {
    ...process.env, SYNWAVE_PORT: String(port), SYNWAVE_SECURITY_FILE: securityFile, SYNWAVE_SIMULATOR_CONTROL: "1",
    SYNWAVE_SAMPLE_PERIOD_MS: "200", SYNWAVE_MQTT_URL: "",
  },
});

let status = 1;
try {
  let ready = false;
  for (let attempt = 0; attempt < 100 && !ready && server.exitCode === null; attempt += 1) {
    await new Promise((done) => setTimeout(done, 100));
    ready = await fetch(`${base}/api/health`).then((response) => response.ok, () => false);
  }
  if (!ready) throw new Error(`no server answered at ${base}; build ${serverDir} first (npm ci && npm run build)`);
  const report = join(folder, "report.json");
  const result = spawnSync(
    process.execPath,
    ["node_modules/vitest/vitest.mjs", "run", "src/server.e2e.test.ts", "--reporter=default", "--reporter=json", `--outputFile.json=${report}`],
    { cwd: root, stdio: "inherit", env: { ...process.env, ...env, SYNWAVE_E2E_URL: base } },
  );
  status = result.status ?? 1;
  // The tests skip themselves without a server: a run in which nothing ran must not pass.
  const counts = JSON.parse(readFileSync(report, "utf8"));
  if (status === 0 && (counts.numPassedTests === 0 || counts.numPendingTests > 0)) {
    console.error("the tests against the server did not all run");
    status = 1;
  }
} finally {
  server.kill();
  rmSync(folder, { recursive: true, force: true });
}
process.exit(status);
