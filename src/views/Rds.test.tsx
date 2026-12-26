// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Rds.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The RDS area against a scripted server: what is shown, what is sent and what a
// role is offered.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import type { Action, RdsView } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { RDS_TEXT } from "../rdsText";
import { frequencies, Rds } from "./Rds";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const view: RdsView = {
  revision: 2,
  settings: {
    enabled: true, pi: "2C01", ps: "STATION", radiotext: "Text", pty: 10, tp: true, music: true, clock_time: false, af: [98.1],
    follow_programme: true, other_stations: [{ pi: "2C02", ps: "OTHER", pty: 1, tp: true, af: [] }],
  },
  effective: { ps: "Manana", radiotext: "Text", ta: true, ta_source: "manual", altered: ["short_label"] },
  announcements: [{ station: null, actor: "maria", until: "2030-01-07T09:00:00.000Z" }],
  encoder_settings: "rds_enabled = true\n",
  encoder_connected: false,
};

const modern: RdsView = {
  ...view,
  settings: {
    ...view.settings, ps_mode: "static", ps_align: "left", ps_text: "", ps_step: 1, ps_seconds: 2, ps_frames: [], station_name: "STATION",
    station_language: "en", unknown_text: "", frequency_mhz: 0, source_ids: [], rds_level: 0.03, presets: [], rt_messages: [], rt_clear: true,
    schedule: [], sequence: [],
    switches: { af: true, other_stations: true, ps_modes: true, rt_messages: true, placeholders: true, sequence: true, schedule: false, timetable: false, sources: false },
    timetable: { week: [], dates: [], default_preset: "", override_preset: "", override_until: "", change_pi: false },
  },
  clock: { now: "2030-01-07T08:00:00.000Z", time_zone: "UTC", synchronised: true },
  frequency_mhz: 101.5,
};

let host: HTMLDivElement;
let root: Root;
let refuse: { status: number; error: Record<string, unknown> } | null;
let seen: { path: string; method: string; body?: any }[];

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});
const find = <T extends Element = HTMLElement>(selector: string) => {
  const found = host.querySelector<T>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  return found;
};
const click = async (selector: string) => {
  act(() => find(selector).click());
  await flush();
};
const type = (selector: string, value: string) => {
  const input = find<HTMLInputElement>(selector);
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
};

let served: RdsView;
let preference: string | undefined;

async function start(permissions: Action[] = ["read", "configure", "programme"], language: Language = "en") {
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input);
    seen.push({ path, method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
    const answer = (status: number, rest: Record<string, unknown>) => new Response(JSON.stringify({ status: status < 300 ? "ok" : "error", ...rest }), { status });
    if (path.endsWith("/me")) return answer(200, { data: { actor: "maria", role: "engineer", permissions } });
    if (path.endsWith("/preferences")) return answer(200, { data: { preferences: preference ? { rds_profile: preference } : {} } });
    if (path.endsWith("/rds/sources/test")) return answer(200, { data: { ok: true, shown: { raw: "A - B", ps: "A - B", radiotext: "A - B" } } });
    if (path.endsWith("/rds/sources")) return answer(200, { data: { revision: 0, sources: [] } });
    if (refuse && (init.method === "POST" || refuse.status === 404)) return answer(refuse.status, { error: refuse.error });
    if (init.method === "POST") return answer(200, { data: { resource: view } });
    return answer(200, { data: served });
  }) as typeof fetch;
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(<Rds text={TEXT[language]} language={language} client={client} me={{ actor: "maria", role: "engineer", permissions }} />));
  await flush();
}

const orders = () => seen.filter((request) => request.method !== "GET" && !request.path.endsWith("/preferences") && !request.path.includes("/rds/sources"));

beforeEach(() => {
  vi.useFakeTimers();
  refuse = null;
  seen = [];
  served = view;
  preference = undefined;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("the RDS area", () => {
  it("shows what would be on air, where the announcement comes from and the text for the encoder", async () => {
    await start();
    expect(find("[data-testid=rds-effective] [data-field=ps]").textContent).toContain("Manana");
    expect(find("[data-testid=rds-effective] [data-field=ta]").textContent).toContain(RDS_TEXT.en.byHand);
    expect(find("[data-testid=altered]").textContent).toBe(RDS_TEXT.en.altered);
    expect(find("[data-testid=encoder-text]").textContent).toContain("rds_enabled = true");
    expect(host.textContent).toContain(RDS_TEXT.en.notLinked);
  });

  it("offers each role only what it may do", async () => {
    await start(["read"]);
    for (const selector of ["[data-testid=rds-settings]", "[data-action=announce]", "[data-action=stop]"]) expect(host.querySelector(selector), selector).toBeNull();
    act(() => root.unmount());
    root = createRoot(host);
    await start(["read", "programme"]);
    expect(host.querySelector("[data-action=stop]")).not.toBeNull();
    expect(host.querySelector("[data-testid=rds-settings]")).toBeNull();
  });

  it("starts an announcement for some minutes and stops the running one", async () => {
    await start();
    await click("[data-station='2C02'] [data-action=announce]");
    expect(orders()[0]?.path).toBe("/api/v1/rds/traffic");
    expect(orders()[0]?.body).toMatchObject({ action: "rds.traffic", target: "rds", parameters: { on: true, minutes: 5, station: "2C02" } });
    await click("[data-station=own] [data-action=stop]");
    expect(orders()[1]?.body.parameters).toEqual({ on: false });
  });

  it("saves the whole settings on the revision they were read at", async () => {
    await start();
    expect(find<HTMLButtonElement>("[data-action=save]").disabled).toBe(true);
    await click("[data-profile=intermediate]");
    type("input[name=af]", "99.5 101.3");
    await click("[data-action=save]");
    expect(orders()[0]?.path).toBe("/api/v1/rds/settings");
    expect(orders()[0]?.body.parameters).toEqual({ base_revision: 2, settings: { ...view.settings, af: [99.5, 101.3] } });
    expect(find("[data-testid=rds-settings]").textContent).toContain(RDS_TEXT.en.saved);
  });

  it("tells the problems of refused settings and keeps what was typed", async () => {
    await start();
    refuse = { status: 400, error: { code: "INVALID_SCHEMA", details: { problems: [{ field: "af", problem: "bad" }] } } };
    await click("[data-profile=intermediate]");
    type("input[name=af]", "abc");
    await click("[data-action=save]");
    expect(orders()[0]?.body.parameters.settings.af).toEqual(["abc"]);
    expect(find("[data-testid=problems]").textContent).toContain("af");
    expect(find<HTMLInputElement>("input[name=af]").value).toBe("abc");
  });

  it("shows what each profile asks for, keeps the choice and loses nothing", async () => {
    served = modern;
    await start();
    expect(host.querySelector("input[name=af]")).toBeNull();
    expect(host.querySelector("[data-panel=ps-modes]")).toBeNull();
    await click("[data-profile=advanced]");
    expect(host.querySelector("[data-panel=timetable]")).not.toBeNull();
    expect(host.querySelector<HTMLInputElement>("input[name=u_rtplus]")?.disabled).toBe(true);
    expect(host.querySelector("input[name=u_tmc]")).toBeNull();
    await click("[data-profile=complete]");
    expect(host.querySelector<HTMLInputElement>("input[name=u_tmc]")?.disabled).toBe(true);
    expect(host.querySelector("input[name=rds_level]")).not.toBeNull();
    expect(seen.filter((request) => request.path.endsWith("/preferences") && request.method !== "GET").length).toBe(2);
    await click("[data-profile=basic]");
    type("input[name=ps]", "NEW");
    await click("[data-action=save]");
    expect(orders()[0]?.body.parameters.settings).toEqual({ ...modern.settings, ps: "NEW" });
  });

  it("starts with the profile the user chose before", async () => {
    served = modern;
    preference = "intermediate";
    await start();
    expect(find("[data-profile=intermediate]").getAttribute("aria-pressed")).toBe("true");
    expect(host.querySelector("[data-panel=ps-modes]")).not.toBeNull();
  });

  it("animates the preview and keeps a preset without the switches", async () => {
    served = modern;
    preference = "advanced";
    await start();
    const mode = find<HTMLSelectElement>("select[name=ps_mode]");
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set?.call(mode, "frames");
      mode.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click("[data-action=example]");
    expect(find("[data-testid=preview-ps]").textContent).toBe("STATION ");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5500);
    });
    expect(find("[data-testid=preview-ps]").textContent).toMatch(/^\d\d:\d\d {3}$/);
    type("input[name=preset-name]", "Morning");
    await click("[data-action=save-preset]");
    await click("[data-action=save]");
    const kept = orders()[0]?.body.parameters.settings.presets[0];
    expect(kept.name).toBe("Morning");
    expect(Object.keys(kept.settings)).not.toContain("switches");
    expect(Object.keys(kept.settings)).not.toContain("enabled");
  });

  it("tests a source and shows what would be on air", async () => {
    served = modern;
    preference = "advanced";
    await start();
    await click("[data-action=add-source]");
    await click("[data-action=test]");
    expect(find("[data-testid=source-test]").textContent).toContain("A - B");
  });

  it("says that an older server does not offer it", async () => {
    refuse = { status: 404, error: { code: "NOT_FOUND" } };
    await start();
    expect(host.textContent).toContain(RDS_TEXT.en.tooOld);
  });

  it("is written in the eight languages with every text", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const [key, value] of Object.entries(RDS_TEXT[language])) {
        expect(value.trim().length, `${language} ${key}`).toBeGreaterThan(0);
      }
      expect(Object.keys(RDS_TEXT[language])).toEqual(Object.keys(RDS_TEXT.en));
    }
  });

  it("reads frequencies separated by spaces or semicolons", () => {
    expect(frequencies(" 98.1; 101 ")).toEqual([98.1, 101]);
    expect(frequencies("")).toEqual([]);
  });
});

describe("RDS2 and the TCP source", () => {
  it("sets the RDS2 plan in the RDS2 profile and saves it", async () => {
    preference = "rds2";
    served = {
      ...view, settings: { ...view.settings, rds2: { on: false, levels_khz: [0, 0, 0] } },
      rds2: { simulated: true, applied: false, capability: "rds2.apply", total_khz: 2, order: "rds2.on=0\n",
        carriers: [{ number: 1, khz: 66.5, level_khz: 0 }, { number: 2, khz: 71.25, level_khz: 0 }, { number: 3, khz: 76, level_khz: 0 }] },
    };
    await start();
    expect(find("[data-testid=rds2-order]").textContent).toContain("rds2.on=0");
    await click("input[name=rds2-on]");
    type("input[name=rds2-level-1]", "2.5");
    await click("[data-action=save]");
    expect(orders().at(-1)?.body.parameters.settings.rds2).toEqual({ on: true, levels_khz: [2.5, 0, 0] });
  });

  it("shows no RDS2 panel with a server without the plan", async () => {
    preference = "rds2";
    await start();
    expect(host.querySelector("[data-panel=rds2]")).toBeNull();
    expect(host.querySelector("input[name=u_tmc]")).toBeNull();
  });

  it("hides RDS2 in the other four profiles and shows everything of complete with it", async () => {
    served = { ...modern, settings: { ...modern.settings, rds2: { on: false, levels_khz: [0, 0, 0] } } };
    await start();
    for (const profile of ["basic", "intermediate", "advanced", "complete"]) {
      await click(`[data-profile=${profile}]`);
      expect(host.querySelector("[data-panel=rds2]"), profile).toBeNull();
    }
    await click("[data-profile=rds2]");
    expect(host.querySelector("[data-panel=rds2]")).not.toBeNull();
    expect(host.querySelector("input[name=rds_level]")).not.toBeNull();
    expect(host.querySelector<HTMLInputElement>("input[name=u_tmc]")?.disabled).toBe(true);
    expect(find<HTMLInputElement>("input[name=rds2-on]").checked).toBe(false);
    expect(orders()).toEqual([]);
  });

  it("keeps RDS2 for the visit when the server does not take that preference", async () => {
    served = modern;
    await start();
    refuse = { status: 400, error: { code: "INVALID_SCHEMA", details: {} } };
    await click("[data-profile=rds2]");
    expect(find("[data-profile=rds2]").getAttribute("aria-pressed")).toBe("true");
    expect(host.querySelector("[role=alert]")).toBeNull();
  });
});
