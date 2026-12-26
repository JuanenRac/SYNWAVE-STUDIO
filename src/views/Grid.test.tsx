// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Grid.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The schedule grid against a scripted server: what is drawn, what is asked
// before it is sent, what a role is offered and what the profile hides.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import type { Action, EquipmentView, GridData, GridView } from "../api/types";
import { GRID_TEXT } from "../gridText";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { ProfileScope } from "../profile";
import { Grid } from "./Grid";
import { blocksOf, columnOf, kindOf } from "./grid/model";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const grid: GridData = {
  enabled: false, ramp_seconds: 0, defaults: {}, holidays: [{ date: "01-07", name: "Feast", as: 8 }],
  week: [
    { id: "m", name: "Morning", enabled: true, priority: 0, days: [1, 3], start: "08:00", end: "10:00", changes: { dls: "Hi", rds_ps: "MORNING", level_db: -3 } },
    { id: "n", name: "Night", enabled: true, priority: 1, days: [7], start: "22:00", end: "02:00", changes: { level_db: -9 } },
  ],
  events: [{ id: "ev", name: "Match", enabled: true, priority: 0, start: "2030-01-08T18:00", end: "2030-01-08T20:00", changes: { announcements: ["sport"] } }],
};
const view: GridView = {
  revision: 4, grid, time_zone: "Europe/Madrid", now_utc: "2030-01-07T07:30:00.000Z", now_local: "2030-01-07T08:30", holiday: "Feast",
  in_force: { changes: { level_db: -3 }, sources: { level_db: "grid:m" } }, missing_presets: ["old"], simulated: true,
};

let host: HTMLDivElement;
let root: Root;
let refuse: { status: number; error: Record<string, unknown> } | null;
let seen: { path: string; method: string; body?: any }[]; // eslint-disable-line @typescript-eslint/no-explicit-any

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});
const find = <T extends Element = HTMLElement>(selector: string) => {
  const found = host.querySelector<T>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  return found;
};
const click = async (selector: string) => {
  act(() => find<HTMLElement>(selector).click());
  await flush();
};
const orders = () => seen.filter((request) => request.method === "POST");

async function start(permissions: Action[] = ["read", "configure"], language: Language = "en", profile: EquipmentView | null = null) {
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input);
    seen.push({ path, method: init.method ?? "GET", ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
    const answer = (status: number, rest: Record<string, unknown>) => new Response(JSON.stringify({ status: status < 300 ? "ok" : "error", ...rest }), { status });
    if (refuse && (init.method === "POST" || refuse.status === 404)) return answer(refuse.status, { error: refuse.error });
    if (path.includes("/preview")) return answer(200, { data: { changes: [], days: 7, truncated: false, simulated: true } });
    if (path.endsWith("/import")) return answer(200, { data: { revision: 4, grid: { ...grid, week: [] }, left_out: [{ from: "power", what: "the override" }] } });
    if (path.endsWith("/rds")) return answer(200, { data: { settings: { presets: [{ name: "day" }] } } });
    return answer(200, { data: view });
  }) as typeof fetch;
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(
    <ProfileScope view={profile}><Grid text={TEXT[language]} language={language} client={client} me={{ actor: "ana", role: "engineer", permissions }} /></ProfileScope>,
  ));
  await flush();
}

beforeEach(() => {
  vi.useFakeTimers();
  seen = [];
  refuse = null;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("the grid as it is drawn", () => {
  it("carries a slot past midnight to the next day, and nothing after a holiday", () => {
    expect(blocksOf(grid.week, 7).map((block) => [block.slot.id, block.from, block.to, block.continued])).toEqual([["n", 1320, 1440, false]]);
    expect(blocksOf(grid.week, 1).map((block) => [block.slot.id, block.from, block.to, block.continued])).toEqual([["n", 0, 120, true], ["m", 480, 600, false]]);
    expect(blocksOf([{ ...grid.week[1]!, days: [8] }], 1)).toEqual([]);
  });

  it("puts blocks that overlap side by side", () => {
    const twin = { ...grid.week[0]!, id: "o", priority: 2 };
    expect(blocksOf([grid.week[0]!, twin], 1).map((block) => [block.slot.id, block.lane, block.lanes])).toEqual([["o", 0, 2], ["m", 1, 2]]);
  });

  it("takes the column of a holiday, a date of one year first", () => {
    expect(columnOf(grid, "2030-01-07")).toBe(8);
    expect(columnOf({ ...grid, holidays: [...grid.holidays, { date: "2030-01-07", name: "x", as: 6 }] }, "2030-01-07")).toBe(6);
    expect(columnOf(grid, "2030-01-08")).toBe(2);
    expect([kindOf({ level_db: 0 }), kindOf({ rds_ps: "a" }), kindOf({ dls: "a", level_db: 0 })]).toEqual(["level", "rds", "mixed"]);
  });
});

describe("the grid area", () => {
  it("draws the week with its holiday column, what is in force and today", async () => {
    await start();
    expect(host.querySelectorAll(".board-column")).toHaveLength(8);
    expect(host.querySelectorAll('.board-block[data-slot="m"]')).toHaveLength(2);
    expect(find('.board-column[data-column="8"]').hasAttribute("data-today")).toBe(true);
    expect(find('[data-testid="grid-state"]').textContent).toBe(GRID_TEXT.en.off);
    expect(find(".grid-status").textContent).toContain("Feast");
    expect(find('[data-panel="now"]').textContent).toContain("Morning");
    expect(find('[data-testid="missing-presets"]').textContent).toContain("old");
    expect(find('[data-testid="grid-events"]').textContent).toContain("Match");
    expect(find('[data-testid="holidays"]').textContent).not.toContain("undefined");
  });

  it("asks before turning on, and sends the whole grid on its revision", async () => {
    await start();
    await click('[data-action="switch-grid"]');
    expect(find('[role="alertdialog"]').textContent).toContain(GRID_TEXT.en.askOn);
    expect(orders()).toHaveLength(0);
    await click('[data-action="grid-confirm"]');
    expect(orders()).toEqual([{ path: "/api/grid", method: "POST", body: { base_revision: 4, grid: { ...grid, enabled: true } } }]);
  });

  it("opens a block, changes it and saves only after a confirmation", async () => {
    await start();
    await click('.board-block[data-slot="m"]');
    await click('[data-day="5"]');
    expect(find<HTMLButtonElement>('[data-action="switch-grid"]').disabled).toBe(true);
    await click('[data-action="save-grid"]');
    expect(orders()).toHaveLength(0);
    await click('[data-action="grid-cancel"]');
    await click('[data-action="save-grid"]');
    await click('[data-action="grid-confirm"]');
    expect(orders()[0]!.body.grid.week[0].days).toEqual([1, 3, 5]);
  });

  it("adds a slot on a day and removes it only after asking", async () => {
    await start();
    await click('.board-column[data-column="2"] [data-action="add-slot"]');
    expect(find('[data-testid="set-one"]').textContent).toBe(GRID_TEXT.en.setOne);
    await click('[data-action="remove-entry"]');
    expect(host.querySelector('[data-panel="editor"]')).not.toBeNull();
    await click('[data-action="grid-confirm"]');
    expect(host.querySelector('[data-panel="editor"]')).toBeNull();
  });

  it("shows the proposal from the earlier timetables without saving it", async () => {
    await start();
    await click('[data-action="propose-grid"]');
    await click('[data-action="grid-confirm"]');
    expect(host.querySelector(".board-block")).toBeNull();
    expect(find('[data-testid="left-out"]').textContent).toContain(GRID_TEXT.en.from_power);
    expect(orders()).toHaveLength(0);
  });

  it("tells what the server refused, with the name of the entry", async () => {
    await start();
    refuse = { status: 400, error: { code: "INVALID_SCHEMA", details: { problems: [{ field: "week[0].start", problem: "must be HH:MM" }] } } };
    await click('[data-action="switch-grid"]');
    await click('[data-action="grid-confirm"]');
    expect(find('[data-testid="grid-problems"]').textContent).toContain("Morning · start");
  });

  it("offers nothing to change without the permission to configure", async () => {
    await start(["read"]);
    expect(find('[data-testid="grid-read-only"]').textContent).toContain(GRID_TEXT.en.readOnly);
    for (const action of ["switch-grid", "save-grid", "add-slot", "add-holiday", "add-grid-event", "propose-grid"]) {
      expect(host.querySelector(`[data-action="${action}"]`), action).toBeNull();
    }
    await click('.board-block[data-slot="m"]');
    expect(host.querySelector('[data-panel="detail"]')).not.toBeNull();
  });

  it("hides the fields of the other band and keeps their values", async () => {
    const dab: EquipmentView = {
      profile_version: "1.0", source: "factory", revision: 1, purpose: "DAB", dac_module: null,
      power_model: { id: null, pa_module_type: null, pa_modules: null, max_fm_w: null, max_dab_w: null, max_level_dbm: null },
      features: { fm: false, rds: false, dab: true },
    };
    await start(["read", "configure"], "en", dab);
    await click('.board-block[data-slot="m"]');
    expect(host.querySelector('[name="entry-rds_ps"]')).toBeNull();
    expect(host.querySelector('[name="entry-dls"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="other-band"]')).not.toBeNull();
    await click('[data-day="5"]');
    await click('[data-action="save-grid"]');
    await click('[data-action="grid-confirm"]');
    expect(orders()[0]!.body.grid.week[0].changes.rds_ps).toBe("MORNING");
  });

  it("says that an older server does not offer it", async () => {
    refuse = { status: 404, error: { code: "NOT_FOUND" } };
    await start();
    expect(host.textContent).toContain(GRID_TEXT.en.tooOld);
  });

  it("is written in the eight languages", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const [key, value] of Object.entries(GRID_TEXT[language])) {
        expect(value.trim(), `${language} ${key}`).not.toBe("");
      }
      if (language !== "en") expect(GRID_TEXT[language].intro).not.toBe(GRID_TEXT.en.intro);
      await start(["read", "configure"], language);
      expect(find("h1").textContent).toBe(TEXT[language].grid);
    }
    expect(JSON.stringify(GRID_TEXT.pt)).not.toMatch(/\b(arquivo|usu[aá]rio|tela|salvar|baixar|voc[eê])\b/i);
  });
});
