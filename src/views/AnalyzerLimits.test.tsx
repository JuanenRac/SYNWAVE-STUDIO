// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/AnalyzerLimits.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The mask graphs, the identified transmitters and the card of the limits.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { ANALYZER_LIMITS_TEXT } from "../analyzerLimitsText";
import { Client } from "../api/client";
import { LANGUAGE_NAMES, type Language } from "../i18n";
import { AnalyzerLimits } from "./AnalyzerLimits";
import { dabLimits, fmLimits, MaskPlot, traceOf, Transmitters } from "./AnalyzerPlots";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const own = ANALYZER_LIMITS_TEXT.en;
const trace = { offset_hz: [-900_000, -700_000, 0, 700_000, 900_000], level_db: [-60, -30, -26, -30, -60] };

describe("the mask graphs", () => {
  it("draws the measurement and each limit, mirrored, and nothing without a curve", () => {
    const mask = { trace, limits: { other_cases: [[970_000, -26], [970_000, -56], [3_000_000, -106]] } };
    const limits = dabLimits(mask, { other_cases: "Other" });
    expect(limits[0]!.sides[0]![0]).toEqual([-4_000_000, -106]);
    expect(limits[0]!.sides[1]!.at(-1)).toEqual([4_000_000, -106]);
    const html = renderToStaticMarkup(<MaskPlot trace={traceOf(mask)!} limits={limits} name="graph" measured="Measured" />);
    // The curve and one line for each side of the mask: nothing is drawn across the block.
    expect(html.match(/<polyline/g)).toHaveLength(3);
    expect(html).toContain("Other");
    expect(fmLimits({ limits: [[120_000, 240_000, -25], [600_000, null, -80]] }, "fm")[0]!.sides.map((side) => side.length)).toEqual([4, 4]);
    for (const broken of [null, {}, { trace: { offset_hz: [1], level_db: [1] } }, { trace: { offset_hz: [1, 2], level_db: [1, "x"] } }]) {
      expect(traceOf(broken)).toBeNull();
    }
  });

  it("lists the transmitters, and tells none from not knowing", () => {
    const draw = (tii: unknown) => renderToStaticMarkup(<Transmitters own={own} tii={tii} />);
    expect(draw({ transmitters: [{ main_id: 12, sub_id: 3, level_db: -12, delay_us: 40.5 }] })).toContain("40.5 µs");
    expect(draw({ transmitters: [] })).toContain(own.tiiNone);
    expect(draw({ transmitters: null })).toContain(own.tiiUnknown);
    expect(draw(null)).toBe("");
  });
});

let box: HTMLDivElement | null = null;
let root: Root;
afterEach(() => {
  if (box === null) return;
  act(() => root.unmount());
  box.remove();
  box = null;
});

const checks = [
  { id: "mer", code: "RF_MER_LOW", unit: "dB", settings: { enabled: true, min_db: 15 }, state: "exceeded", value: 9.04, simulated: true, measured_at: null },
  { id: "tii", code: "RF_TII_MISMATCH", unit: null, settings: { enabled: false, expected: [] }, state: "off", value: null, simulated: null, measured_at: null },
];
const options = { features: { dab_tii: true }, simulation: { available: true, fault: "none", faults: ["none", "echo"] } };

async function render(allowed: boolean, language: Language = "en") {
  const asked: { method: string; path: string; body?: unknown }[] = [];
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    asked.push({ method: init.method ?? "GET", path: new URL(String(input)).pathname, ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as unknown } : {}) });
    return new Response(JSON.stringify({ status: "ok", data: { checks, options } }));
  }) as typeof fetch;
  box = document.createElement("div");
  document.body.append(box!);
  root = createRoot(box!);
  const client = new Client({ token: "t" }, "http://server.test", transport);
  await act(async () => root.render(<AnalyzerLimits own={ANALYZER_LIMITS_TEXT[language]} client={client} options={options} allowed={allowed} />));
  return asked;
}

const open = () => act(async () => box!.querySelector<HTMLButtonElement>('[data-action="show-limits"]')!.click());

describe("the card of the limits", () => {
  it("asks nothing until it is opened, then switches a check and chooses a simulated fault", async () => {
    const asked = await render(true);
    expect(asked).toHaveLength(0);
    await open();
    expect(box!.querySelector('[data-check="mer"]')!.textContent).toContain(own.exceeded);
    expect(box!.querySelector('[data-check="mer"]')!.textContent).toContain("9.04 dB");
    expect(box!.querySelector('[data-check="tii"]')!.textContent).toContain(own.off);
    await act(async () => box!.querySelector<HTMLInputElement>('[data-check="mer"] input[type="checkbox"]')!.click());
    await act(async () => box!.querySelector<HTMLInputElement>('input[name="dab_tii"]')!.click());
    await act(async () => {
      const select = box!.querySelector<HTMLSelectElement>('[name="simulation-fault"]')!;
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(select, "echo");
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(asked.filter((one) => one.method === "POST")).toEqual([
      { method: "POST", path: "/api/analyzer/alarms", body: { checks: { mer: { enabled: false } } } },
      { method: "POST", path: "/api/analyzer/options", body: { features: { dab_tii: false } } },
      { method: "POST", path: "/api/analyzer/options", body: { simulation_fault: "echo" } },
    ]);
  });

  it("is locked for a role that only reads, and speaks the eight languages", async () => {
    await render(false);
    await open();
    expect(box!.querySelector<HTMLInputElement>('[data-check="mer"] input[type="checkbox"]')!.disabled).toBe(true);
    expect(box!.textContent).toContain(own.notAllowed);
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      const texts = ANALYZER_LIMITS_TEXT[language];
      expect(Object.values(texts).every((value) => value.length > 0)).toBe(true);
      expect(Object.keys(texts).sort()).toEqual(Object.keys(own).sort());
    }
  });
});
