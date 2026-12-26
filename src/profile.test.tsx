// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/profile.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Studio follows the equipment profile: the menu and the pages of the other band
// are hidden, and without a profile everything is shown.
import "fake-indexeddb/auto";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { ApiFailure, Client } from "./api/client";
import type { EquipmentView } from "./api/types";
import { AREAS, LANGUAGE_NAMES, TEXT, type Language } from "./i18n";
import { areaFeature, groupFeature, hasOf, metricFeature, PROFILE_POLL_MS, ProfileScope } from "./profile";
import { PROFILE_TEXT } from "./profileText";
import { FakeServer, FakeSocket } from "./testServer";
import { LevelsConsole } from "./views/LevelsConsole";
import { refusal } from "./views/refusal";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const profile = (purpose: "FM" | "DAB" | "FM_DAB" | null, source: EquipmentView["source"] = "factory"): EquipmentView => {
  const fm = purpose === "FM" || purpose === "FM_DAB";
  const dab = purpose === "DAB" || purpose === "FM_DAB";
  return {
    profile_version: "1.0", source, revision: 1, purpose, dac_module: null,
    power_model: { id: null, pa_module_type: null, pa_modules: null, max_fm_w: null, max_dab_w: null, max_level_dbm: null },
    features: { fm, rds: fm, dab, dab_multiplex: dab, dab_streaming: dab, eti_edi: dab, fm_and_dab: fm && dab },
  };
};

let host: HTMLDivElement;
let root: Root;
let server: FakeServer;
let equipment: EquipmentView | null;

const flush = (ms = 0) => act(async () => {
  await vi.advanceTimersByTimeAsync(ms);
});
const offered = () => [...host.querySelectorAll<HTMLElement>("nav [data-area]")].map((button) => button.dataset.area);

async function signIn() {
  const transport = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).endsWith("/api/v1/equipment") && equipment) {
      return new Response(JSON.stringify({ system_boot_id: server.boot, status: "ok", data: equipment }), { status: 200 });
    }
    return server.fetch(input, init);
  }) as typeof fetch;
  act(() => root.render(<App initial="en" connections={{ transport, socket: (url) => new FakeSocket(url) }} />));
  act(() => host.querySelector<HTMLInputElement>('input[name="by-token"]')!.click());
  await flush();
  const input = host.querySelector<HTMLInputElement>('input[name="token"]')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, server.token);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () => {
    input.closest("form")!.requestSubmit();
    await vi.advanceTimersByTimeAsync(0);
  });
  await flush();
}

beforeEach(() => {
  vi.useFakeTimers({ toNotFake: ["setImmediate"] });
  localStorage.clear();
  server = new FakeServer();
  equipment = null;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("what a profile shows", () => {
  it("hides only what an understood profile excludes", () => {
    expect(hasOf(null)("fm")).toBe(true);
    expect(hasOf(profile(null, "unreadable"))("fm")).toBe(true);
    expect(hasOf(profile("DAB"))("fm")).toBe(false);
    expect(hasOf(profile("DAB"))(undefined)).toBe(true);
    expect([areaFeature("broadcast"), areaFeature("grid"), groupFeature("outputs"), groupFeature("system"), metricFeature("dab.mer"), metricFeature("pa.vswr")])
      .toEqual(["dab_streaming", undefined, "eti_edi", undefined, "dab", undefined]);
  });

  it.each([["FM", ["dab", "broadcast"], ["fm", "rds"]], ["DAB", ["fm", "rds"], ["dab", "broadcast"]]] as const)("with %s only", async (purpose, hidden, kept) => {
    equipment = profile(purpose);
    await signIn();
    for (const area of hidden) expect(offered()).not.toContain(area);
    for (const area of kept) expect(offered()).toContain(area);
    expect(offered()).toContain("grid");
    expect(host.querySelector('[data-testid="profile"]')!.textContent).toContain(PROFILE_TEXT.en[purpose]);
  });

  it.each([["no route", null], ["mixed", profile("FM_DAB", "default")], ["unreadable", profile(null, "unreadable")]] as const)("shows everything with %s", async (_name, view) => {
    equipment = view;
    await signIn();
    expect([...offered()].sort()).toEqual([...AREAS].sort());
  });

  it("says that an unreadable profile keeps everything off the air", async () => {
    equipment = profile(null, "unreadable");
    await signIn();
    expect(host.querySelector('[data-testid="profile"]')!.textContent).toContain(PROFILE_TEXT.en.unreadable);
  });

  it("leaves a page the factory took away", async () => {
    equipment = profile("FM_DAB");
    await signIn();
    act(() => host.querySelector<HTMLButtonElement>('nav [data-area="dab"]')!.click());
    equipment = { ...profile("FM"), revision: 2 };
    await flush(PROFILE_POLL_MS);
    expect(host.querySelector('nav [aria-current="page"]')!.getAttribute("data-area")).toBe("dashboard");
  });

  it("draws no level meter of a band the unit does not have", async () => {
    const meter = (id: string, kind: "fm_audio" | "station") => ({ id, kind, peak_dbfs: [null, null], rms_dbfs: [null, null], clip: [false, false] });
    const fake = new FakeServer();
    const transport = (async (input: RequestInfo | URL, init?: RequestInit) => {
      if (!String(input).includes("/api/levels/stream")) return fake.fetch(input, init);
      const text = `event: levels\ndata: ${JSON.stringify({ seq: 1, meters: [meter("a", "fm_audio"), meter("b", "station")] })}\n\n`;
      return new Response(new ReadableStream({ start: (stream) => stream.enqueue(new TextEncoder().encode(text)) }), { status: 200 });
    }) as typeof fetch;
    const client = new Client({ token: fake.token }, "", transport);
    act(() => root.render(<ProfileScope view={profile("DAB")}><LevelsConsole language="en" client={client} /></ProfileScope>));
    await flush();
    await flush(100);
    expect([...host.querySelectorAll<HTMLElement>("[data-meter]")].map((card) => card.dataset.meter)).toEqual(["b"]);
  });

  it("tells MODE_NOT_SUPPORTED in the eight languages", () => {
    const failure = new ApiFailure("MODE_NOT_SUPPORTED", "x", { reason: "not_in_equipment_profile" });
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(refusal(TEXT[language], failure)).toBe(TEXT[language].err_MODE_NOT_SUPPORTED);
      for (const value of Object.values(PROFILE_TEXT[language])) expect(value.trim()).not.toBe("");
    }
  });
});
