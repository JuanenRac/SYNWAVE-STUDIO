// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Updates.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The updates panel against a scripted server: what is offered, the two steps
// with their confirmations and the reasons of a refusal, in words.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import { UPDATE_REASONS, type UpdateView } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { Updates } from "./Updates";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const off: UpdateView = {
  upload: false, github: false, simulated: true, key_configured: true, max_bytes: 1000, busy: false, plan: null, report: null,
  components: [{ id: "server", installed: "1.0.0", can_restore: false }, { id: "studio", installed: null, can_restore: false }],
};
const plan = { plan_id: "p1", component: "server" as const, version: "0.9.0", installed: "1.0.0", change: "downgrade" as const, sha256: "ab", source: "github" as const };

let host: HTMLDivElement;
let root: Root;
let view: UpdateView;
let refuse: string | null;
let seen: { path: string; method: string; body?: unknown }[];

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});
const click = async (selector: string) => {
  const found = host.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  act(() => found.click());
  await flush();
};

async function start() {
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    seen.push({ path: String(input), method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
    if (refuse && init.method === "POST") {
      return new Response(JSON.stringify({ status: "error", error: { code: "INVALID_STATE", details: { reason: refuse } } }), { status: 409 });
    }
    return new Response(JSON.stringify({ status: "ok", data: view }));
  }) as typeof fetch;
  act(() => root.render(<Updates text={TEXT.en} client={new Client({ token: "t" }, "", transport)} />));
  await flush();
}

beforeEach(() => {
  vi.useFakeTimers();
  view = off;
  refuse = null;
  seen = [];
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("the updates panel", () => {
  it("offers nothing while both ways are off", async () => {
    await start();
    expect(host.querySelector('[data-testid="updates-off"]')).not.toBeNull();
    expect(host.querySelector("button")).toBeNull();
    expect(host.querySelector('input[type="file"]')).toBeNull();
  });

  it("installs an older version only after the box and the confirmation", async () => {
    view = { ...off, github: true, plan };
    await start();
    expect(host.querySelector<HTMLButtonElement>('[data-action="update-install"]')!.disabled).toBe(true);
    await click('input[name="older"]');
    await click('[data-action="update-install"]');
    expect(seen.some((request) => request.method === "POST")).toBe(false);
    view = { ...view, confirmation: { id: "c1", expires_at: "2000-01-01T00:02:00Z" } };
    await click('[data-action="update-install-confirm"]');
    expect(seen.find((request) => request.method === "POST")).toEqual({
      path: "/api/admin/update/install", method: "POST", body: { plan_id: "p1", confirm: true, downgrade: true },
    });
    view = { ...view, confirmation: undefined };
    expect(host.querySelector('[data-testid="update-again"]')!.textContent).toContain(TEXT.en.updStaysMuted);
    await click('[data-action="update-again"]');
    expect(seen.filter((request) => request.method === "POST").at(-1)!.body).toEqual({ plan_id: "p1", confirm: true, downgrade: true, confirmation: "c1" });
    expect(host.querySelector('[data-testid="update-again"]')).toBeNull();
  });

  it("says when the transmitter is not quiet and cancels a scheduled installation", async () => {
    view = { ...off, github: true, quiet: false, scheduled: { component: "server", version: "9.0.0", at: "2000-01-01T00:00:00Z", by: "a" } };
    await start();
    expect(host.querySelector('[data-testid="update-not-quiet"]')!.textContent).toBe(TEXT.en.upd_not_quiet);
    await click('[data-action="update-cancel"]');
    expect(seen.find((request) => request.method === "POST")!.path).toBe("/api/admin/update/cancel");
  });

  it("says in words why the server refused", async () => {
    view = { ...off, github: true };
    refuse = "bad_signature";
    await start();
    await click('[data-action="update-check"]');
    expect(host.querySelector('[role="alert"]')!.textContent).toBe(TEXT.en.upd_bad_signature);
  });

  it("has a text for every reason in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const reason of UPDATE_REASONS) expect((TEXT[language] as Record<string, string>)[`upd_${reason}`], `${language} ${reason}`).toBeTruthy();
    }
  });
});
