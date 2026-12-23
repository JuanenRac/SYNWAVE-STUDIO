// =============================================================================
// SYNWAVE - vite.config.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The server sends no CORS headers: Studio and API share one origin, here through this proxy (also used by `vite preview`).
const server = process.env.SYNWAVE_SERVER_URL || "http://127.0.0.1:8470";

// The same headers as the HTTPS proxy of SYNWAVE-OS, for the built Studio served by `vite preview`; SYNWAVE_SECURITY_HEADERS=0 switches
// them off. The development server leaves out the content policy, which its own inline scripts do not pass.
const headersOn = process.env.SYNWAVE_SECURITY_HEADERS !== "0";
const basic: Record<string, string> = headersOn
  ? { "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" }
  : {};
const policy: Record<string, string> = headersOn
  ? {
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    }
  : {};

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5179,
    strictPort: true,
    headers: basic,
    proxy: { "/api": { target: server }, "/ws": { target: server, ws: true } },
  },
  // The address, the port and the proxy are those of `server`.
  preview: { headers: { ...basic, ...policy } },
});
