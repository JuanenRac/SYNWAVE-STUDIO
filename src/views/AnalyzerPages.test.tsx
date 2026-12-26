// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/AnalyzerPages.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The comparison with SYNWAVE-BROADCAST, the campaigns, the FM history and the
// emergency warning: what they ask, what they send and what they show.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { Client } from "../api/client";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { AnalyzerCampaigns, frequenciesOf } from "./AnalyzerCampaigns";
import { AnalyzerCompare } from "./AnalyzerCompare";
import { AnalyzerHistory } from "./AnalyzerHistory";
import { EwsPanel } from "./EwsPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let box: HTMLDivElement;
let root: Root;
const sent: { path: string; body: Record<string, unknown> }[] = [];

async function render(element: (client: Client) => React.ReactElement, data: Record<string, unknown>) {
  sent.length = 0;
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith("/me")) return new Response(JSON.stringify({ status: "ok", data: { actor: "a", role: "operator", permissions: ["read", "programme"] } }));
    if (typeof init.body === "string") sent.push({ path, body: JSON.parse(init.body) as Record<string, unknown> });
    if (!(path in data)) return new Response(JSON.stringify({ status: "error", error: { code: "NOT_FOUND" } }), { status: 404 });
    return new Response(JSON.stringify({ status: "ok", data: init.method === "POST" ? { resource: {}, ...(data[path] as object) } : data[path] }));
  }) as typeof fetch;
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(element(new Client({ token: "t" }, "http://server.test", transport))));
}

const click = (selector: string) => act(async () => box.querySelector<HTMLElement>(selector)!.click());

afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

describe("generated and received", () => {
  it("puts both sides in one table, with a dash for what is missing", async () => {
    await render((client) => <AnalyzerCompare language="en" client={client} fm={{ telemetry: { mpx: { deviation_peak_hz: 68200 }, rds: { ps: "AIR" } } }} />,
      { "/api/broadcast": { enabled: true, link: "ok", mpx: { deviation_peak_hz: 68000 }, rds_set: { ps: "SYNWAVE" } } });
    const row = (name: string) => [...box.querySelectorAll(`[data-figure="${name}"] td`)].map((cell) => cell.textContent);
    expect(row("deviation_peak_hz")).toEqual(["68000", "68200"]);
    expect(row("power_dbr")).toEqual(["—", "—"]);
    expect(row("ps")).toEqual(["SYNWAVE", "AIR"]);
  });

  it("draws nothing for a server without the route, and says when none is set up", async () => {
    await render((client) => <AnalyzerCompare language="en" client={client} fm={null} />, {});
    expect(box.textContent).toBe("");
    act(() => root.unmount());
    box.remove();
    await render((client) => <AnalyzerCompare language="es" client={client} fm={null} />, { "/api/broadcast": { enabled: false, link: "off" } });
    expect(box.querySelector('[data-testid="compare-off"]')!.textContent).toBe(EXTRA_TEXT.es.compareOff);
  });
});

describe("campaigns", () => {
  it("reads frequencies in MHz", () => {
    expect(frequenciesOf("98, 100.5")).toEqual([98_000_000, 100_500_000]);
    expect(frequenciesOf("98, x")).toBeNull();
    expect(frequenciesOf("")).toBeNull();
  });

  it("sends the switch and marks a run of a synthetic signal", async () => {
    await render((client) => <AnalyzerCampaigns language="en" text={TEXT.en} client={client} allowed />, {
      "/api/analyzer/campaigns": { campaigns: { enabled: false, available: true, running: null, error: null, campaigns: [{ name: "route", frequencies: [1, 2] }],
        runs: [{ id: "r1", campaign: "route", started_utc: "2000-01-01T00:00:00Z", status: "done", simulated: true, points: 2 }] } } });
    expect(box.querySelector('[data-testid="campaign-runs"]')!.textContent).toContain(EXTRA_TEXT.en.simulated);
    expect(box.querySelector<HTMLButtonElement>('[data-action="campaign-run"]')!.disabled).toBe(true);
    await click('[data-action="campaigns-switch"]');
    expect(sent).toEqual([{ path: "/api/analyzer/campaigns", body: { action: "enable", enabled: true } }]);
  });
});

describe("FM history", () => {
  it("shows the verdicts and empties it only after a confirmation", async () => {
    await render((client) => <AnalyzerHistory language="en" text={TEXT.en} client={client} allowed />, {
      "/api/analyzer/fm/history": { fm_history: { enabled: true, statistics: { covered_s: 60, deviation_passed: false, mpx_passed: null }, series: [] } } });
    expect(box.textContent).toContain(EXTRA_TEXT.en.exceeded);
    expect(box.textContent).toContain(EXTRA_TEXT.en.undecided);
    await click('[data-action="history-reset"]');
    expect(sent).toHaveLength(0);
    await click('[data-action="history-reset-confirm"]');
    expect(sent).toEqual([{ path: "/api/analyzer/fm/history", body: { action: "reset" } }]);
  });
});

describe("emergency warning", () => {
  const warning = { enabled: true, active: true, actor: "maria", until: "2000-01-01T00:30:00Z", text: "FLOOD" };

  it("ends the warning in force after a confirmation, and offers no launch", async () => {
    await render((client) => <EwsPanel language="en" text={TEXT.en} client={client} allowed />, { "/api/v1/ews": warning });
    expect(box.textContent).toContain(EXTRA_TEXT.en.ewsActive);
    await click('[data-action="ews-end"]');
    await click('[data-action="ews-end-confirm"]');
    expect(sent.map((item) => [item.body.action, item.body.parameters])).toEqual([["ews.stop", { confirm: true }]]);
  });

  it("is told in the eight languages", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await render((client) => <EwsPanel language={language} text={TEXT[language]} client={client} allowed={false} />, { "/api/v1/ews": { enabled: false, active: false } });
      expect(box.querySelector('[data-testid="ews-state"]')!.textContent).toContain(EXTRA_TEXT[language].ewsDisabled);
      act(() => root.unmount());
      box.remove();
    }
    await render((client) => <EwsPanel language="en" text={TEXT.en} client={client} allowed={false} />, {});
  });
});
