// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/SystemPanel.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The server panel and the Help area against a scripted server.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { SystemInfo } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { SYSTEM_TEXT } from "../systemText";
import studio from "../../package.json";
import { Help } from "./Help";
import { duration, SystemPanel } from "./SystemPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const info: SystemInfo = {
  version: "1.2.3", health: "ONLINE", active_alarms: 1, critical_alarms: 0, node: "22.0.0", platform: "linux 6", arch: "arm64",
  uptime_s: 90_061, host_uptime_s: 61, memory: { process_bytes: 50 * 1024 ** 2, free_bytes: 2 * 1024 ** 3, total_bytes: 4 * 1024 ** 3 },
  load: [0.5, 0.25, 0], data: { persisted: true, save_failed: false, disk: null }, mqtt: { configured: false, connected: false },
  restart_available: false,
};

let host: HTMLDivElement;
let root: Root;
let answer: SystemInfo;
let seen: { path: string; method: string; body?: unknown }[];

const flush = () => act(async () => {
  await new Promise((done) => setTimeout(done, 0));
});
const click = async (selector: string) => {
  const found = host.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  act(() => found.click());
  await flush();
};

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const path = String(input);
  seen.push({ path, method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
  if (path === "/api/info") return new Response(JSON.stringify({ ecosystem: "SYNWAVE", name: "SYNWAVE-SERVER", version: "1.2.3" }));
  const data = path.endsWith("/logs") ? { entries: [{ timestamp_utc: "2000-01-01T00:00:00.000Z", level: "error", message: "MQTT: no answer" }] }
    : path.endsWith("/restart") ? { restarting: true } : answer;
  return new Response(JSON.stringify({ status: "ok", data }));
}) as typeof fetch;
const client = new Client({ token: "t" }, "", transport);

async function panel() {
  act(() => root.render(<SystemPanel language="en" text={TEXT.en} client={client} />));
  await flush();
}

beforeEach(() => {
  answer = info;
  seen = [];
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the server panel", () => {
  it("shows the information and offers no restart while it is off", async () => {
    await panel();
    expect(host.textContent).toContain("1.2.3");
    expect(host.textContent).toContain("1 d 01:01:01");
    expect(host.textContent).toContain(SYSTEM_TEXT.en.restartOff);
    expect(host.querySelector('[data-action="server-restart"]')).toBeNull();
  });

  it("shows the log when asked", async () => {
    await panel();
    expect(host.querySelector("pre")).toBeNull();
    await click('[data-action="server-log"]');
    expect(host.querySelector("pre")!.textContent).toBe("2000-01-01T00:00:00.000Z ERROR MQTT: no answer");
  });

  it("restarts only after the confirmation", async () => {
    answer = { ...info, restart_available: true };
    await panel();
    await click('[data-action="server-restart"]');
    expect(seen.some((request) => request.method === "POST")).toBe(false);
    await click('[data-action="server-restart-confirm"]');
    expect(seen.find((request) => request.method === "POST")).toEqual({ path: "/api/admin/system/restart", method: "POST", body: { confirm: true } });
    expect(host.querySelector('[role="status"]')!.textContent).toBe(SYSTEM_TEXT.en.restarting);
  });

  it("writes a duration with and without days", () => {
    expect(duration(61)).toBe("00:01:01");
    expect(duration(2 * 86_400)).toBe("2 d 00:00:00");
  });
});

describe("the help", () => {
  it("says the versions of Studio and server", async () => {
    act(() => root.render(<Help language="en" text={TEXT.en} client={client} />));
    await flush();
    expect(host.querySelector('[data-testid="studio-version"]')!.textContent).toBe(studio.version);
    expect(host.querySelector('[data-testid="server-version"]')!.textContent).toBe("1.2.3");
  });

  it("has every text in the eight languages, translated, and the Portuguese of Portugal", () => {
    const keys = Object.keys(SYSTEM_TEXT.en) as (keyof typeof SYSTEM_TEXT.en)[];
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(SYSTEM_TEXT[language]).sort()).toEqual([...keys].sort());
      expect(Object.values(SYSTEM_TEXT[language]).every((value) => value.length > 0 && value.trim() === value)).toBe(true);
      if (language === "en") continue;
      const same = keys.filter((key) => SYSTEM_TEXT[language][key] === SYSTEM_TEXT.en[key]).length;
      expect(same / keys.length, language).toBeLessThan(0.2);
    }
    expect(Object.values(SYSTEM_TEXT.pt).join(" ")).not.toMatch(/\b(arquivo|usu[aá]rio|tela|salvar|baixar|voc[eê])\b/i);
  });
});
