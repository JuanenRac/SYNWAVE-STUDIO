// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/InputModules.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The input modules against a scripted server: what is shown, what is sent and
// what a role is offered.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { Action, InputModuleList } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { MODULE_TEXT } from "../moduleText";
import { InputModules } from "./InputModules";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const list: InputModuleList = {
  modules: [
    { id: "module-mpx", type: "mpx", serial: "SIM-MPX-1", fingerprint: "a1a1a1a1", status: "new" },
    { id: "module-aes3", type: "aes3", serial: "SIM-AES3-1", fingerprint: "b2b2b2b2", status: "authorized" },
    { id: "module-analog", type: "analog", serial: "SIM-ANALOG-1", fingerprint: "c3c3c3c3", status: "missing" },
  ],
};

let host: HTMLDivElement;
let root: Root;
let seen: { path: string; method: string; body?: Record<string, unknown> }[];
let answer: (method: string) => Response;

const reply = (data: unknown) => new Response(JSON.stringify({ status: "ok", data }));
const refusal = (status: number, code: string) =>
  new Response(JSON.stringify({ status: "error", error: { code, message: "no" } }), { status });
const normal = (method: string) => reply(method === "GET" ? list : { resource: list });

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const path = String(input);
  if (path.endsWith("/api/v1/me")) return reply({ actor: "a", role: "administrator", permissions: ["read", "administer"] });
  seen.push({ path, method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as Record<string, unknown> } : {}) });
  return answer(init.method ?? "GET");
}) as typeof fetch;

const flush = () => act(async () => {
  await new Promise((done) => setTimeout(done, 0));
});
const click = async (selector: string) => {
  const found = host.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  act(() => found.click());
  await flush();
};
const show = async (permissions: Action[] = ["read", "administer"], language: Language = "en") => {
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(<InputModules language={language} text={TEXT[language]} client={client} me={{ actor: "a", role: "x", permissions }} />));
  await flush();
};

beforeEach(() => {
  seen = [];
  answer = normal;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the input modules", () => {
  it("shows each module with its status", async () => {
    await show();
    expect(seen[0]).toEqual({ path: "/api/v1/input-modules", method: "GET" });
    expect(host.querySelector('[data-module="module-mpx"]')!.textContent).toContain(MODULE_TEXT.en.status_new);
    expect(host.querySelector('[data-module="module-analog"]')!.textContent).toContain(MODULE_TEXT.en.status_missing);
    expect(host.querySelector('[data-testid="modules-summary"]')!.textContent).toBe("Authorized and answering: 1. New: 1. Not seen: 1.");
  });

  it("authorizes only after the confirmation, naming the fingerprint seen", async () => {
    await show();
    await click('[data-module="module-mpx"] [data-action="module-authorize"]');
    expect(seen.some((request) => request.method === "POST")).toBe(false);
    await click('[data-action="module-confirm"]');
    const sent = seen.find((request) => request.method === "POST")!;
    expect(sent.path).toBe("/api/v1/input-modules/module-mpx/authorize");
    expect(sent.body).toMatchObject({ actor: "a", action: "modules.authorize", target: "module-mpx", parameters: { fingerprint: "a1a1a1a1" } });
  });

  it("revokes only after the confirmation, and a cancel sends nothing", async () => {
    await show();
    await click('[data-module="module-aes3"] [data-action="module-revoke"]');
    await click('[data-action="module-cancel"]');
    expect(seen.some((request) => request.method === "POST")).toBe(false);
    await click('[data-module="module-analog"] [data-action="module-revoke"]');
    await click('[data-action="module-confirm"]');
    const sent = seen.find((request) => request.method === "POST")!;
    expect(sent.path).toBe("/api/v1/input-modules/module-analog/revoke");
    expect(sent.body).toMatchObject({ action: "modules.revoke", target: "module-analog" });
  });

  it("offers no order to a role that may not administer", async () => {
    await show(["read"]);
    expect(host.querySelector('[data-action="module-authorize"]')).toBeNull();
    expect(host.querySelector('[data-action="module-revoke"]')).toBeNull();
    expect(host.textContent).toContain(MODULE_TEXT.en.adminOnly);
  });

  it("says that the server refused", async () => {
    await show();
    answer = (method) => (method === "GET" ? reply(list) : refusal(409, "INVALID_STATE"));
    await click('[data-module="module-mpx"] [data-action="module-authorize"]');
    await click('[data-action="module-confirm"]');
    expect(host.querySelector('[role="alert"]')!.textContent).toContain(MODULE_TEXT.en.refused);
  });

  it("says that an older server does not offer it", async () => {
    answer = () => refusal(404, "NOT_FOUND");
    await show();
    expect(host.textContent).toContain(MODULE_TEXT.en.tooOld);
  });

  it("has its texts in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const [key, value] of Object.entries(MODULE_TEXT[language])) {
        expect(value, `${language} ${key}`).toBeTruthy();
        if (language !== "en" && key === "intro") expect(value).not.toBe(MODULE_TEXT.en.intro);
      }
    }
  });
});
