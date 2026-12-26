// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Equipment.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The panels of readings: a missing value is not a zero, a reading is real only
// when it says it comes from hardware, and the limits and the trend are shown.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { QuantityCatalog, Reading } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { PANEL_TEXT } from "../panelText";
import { addSamples, HISTORY_POINTS, levelOf, niceCeiling, readingKey, scaleOf, type Trend } from "../quantities";
import type { StudioState } from "../useStudio";
import { Equipment } from "./Equipment";
import { ServiceLoads } from "./ServiceLoads";
import { SERVICE_TEXT } from "../serviceText";
import { SimulationScope } from "./Simulated";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const limits = (high_warning: number | null = null, high_alarm: number | null = null) => ({ low_alarm: null, low_warning: null, high_warning, high_alarm });
const names = (name: string) => Object.fromEntries(Object.keys(LANGUAGE_NAMES).map((language) => [language, `${name} ${language}`]));
const catalog: QuantityCatalog = {
  catalog_version: "1.1",
  groups: { pa: names("Amplifier") },
  quantities: [
    { id: "pa.forward_power", group: "pa", names: names("Forward"), unit: "W", type: "number", decimals: 1, instance: { dimension: "module" }, limits: limits() },
    { id: "pa.module_temperature", group: "pa", names: names("Temperature"), unit: "degC", type: "number", decimals: 1, instance: { dimension: "module" }, limits: limits(70, 85) },
  ],
};
const reading = (metric_id: string, value: number | null, more: Partial<Reading> = {}): Reading => ({
  metric_id, source_id: "simulator", instance: "1", value, unit: metric_id.includes("power") ? "W" : "degC",
  quality: value === null ? "UNAVAILABLE" : "VALID", origin: "SIMULATED", ...more,
});

let box: HTMLDivElement;
let root: Root;
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

async function render(readings: Reading[], language: Language = "en", trend: Trend = new Map(), status = 200) {
  const transport = (async () => new Response(JSON.stringify(status === 200
    ? { status: "ok", data: catalog } : { status: "error", error: { code: "NOT_FOUND" } }), { status })) as typeof fetch;
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  const state = { readings, readingsAt: 1000, offline: false } as StudioState;
  await act(async () => root.render(
    <SimulationScope language={language}>
      <Equipment language={language} text={TEXT[language]} client={new Client({ token: "t" }, "http://server.test", transport)} state={state}
        now={1000} trend={trend} title="PA" groups={["pa"]} />
    </SimulationScope>,
  ));
}
const card = (key: string) => box.querySelector(`[data-key="${key}"]`)!;

describe("a panel of readings", () => {
  it("shows a missing value as missing, not as zero, and what is simulated", async () => {
    await render([reading("pa.forward_power", null), reading("pa.module_temperature", 90, { origin: "HARDWARE" })]);
    const empty = card("pa.forward_power#1");
    expect(empty.querySelector('[data-testid="value"]')!.textContent).toBe("—");
    expect(empty.querySelector("meter")).toBeNull();
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
    const hot = card("pa.module_temperature#1");
    expect(hot.querySelector('[data-testid="level"]')!.textContent).toContain(PANEL_TEXT.en.high_alarm);
  });

  it("treats a reading without an origin as not real", async () => {
    await render([reading("pa.forward_power", 100, { origin: undefined })]);
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
  });

  it("draws the graph of the session with a gap for what was not read", async () => {
    let trend: Trend = new Map();
    for (const value of [10, 12, null, 14, 16]) trend = addSamples(trend, [reading("pa.forward_power", value)]);
    await render([reading("pa.forward_power", 16)], "es", trend);
    expect(card("pa.forward_power#1").querySelectorAll("polyline")).toHaveLength(2);
    expect(card("pa.forward_power#1").textContent).toContain("mínimo 10.0, máximo 16.0");
    expect(box.querySelector("h2")!.textContent).toBe("Amplifier es");
  });

  it("says so when the server has no catalog", async () => {
    await render([], "en", new Map(), 404);
    expect(box.querySelector('[role="alert"]')!.textContent).toContain(PANEL_TEXT.en.tooOld);
  });
});

describe("the rules of the panels", () => {
  it("scale to the limits and to what was seen", () => {
    expect([niceCeiling(0), niceCeiling(3), niceCeiling(1200)]).toEqual([1, 5, 2000]);
    expect(scaleOf(catalog.quantities[1]!, [40])).toEqual({ min: 0, max: 100 });
    expect(scaleOf(catalog.quantities[0]!, [-3, 800])).toEqual({ min: -5, max: 1000 });
    expect([levelOf(catalog.quantities[1]!, 60), levelOf(catalog.quantities[1]!, 75), levelOf(catalog.quantities[1]!, 90)]).toEqual([null, "high_warning", "high_alarm"]);
  });

  it("keep a bounded history of each instance", () => {
    let trend: Trend = new Map();
    for (let n = 0; n < HISTORY_POINTS + 5; n += 1) trend = addSamples(trend, [reading("pa.forward_power", n)]);
    expect(trend.get(readingKey(reading("pa.forward_power", 0)))).toHaveLength(HISTORY_POINTS);
  });

  const openapi = resolve(process.env.SYNWAVE_CORE_DIR ?? resolve(process.cwd(), "..", "SYNWAVE-CORE"), "openapi", "synwave-server.yaml");
  (existsSync(openapi) ? it : it.skip)("read the catalog from a route of the contract", async () => {
    let asked = "";
    const transport = (async (input: RequestInfo | URL) => {
      asked = new URL(String(input)).pathname;
      return new Response(JSON.stringify({ status: "ok", data: catalog }));
    }) as typeof fetch;
    box = document.createElement("div");
    root = createRoot(box);
    await new Client({ token: "t" }, "http://server.test", transport).quantityCatalog();
    expect(readFileSync(openapi, "utf8")).toContain(`\n  ${asked}:`);
  });
});

describe("the history of a panel", () => {
  it("asks the server for the chosen instance and draws gaps", async () => {
    const asked: string[] = [];
    const series = {
      metric_id: "pa.forward_power", instance: "1", unit: "W", origin: "SIMULATED", from: "2030-01-01T00:00:00Z", to: "2030-01-01T01:00:00Z", thinned: true,
      points: [10, 12, null, 14, 16].map((value, n) => ({ t: `2030-01-01T00:${n}0:00Z`, value, min: value, max: value === null ? null : value + 1 })),
    };
    const transport = (async (input: RequestInfo | URL) => {
      const url = new URL(String(input), "http://server.test");
      asked.push(url.pathname + url.search);
      return new Response(JSON.stringify({ status: "ok", data: url.pathname.endsWith("/history") ? series : catalog }));
    }) as typeof fetch;
    box = document.createElement("div");
    document.body.append(box);
    root = createRoot(box);
    const state = { readings: [reading("pa.forward_power", 100)], readingsAt: 1000, offline: false } as StudioState;
    await act(async () => root.render(
      <SimulationScope language="en"><Equipment language="en" text={TEXT.en} client={new Client({ token: "t" }, "http://server.test", transport)} state={state}
        now={1000} trend={new Map()} title="PA" groups={["pa"]} /></SimulationScope>,
    ));
    await act(async () => box.querySelector<HTMLButtonElement>('[data-action="show-history"]')!.click());
    expect(asked.at(-1)).toContain("/api/v1/history?metric_id=pa.forward_power&instance=1&from=");
    expect(box.querySelectorAll('[data-testid="history-graph"] polyline')).toHaveLength(2);
    expect(box.querySelector('[data-testid="history-range"]')!.textContent).toContain("Lowest 10, highest 17");
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
  });
});

describe("the service loads of the supervisor", () => {
  const show = async (data: object, offline = false) => {
    const transport = (async () => new Response(JSON.stringify({ status: "ok", data }))) as typeof fetch;
    box = document.createElement("div");
    document.body.append(box);
    root = createRoot(box);
    await act(async () => root.render(
      <SimulationScope language="es"><ServiceLoads language="es" text={TEXT.es} client={new Client({ token: "t" }, "http://server.test", transport)} offline={offline} /></SimulationScope>,
    ));
  };
  const supervisor = { origin: "SIMULATED", service_usb: false, front_leds: null, fan_test: "passed", fans_saved: true, alarms: ["PWR_LOAD_SHED"] };
  const value = (key: string) => card(key).querySelector("strong")!.textContent;

  it("says what is off, what is unknown and that it is simulated", async () => {
    await show({ readings: [], supervisor });
    expect([value("usb"), value("leds"), value("test")]).toEqual([SERVICE_TEXT.es.off, SERVICE_TEXT.es.unknown, SERVICE_TEXT.es.passed]);
    expect(value("notices")).toBe(SERVICE_TEXT.es.PWR_LOAD_SHED);
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
  });

  it("shows nothing for a server without a supervisor, and unknown without a link", async () => {
    await show({ readings: [] });
    expect(box.textContent).toBe("");
    act(() => root.unmount());
    box.remove();
    await show({ readings: [], supervisor }, true);
    expect([value("usb"), value("test"), value("notices")]).toEqual(Array(3).fill(SERVICE_TEXT.es.unknown));
  });
});

