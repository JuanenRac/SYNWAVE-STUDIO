// SYNWAVE-STUDIO - settings of the browser tests. Each file starts its own server (stack.ts), so nothing has to run before.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { defineConfig } from "@playwright/test";

// SYNWAVE_E2E_CHANNEL: "chromium" (the default, the one "npm run install-browser" fetches), "msedge" or "chrome".
const channel = process.env.SYNWAVE_E2E_CHANNEL ?? "chromium";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.e2e.ts",
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  workers: 1,
  reporter: [["list"]],
  use: {
    locale: "en-US",
    ...(channel === "chromium" ? {} : { channel }),
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
