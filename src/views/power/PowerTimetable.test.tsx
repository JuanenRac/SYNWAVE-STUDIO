// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/power/PowerTimetable.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "../../api/client";
import type { Action, PowerView } from "../../api/types";
import { TEXT } from "../../i18n";
import { ORDER } from "../../rds/texts";
import { fromTwo, PowerTimetable, twoSlots } from "./PowerTimetable";
import { POWER } from "./texts";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const view: PowerView = {
  revision: 3,
  timetable: { enabled: false, week: [], dates: [], default_level_db: null, override_level_db: null, override_until: "", ramp_seconds: 0 },
  max_level_db: null, configured_level_db: -3, level_db: -3, target_level_db: null, reason: "off", ramping: false, on_air: false,
  clock: { now: "2030-01-07T12:00:00.000Z", local: "2030-01-07T12:00", time_zone: "UTC", synchronised: true }, simulated: true,
};

let host: HTMLDivElement;
let root: Root;
let seen: { path: string; body: any }[];

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});
const click = async (selector: string) => {
  act(() => host.querySelector<HTMLElement>(selector)!.click());
  await flush();
};

async function start(permissions: Action[]) {
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    if (typeof init.body === "string") seen.push({ path: String(input), body: JSON.parse(init.body) as unknown });
    return new Response(JSON.stringify({ status: "ok", data: view }), { status: 200 });
  }) as typeof fetch;
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(<PowerTimetable text={TEXT.en} language="en" client={client} me={{ actor: "maria", role: "engineer", permissions }} />));
  await flush();
}

beforeEach(() => {
  vi.useFakeTimers();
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

describe("the output level timetable", () => {
  it("makes two slots in the basic profile and saves them on the revision read", async () => {
    await start(["read", "configure"]);
    expect(host.querySelector("[data-panel=limit]")).toBeNull();
    await click("[data-action=two-slots]");
    await click("[data-action=save-power]");
    expect(seen[0]?.path).toBe("/api/power/timetable");
    expect(seen[0]?.body.base_revision).toBe(3);
    expect(seen[0]?.body.timetable.week).toHaveLength(2);
    expect(seen[0]?.body.timetable.enabled).toBe(false);
  });

  it("offers a reader only the week, and the limit to whoever holds the ceiling", async () => {
    await start(["read"]);
    expect(host.querySelector("[data-action=save-power]")).toBeNull();
    expect(host.querySelector("[data-testid=power-week]")).not.toBeNull();
    act(() => root.unmount());
    root = createRoot(host);
    await start(["read", "level_ceiling"]);
    expect(host.querySelector("[data-panel=limit]")).not.toBeNull();
  });

  it("knows its two slots and has every text in eight languages", () => {
    const two = { day: -3, night: -9, dayFrom: "07:00", nightFrom: "22:00" };
    expect(twoSlots({ ...view.timetable, week: fromTwo(two) })).toEqual(two);
    expect(twoSlots(view.timetable)).toBeNull();
    for (const [key, row] of Object.entries(POWER)) expect(row.filter((item) => item.trim() !== ""), key).toHaveLength(ORDER.length);
  });
});
