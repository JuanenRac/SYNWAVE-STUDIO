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

async function start(permissions: Action[] = ["read", "configure", "programme"], language: Language = "en") {
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input);
    seen.push({ path, method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
    const answer = (status: number, rest: Record<string, unknown>) => new Response(JSON.stringify({ status: status < 300 ? "ok" : "error", ...rest }), { status });
    if (path.endsWith("/me")) return answer(200, { data: { actor: "maria", role: "engineer", permissions } });
    if (refuse && (init.method === "POST" || refuse.status === 404)) return answer(refuse.status, { error: refuse.error });
    if (init.method === "POST") return answer(200, { data: { resource: view } });
    return answer(200, { data: view });
  }) as typeof fetch;
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(<Rds text={TEXT[language]} language={language} client={client} me={{ actor: "maria", role: "engineer", permissions }} />));
  await flush();
}

const orders = () => seen.filter((request) => request.method === "POST");

beforeEach(() => {
  vi.useFakeTimers();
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
    type("input[name=af]", "99.5 101.3");
    await click("[data-action=save]");
    expect(orders()[0]?.path).toBe("/api/v1/rds/settings");
    expect(orders()[0]?.body.parameters).toEqual({ base_revision: 2, settings: { ...view.settings, af: [99.5, 101.3] } });
    expect(find("[data-testid=rds-settings]").textContent).toContain(RDS_TEXT.en.saved);
  });

  it("tells the problems of refused settings and keeps what was typed", async () => {
    await start();
    refuse = { status: 400, error: { code: "INVALID_SCHEMA", details: { problems: [{ field: "af", problem: "bad" }] } } };
    type("input[name=af]", "abc");
    await click("[data-action=save]");
    expect(orders()[0]?.body.parameters.settings.af).toEqual(["abc"]);
    expect(find("[data-testid=problems]").textContent).toContain("af");
    expect(find<HTMLInputElement>("input[name=af]").value).toBe("abc");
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
