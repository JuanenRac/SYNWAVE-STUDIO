// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Glance.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Reading } from "../api/types";
import { GLANCE_TEXT } from "../glanceText";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { reading } from "../testServer";
import { Glance, glanceFigure, GLANCE_GROUPS } from "./Glance";
import { SimulationScope } from "./Simulated";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sample = (metric: string, extra: Partial<Reading> = {}): Reading => ({ ...reading, metric_id: metric, ...extra });
const drawn = (readings: Reading[], since = 0, language: Language = "en") =>
  renderToStaticMarkup(<Glance language={language} text={TEXT[language]} readings={readings} since={since} />);

describe("the readings at a glance", () => {
  it("draws nothing without one of its readings", () => {
    expect(drawn([sample("sim.other")])).toBe("");
  });

  it("says once that something does not come from hardware", () => {
    const notices = (extra: Partial<Reading>) => {
      const box = document.createElement("div");
      const root = createRoot(box);
      act(() => root.render(
        <SimulationScope language="en"><Glance language="en" text={TEXT.en} readings={[sample("pa.forward_power", { value: 40, unit: "W", ...extra })]} since={0} /></SimulationScope>,
      ));
      const count = box.querySelectorAll('[data-testid="simulation-notice"]').length;
      act(() => root.unmount());
      return count;
    };
    expect(notices({})).toBe(1);
    expect(notices({ origin: "HARDWARE" })).toBe(0);
  });

  it("writes a dash, never a zero, for a reading without a value, and says an old one is old", () => {
    const missing = drawn([sample("pa.vswr", { value: null, quality: "UNAVAILABLE" })]);
    expect(missing).toContain("—");
    expect(missing).toContain(TEXT.en.q_UNAVAILABLE);
    expect(drawn([sample("supply.total_power")], 60_000)).toContain('data-old="true"');
  });

  it("reads large frequencies in MHz and kHz", () => {
    expect(glanceFigure("87500000", "Hz")).toEqual({ value: "87.5", unit: "MHz" });
    expect(glanceFigure("66997", "Hz")).toEqual({ value: "67", unit: "kHz" });
    expect(glanceFigure("12", "V")).toEqual({ value: "12", unit: "V" });
  });

  it("names every tile in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const group of GLANCE_GROUPS) {
        expect(GLANCE_TEXT[language][group.id]).toBeTruthy();
        for (const [, name] of group.tiles) expect(GLANCE_TEXT[language][name], `${language} ${name}`).toBeTruthy();
      }
    }
  });
});
