// =============================================================================
// SYNWAVE - vite.config.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The server sends no CORS headers: Studio and API share one origin, here through this proxy (also used by `vite preview`).
const server = process.env.SYNWAVE_SERVER_URL || "http://127.0.0.1:8470";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5179,
    strictPort: true,
    proxy: { "/api": { target: server }, "/ws": { target: server, ws: true } },
  },
});
