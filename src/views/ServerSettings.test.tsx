// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/ServerSettings.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The configuration of the server: drawn from the answer, saved with PUT after a
// confirmation, and told apart when the server does not have the route.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { ServerSetting, ServerSettingsView } from "../api/types";
import { TEXT } from "../i18n";
import { SERVER_KEY_TEXT, SERVER_KEYS } from "../serverKeyText";
import { SERVER_SETTINGS_TEXT } from "../serverSettingsText";
import { parsed, ServerSettings, span } from "./ServerSettings";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const duration: ServerSetting = { key: "session.duration_s", type: "integer", value: 43200, default: 43200, min: 60, max: 604800, unit: "s", editable: true, applies: "now", source: "default" };
const view: ServerSettingsView = {
  restart_pending: false,
  groups: [
    { id: "session", items: [duration] },
    { id: "future", items: [{ key: "future.thing", type: "boolean", value: true, default: false, editable: true, applies: "restart", source: "saved" }] },
  ],
};

let host: HTMLDivElement;
let root: Root;
const sent: { method: string; body: unknown }[] = [];
let missing = false;

const transport = (async (_input: RequestInfo | URL, init: RequestInit = {}) => {
  sent.push({ method: init.method ?? "GET", body: typeof init.body === "string" ? JSON.parse(init.body) : undefined });
  if (missing) return new Response(JSON.stringify({ status: "error", error: { code: "NOT_FOUND" } }), { status: 404 });
  if (init.method === "PUT") return new Response(JSON.stringify({ status: "error", error: { code: "INVALID_SCHEMA", key: "session.duration_s" } }), { status: 400 });
  return new Response(JSON.stringify({ status: "ok", data: view }), { status: 200 });
}) as typeof fetch;

const render = () => act(async () => root.render(<ServerSettings language="en" text={TEXT.en} client={new Client({ token: "t" }, "", transport)} />));
const find = <T extends Element = HTMLElement>(selector: string) => {
  const found = host.querySelector<T>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  return found;
};
const click = (selector: string) => act(async () => find(selector).click());

beforeEach(() => {
  sent.length = 0;
  missing = false;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the configuration of the server", () => {
  it("draws the groups and settings, also the ones it has no words for", async () => {
    await render();
    expect(host.textContent).toContain(SERVER_SETTINGS_TEXT.en.k_session_duration_s);
    expect(host.textContent).toContain("= 12 h");
    expect(find('[data-group="future"]').textContent).toContain("thing");
  });

  it("saves only after a confirmation and names the setting the server refuses", async () => {
    await render();
    const input = find<HTMLInputElement>('input[name="session.duration_s"]');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "3600");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click('[data-action="save"]');
    expect(sent.every((request) => request.method === "GET")).toBe(true);
    await click('[data-action="save-confirm"]');
    expect(sent.at(-1)).toEqual({ method: "PUT", body: { changes: { "session.duration_s": 3600 } } });
    expect(find('[role="alert"]').textContent).toContain(SERVER_SETTINGS_TEXT.en.k_session_duration_s);
  });

  it("says so when the server has no such route", async () => {
    missing = true;
    await render();
    expect(host.textContent).toContain(SERVER_SETTINGS_TEXT.en.tooOld);
  });

  it("reads values within their limits only", () => {
    expect(parsed(duration, "59")).toBeUndefined();
    expect(parsed(duration, "600")).toBe(600);
    expect(span(90061)).toBe("1 d 1 h 1 min 1 s");
  });
});

describe("the words of the settings of the server", () => {
  it("has a name and a help for every key in the eight languages", () => {
    for (const [language, words] of Object.entries(SERVER_KEY_TEXT)) {
      for (const key of SERVER_KEYS) expect(words[key]?.split("|").filter(Boolean), `${language} ${key}`).toHaveLength(2);
    }
  });
});

describe("addresses of which only a part is shown", () => {
  const broker: ServerSetting = { key: "mqtt.broker", type: "text", value: "mqtt://broker.example:1883", default: "", redacted: true, editable: true, applies: "restart", source: "environment" };

  it("sends one only when a person writes it anew, or switches it off", async () => {
    view.groups.push({ id: "mqtt", items: [broker] });
    try {
      await render();
      const input = find<HTMLInputElement>('input[name="mqtt.broker"]');
      expect(input.value).toBe("");
      expect(input.placeholder).toBe(broker.value);
      expect(host.querySelector('[data-action="save"]')).toBeNull();
      await click('[data-key="mqtt.broker"] [data-action="switch-off"]');
      await click('[data-action="save"]');
      await click('[data-action="save-confirm"]');
      expect(sent.at(-1)).toEqual({ method: "PUT", body: { changes: { "mqtt.broker": "" } } });
    } finally {
      view.groups.pop();
    }
  });
});
