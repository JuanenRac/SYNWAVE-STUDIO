// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Programme.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The Programme area against a scripted server: what is shown, what is sent and
// what a role is offered.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import type { Action, ProgrammeView, StoredTimetable } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { PROGRAMME_TEXT } from "../programmeText";
import { cleaned, Programme } from "./Programme";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const stored: StoredTimetable = {
  revision: 3,
  timetable: {
    time_zone: "Europe/Madrid", defaults: { service_label: "Station" },
    weekly: [{ id: "m", name: "Morning", days: [1, 3], start: "08:00", end: "10:00", changes: { dls: "Hi" } }], events: [],
  },
};
const view: ProgrammeView = {
  time_zone: "Europe/Madrid", revision: 3, now_utc: "2030-01-07T07:30:00.000Z", now_local: "2030-01-07T08:30",
  programme: { service_label: "Station", dls: "Hi", announcements: ["news"] }, sources: { service_label: "default", dls: "m", announcements: "override" },
  entries: [{ id: "m", name: "Morning" }],
  override: { changes: { announcements: ["news"] }, actor: "maria", since: "2030-01-07T07:00:00.000Z", until: null },
  next: { at_utc: "2030-01-07T09:00:00.000Z", local: "2030-01-07T10:00", programme: { service_label: "Station" }, sources: {} },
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
    if (path.endsWith("/timetable")) return answer(200, { data: stored });
    if (path.includes("/preview")) {
      return answer(200, { data: { time_zone: "Europe/Madrid", from_utc: view.now_utc, days: 7, truncated: false, changes: [view.next], skipped: [{ entry: "m", name: "Morning", at_utc: "2030-03-31T01:00:00.000Z", reason: "clock_skips_it" }] } });
    }
    return answer(200, { data: view });
  }) as typeof fetch;
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(<Programme text={TEXT[language]} language={language} client={client} me={{ actor: "maria", role: "engineer", permissions }} />));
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

describe("the programme area", () => {
  it("shows what is in force, where it comes from, what is next and the grid", async () => {
    await start();
    expect(find("[data-testid=in-force]").textContent).toContain("Morning");
    expect(find("[data-testid=in-force] [data-field=announcements]").textContent).toContain("News");
    expect(find("[data-testid=next-change]").textContent).toContain("2030-01-07 10:00");
    expect(find("[data-testid=week] [data-day='1']").textContent).toContain("08:00–10:00 Morning");
    expect(find("[data-testid=week] [data-day='2']").textContent).toContain("Nothing");
    expect(find("[data-testid=skipped]").textContent).toContain(PROGRAMME_TEXT.en.skipped);
  });

  it("offers each role only what it may do", async () => {
    await start(["read"]);
    for (const selector of ["[data-testid=override]", "[data-testid=editor]", "[data-action=release]"]) expect(host.querySelector(selector), selector).toBeNull();
    act(() => root.unmount());
    root = createRoot(host);
    await start(["read", "programme"]);
    expect(host.querySelector("[data-testid=override]")).not.toBeNull();
    expect(host.querySelector("[data-testid=editor]")).toBeNull();
  });

  it("sends only the fields that were filled in an override, with the minutes, and releases it", async () => {
    await start();
    expect(find<HTMLButtonElement>("[data-action=override]").disabled).toBe(true);
    type("input[name=override-dls]", "Now");
    type("input[name=minutes]", "15");
    await click("[data-action=override]");
    expect(orders()[0]?.path).toBe("/api/v1/programme/override");
    expect(orders()[0]?.body).toMatchObject({ action: "programme.override", target: "programme", actor: "maria", parameters: { changes: { dls: "Now" }, minutes: 15 } });
    await click("[data-action=release]");
    expect(orders()[1]?.body).toMatchObject({ action: "programme.release" });
  });

  it("saves the edited timetable on the revision it was read at, and discards a draft", async () => {
    await start();
    expect(find<HTMLButtonElement>("[data-action=save]").disabled).toBe(true);
    type("input[name=time_zone]", "UTC");
    await click("[data-action=discard]");
    expect(find<HTMLInputElement>("input[name=time_zone]").value).toBe("Europe/Madrid");
    type("input[name=defaults-radiotext]", "Listen");
    await click("[data-action=save]");
    expect(orders()[0]?.body.parameters).toMatchObject({ base_revision: 3, timetable: { defaults: { service_label: "Station", radiotext: "Listen" } } });
    expect(find("[data-testid=editor]").textContent).toContain(PROGRAMME_TEXT.en.saved);
  });

  it("tells the problems of a refused timetable and keeps the draft", async () => {
    await start();
    refuse = { status: 400, error: { code: "INVALID_SCHEMA", details: { problems: [{ entry: "m", other: "m", field: "dls", fields: ["dls"], problem: "overlaps" }] } } };
    type("input[name=time_zone]", "UTC");
    await click("[data-action=save]");
    expect(find("[data-testid=problems]").textContent).toContain("Morning");
    expect(find("[data-testid=problems]").textContent).toContain(PROGRAMME_TEXT.en.dls);
    expect(find<HTMLInputElement>("input[name=time_zone]").value).toBe("UTC");
  });

  it("says that an older server does not offer it", async () => {
    refuse = { status: 404, error: { code: "NOT_FOUND" } };
    await start();
    expect(host.textContent).toContain(PROGRAMME_TEXT.en.tooOld);
  });

  it("is written in the eight languages with every text", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const [key, value] of Object.entries(PROGRAMME_TEXT[language])) {
        expect(value.trim().length, `${language} ${key}`).toBeGreaterThan(0);
      }
      expect(Object.keys(PROGRAMME_TEXT[language])).toEqual(Object.keys(PROGRAMME_TEXT.en));
    }
  });

  it("drops empty fields", () => {
    expect(cleaned({ dls: "", radiotext: "a", announcements: [] })).toEqual({ radiotext: "a" });
  });
});
