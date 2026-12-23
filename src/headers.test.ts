// =============================================================================
// SYNWAVE - src/headers.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { afterEach, describe, expect, it, vi } from "vitest";

const config = async () => {
  vi.resetModules();
  return (await import("../vite.config")).default;
};

describe("headers of the pages", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sends the built Studio with its protections, and the development server without the content policy", async () => {
    const { preview, server } = await config();
    expect(preview?.headers).toMatchObject({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
    expect(preview?.headers?.["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(server?.headers).toHaveProperty("X-Frame-Options", "DENY");
    expect(server?.headers).not.toHaveProperty("Content-Security-Policy");
  });

  it("sends none when switched off", async () => {
    vi.stubEnv("SYNWAVE_SECURITY_HEADERS", "0");
    const { preview, server } = await config();
    expect(preview?.headers).toEqual({});
    expect(server?.headers).toEqual({});
  });
});
