// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Nodes.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The Nodes area against a scripted server: what is shown, what is sent and
// what a role is offered.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { Identity, NodeList } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { NODE_TEXT } from "../nodeText";
import { Nodes } from "./Nodes";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const list: NodeList = {
  simulated: true,
  nodes: [
    { node_id: "pa-1", kind: "power_amplifier", fingerprint: "a1a1a1a1", status: "replaced", enrolled: true, firmware: null, last_seen_age_ms: null, answering: ["b2b2b2b2"] },
    { node_id: "supply-1", kind: "power_supply", fingerprint: "c3c3c3c3", status: "discovered", enrolled: false, firmware: "sim-1", last_seen_age_ms: 1200 },
  ],
};

let host: HTMLDivElement;
let root: Root;
let seen: { path: string; method: string; body?: unknown }[];
let answer: () => Response;

const reply = (data: unknown) => new Response(JSON.stringify({ status: "ok", data }));
const refusal = (status: number, code: string, reason?: string) =>
  new Response(JSON.stringify({ status: "error", error: { code, message: "no", ...(reason ? { details: { reason } } : {}) } }), { status });

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  seen.push({ path: String(input), method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
  return answer();
}) as typeof fetch;
const client = new Client({ token: "t" }, "", transport);

const flush = () => act(async () => {
  await new Promise((done) => setTimeout(done, 0));
});
const click = async (selector: string) => {
  const found = host.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  act(() => found.click());
  await flush();
};
const show = async (role: Identity["role"] = "administrator", language: Language = "en") => {
  act(() => root.render(<Nodes language={language} text={TEXT[language]} client={client} me={{ actor: "a", role, permissions: ["read"] }} />));
  await flush();
};

beforeEach(() => {
  seen = [];
  answer = () => reply(list);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the nodes area", () => {
  it("shows each node with its status and the unit that answers instead", async () => {
    await show();
    expect(seen[0]).toEqual({ path: "/api/nodes", method: "GET" });
    expect(host.querySelector('[data-node="pa-1"]')!.textContent).toContain(NODE_TEXT.en.status_replaced);
    expect(host.querySelector('[data-node="pa-1"]')!.textContent).toContain("b2b2b2b2");
    expect(host.querySelector('[data-testid="nodes-summary"]')!.textContent).toBe("0 of 1 enrolled nodes are online. Not enrolled: 1.");
  });

  it("enrols only after the confirmation, naming the fingerprint seen", async () => {
    await show();
    await click('[data-node="supply-1"] [data-action="node-enrol"]');
    expect(seen.some((request) => request.method === "POST")).toBe(false);
    await click('[data-action="node-confirm"]');
    expect(seen.find((request) => request.method === "POST")).toEqual({
      path: "/api/nodes/supply-1/enrol", method: "POST", body: { fingerprint: "c3c3c3c3", confirm: true },
    });
  });

  it("removes only after the confirmation, and a cancel sends nothing", async () => {
    await show();
    await click('[data-node="pa-1"] [data-action="node-remove"]');
    await click('[data-action="node-cancel"]');
    expect(seen.some((request) => request.method === "POST")).toBe(false);
    await click('[data-node="pa-1"] [data-action="node-remove"]');
    await click('[data-action="node-confirm"]');
    expect(seen.find((request) => request.method === "POST")).toEqual({ path: "/api/nodes/pa-1/delete", method: "POST", body: { confirm: true } });
  });

  it("says why the server refused", async () => {
    await show();
    await click('[data-node="supply-1"] [data-action="node-enrol"]');
    answer = () => (seen.at(-1)!.method === "POST" ? refusal(409, "INVALID_STATE", "fingerprint_mismatch") : reply(list));
    await click('[data-action="node-confirm"]');
    expect(host.querySelector('[role="alert"]')!.textContent).toBe(NODE_TEXT.en.reason_fingerprint_mismatch);
  });

  it("offers no order to a role that is not administrator", async () => {
    for (const role of ["viewer", "operator", "engineer", "service"] as const) {
      await show(role);
      expect(host.querySelector('[data-action="node-enrol"], [data-action="node-remove"]')).toBeNull();
      expect(host.textContent).toContain(NODE_TEXT.en.adminOnly);
    }
  });

  it("tells that a server without the route is too old", async () => {
    answer = () => refusal(404, "NOT_FOUND");
    await show();
    expect(host.querySelector('[role="alert"]')!.textContent).toBe(NODE_TEXT.en.tooOld);
  });

  it("has every text in the eight languages, translated, and the Portuguese of Portugal", () => {
    const keys = Object.keys(NODE_TEXT.en) as (keyof typeof NODE_TEXT.en)[];
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(NODE_TEXT[language]).sort()).toEqual([...keys].sort());
      for (const key of keys) {
        const value = NODE_TEXT[language][key];
        expect(value.length > 0 && value.trim() === value, `${language} ${key}`).toBe(true);
        // The same places to fill in as in English.
        expect((value.match(/\{\d\}/g) ?? []).sort(), `${language} ${key}`).toEqual((NODE_TEXT.en[key].match(/\{\d\}/g) ?? []).sort());
      }
      if (language === "en") continue;
      expect(keys.filter((key) => NODE_TEXT[language][key] === NODE_TEXT.en[key]).length / keys.length, language).toBeLessThan(0.2);
    }
    expect(Object.values(NODE_TEXT.pt).join(" ")).not.toMatch(/\b(arquivo|usu[aá]rio|tela|salvar|baixar|voc[eê])\b/i);
  });
});
