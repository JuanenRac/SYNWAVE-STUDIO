// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Analyzer.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The panel of the RF analyzer and the notice channels: what is synthetic says so,
// what is missing is a dash and never a zero, and what stops arriving is old.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ANALYZER_TEXT } from "../analyzerText";
import { Client } from "../api/client";
import type { Action } from "../api/types";
import { CHANNEL_TEXT } from "../channelText";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { colour } from "../spectrumMath";
import { SPECTRUM_TEXT } from "../spectrumText";
import { TUNING_TEXT } from "../tuningText";
import { Analyzer, fold, LIVE_POLL_MS } from "./Analyzer";
import { NoticeChannels } from "./NoticeChannels";
import { SimulationScope } from "./Simulated";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const head = { state: "ok", error: null, sequence: 3, age_s: 1.4, stale: false, origin: "synthetic", simulated: true, level_unit: "dBFS", calibrated: false };
const mask = { limits: "other_cases", exceeded: true, worst_margin_db: -4.5, worst_offset_hz: 970000, simulated: true, measured_at: "2000-01-01T00:00:00Z" };

function answers() {
  const wrap = (reading: unknown) => ({ enabled: true, link: "ok", link_age_ms: 100, reading });
  return {
    "/api/v1/analyzer": { ...wrap({
      ...head, frequency_hz: 227_360_000, clipped_fraction: 0, overload: false,
      channel: { power_dbfs: -12.34, peak_dbfs: -20, peak_offset_hz: 0, occupied_bandwidth_hz: 1_536_000, floor_dbfs_per_bin: null, snr_estimate_db: 31.26 },
      signals: [{ frequency_hz: 227_360_000, width_hz: 1_536_000, power_dbfs: -12.3, snr_estimate_db: null, band: "dab_band_iii", dab_block: "12C", partial: true }],
    }), mask },
    "/api/v1/analyzer/spectrum": wrap({ ...head, spectrum: { first_offset_hz: -1000, bin_hz: 1000, levels: [-80, -20, -200] } }),
    "/api/v1/analyzer/waterfall": wrap({ ...head, rows: [{ levels: [-80, -20, -60] }, { levels: [-70, -30, -50] }] }),
    "/api/v1/analyzer/fm": wrap({ ...head, fm: { status: "not_an_fm_frequency" } }),
    "/api/v1/analyzer/dab": wrap({ ...head, dab: {
      status: "ok", sync: { frequency_offset_hz: 12.4, frames_analysed: 2 }, occupancy: { occupied_bandwidth_hz: 1_537_000, active_carriers: 1536, carriers: 1536, null_depth_db: 20 },
      mer_db: null, mask: { status: "ok", masks: { critical_area: { passed: false, worst_margin_db: -4.5, worst_offset_hz: 970000 } } },
      multiplex: { ensemble: { eid: "4FFF", ecc: null, label: "Test" }, capacity: { total_cu: 864, used_cu: null }, services: [{ sid: "4FF1", label: null, codec: "DAB_PLUS" }], fic: { fibs: 30, crc_errors: 0 } },
    } }),
  } as Record<string, unknown>;
}

let box: HTMLDivElement;
let root: Root;
let drawn: number;
beforeEach(() => {
  drawn = 0;
  const context: Record<string, unknown> = { fillRect: () => { drawn += 1; }, measureText: () => ({ width: 10 }) };
  for (const name of ["setTransform", "setLineDash", "beginPath", "moveTo", "lineTo", "stroke", "strokeRect", "fillText", "save", "restore"]) context[name] = () => undefined;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function render(element: (client: Client) => React.ReactElement, data: Record<string, unknown>) {
  const asked: { method: string; path: string; body?: Record<string, unknown> }[] = [];
  let failing = 0;
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = new URL(String(input)).pathname;
    asked.push({ method: init.method ?? "GET", path, ...(typeof init.body === "string" ? { body: JSON.parse(init.body) as Record<string, unknown> } : {}) });
    if (path.endsWith("/me")) return new Response(JSON.stringify({ status: "ok", data: { actor: "a", role: "administrator", permissions: ["read", "administer"] } }));
    if (failing) return new Response(JSON.stringify({ status: "error", error: { code: failing === 404 ? "NOT_FOUND" : "INVALID_STATE" } }), { status: failing });
    return new Response(JSON.stringify({ status: "ok", data: init.method === "POST" ? { resource: { queued: true } } : data[path] }));
  }) as typeof fetch;
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  const client = new Client({ token: "t" }, "http://server.test", transport);
  await act(async () => root.render(<SimulationScope language="en">{element(client)}</SimulationScope>));
  return { asked, fail: (status: number) => { failing = status; } };
}

const analyzer = (language: Language = "en") => (client: Client) => <Analyzer language={language} text={TEXT[language]} client={client} />;
const channels = (permissions: Action[], language: Language = "en") => (client: Client) =>
  <NoticeChannels language={language} text={TEXT[language]} client={client} me={{ actor: "a", role: "administrator", permissions }} />;
const facts = (name: string) => [...box.querySelectorAll(`[data-facts="${name}"] dd`)].map((item) => item.textContent);

describe("the panel of the RF analyzer", () => {
  it("shows the measurement, marked as synthetic, with a dash for what was not measured", async () => {
    await render(analyzer(), answers());
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
    expect(box.textContent).toContain("uncalibrated");
    expect(facts("channel").slice(0, 2)).toEqual(["227.360 MHz", "-12.3 dBFS"]);
    expect(facts("channel")[5]).toBe("—");
    expect(box.querySelector('[data-testid="mask-verdict"]')!.textContent).toContain(ANALYZER_TEXT.en.maskExceeded);
    expect(box.querySelectorAll(".plot polyline")).toHaveLength(0);
    expect(box.querySelector('[data-testid="live-origin"]')).toBeNull();
    expect(box.querySelector("canvas")!.getAttribute("data-rows")).toBe("2");
    expect(drawn).toBeGreaterThan(100);
    expect(box.querySelector('[data-testid="fm-status"]')!.textContent).toBe(ANALYZER_TEXT.en.status_not_an_fm_frequency);
    expect(facts("analyzer-dab")[0]).toBe("—");
    expect(facts("analyzer-multiplex")).toEqual(["Test", "4FFF", "—", "—", "30", "0"]);
    expect(box.querySelector('[data-mask="other_cases"]')!.textContent).toBe(`${ANALYZER_TEXT.en.otherCases}———`);
  });

  it("draws the constellation and the echoes, and lists the signals", async () => {
    const data = answers();
    Object.assign((data["/api/v1/analyzer/dab"] as { reading: { dab: object } }).reading.dab, {
      snr_db: 28.5, constellation: { i: [0.7, -0.7, 9], q: [0.7, -0.7, -9] }, impulse_response: { step_us: 0.5, first_us: -64, level_db: [-60, 0, -40] } });
    await render(analyzer(), data);
    expect(box.querySelectorAll(".plot polyline")).toHaveLength(1);
    expect(facts("channel")[6]).toBe("31.3 dB");
    expect(facts("analyzer-dab")[1]).toBe("28.5 dB");
    expect(box.querySelectorAll(".constellation circle")).toHaveLength(3);
    expect(box.querySelectorAll(".constellation circle")[2]!.getAttribute("cx")).toBe("1.600");
    expect(box.textContent).toContain("-64…-63 µs");
    const row = [...box.querySelectorAll('[data-testid="analyzer-signals"] td')].map((cell) => cell.textContent);
    expect(row).toEqual(["227.360 MHz", `1536 kHz (${ANALYZER_TEXT.en.partial})`, "-12.3 dBFS", "—", `${ANALYZER_TEXT.en.band_dab_band_iii} · 12C`]);
  });

  it("asks the large documents again only for a new measurement, and shows what stops arriving as old", async () => {
    vi.useFakeTimers();
    const data = answers();
    const { asked, fail } = await render(analyzer(), data);
    const measured = () => asked.filter((item) => item.path.startsWith("/api/v1/analyzer"));
    expect(measured()).toHaveLength(5);
    await act(async () => { await vi.advanceTimersByTimeAsync(LIVE_POLL_MS); });
    expect(measured()).toHaveLength(6);
    fail(500);
    await act(async () => { await vi.advanceTimersByTimeAsync(8000); });
    expect(box.querySelector('[data-testid="analyzer-reading"]')!.getAttribute("data-old")).toBe("true");
    expect(box.textContent).toContain(TEXT.en.notFresh);
  });

  it("shows nothing but the reason when there is no reading, in the eight languages", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await render(analyzer(language), { "/api/v1/analyzer": { enabled: false, link: "off", link_age_ms: null, reading: null,
        mask: { ...mask, exceeded: null, measured_at: null } } });
      expect(box.querySelector('[data-testid="analyzer-link"]')!.textContent).toContain(ANALYZER_TEXT[language].link_off);
      expect(box.querySelector('[data-testid="analyzer-reading"]')).toBeNull();
      expect(box.querySelector('[data-testid="mask-verdict"]')).toBeNull();
      act(() => root.unmount());
      box.remove();
    }
    await render(analyzer(), {});
  });

  it("says that an older server does not offer it", async () => {
    vi.useFakeTimers();
    const { fail } = await render(analyzer(), answers());
    fail(404);
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(box.textContent).toContain(ANALYZER_TEXT.en.tooOld);
  });

  it("folds many bins keeping the strongest, and draws stronger levels lighter", () => {
    expect(fold([1, 5, 2, 3], 2)).toEqual([5, 3]);
    expect(fold([1, 2], 4)).toEqual([1, 2]);
    expect(colour(-500)).toBe(colour(-120));
    expect(colour(0)).not.toBe(colour(-120));
  });
});

/** React reads a field from its own setter: this one is noticed. */
function type(field: HTMLInputElement | HTMLSelectElement, value: string) {
  const prototype = field instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(field, value);
  field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
}

function tunable(tunableNow = true) {
  const data = answers();
  const summary = data["/api/v1/analyzer"] as { reading: Record<string, unknown> };
  summary.reading.tuning = { tunable: tunableNow, frequency_hz: 98_000_000, sample_rate_hz: 1_024_000, gain_db: 20, spans_hz: [1_024_000, 2_048_000] };
  return data;
}

const tuner = (permissions: Action[]) => (client: Client) =>
  <Analyzer language="en" text={TEXT.en} client={client} me={{ actor: "a", role: "engineer", permissions }} />;
const field = <T extends Element = HTMLInputElement>(name: string) => box.querySelector(`[name="${name}"]`) as unknown as T;

describe("the tuner of the RF analyzer", () => {
  it("sends only what was changed, as numbers, and never an order to the transmitter", async () => {
    const { asked } = await render(tuner(["read", "configure"]), tunable());
    expect(box.querySelector('[data-testid="tuner-readout"]')!.textContent).toContain("98.000");
    const apply = box.querySelector<HTMLButtonElement>('.tuner button[type="submit"]')!;
    expect(apply.disabled).toBe(true);
    await act(async () => type(field("tuner-frequency"), "101.3"));
    await act(async () => type(field<HTMLSelectElement>("tuner-width"), "2048000"));
    await act(async () => apply.click());
    expect(asked.filter((one) => one.method === "POST")).toEqual([
      { method: "POST", path: "/api/analyzer/tuning", body: { frequency_hz: 101_300_000, sample_rate_hz: 2_048_000 } },
    ]);
    expect(box.querySelector(".tuner")!.textContent).toContain(TUNING_TEXT.en.sent);
  });

  it("steps and picks a DAB block, refuses figures out of range and says a refusal", async () => {
    const { asked, fail } = await render(tuner(["read", "configure"]), tunable());
    await act(async () => box.querySelector<HTMLButtonElement>('button[aria-label="Up 1 MHz"]')!.click());
    expect(field("tuner-frequency").value).toBe("99");
    await act(async () => type(field<HTMLSelectElement>("tuner-block"), "227.36"));
    expect(field("tuner-frequency").value).toBe("227.36");
    const apply = box.querySelector<HTMLButtonElement>('.tuner button[type="submit"]')!;
    await act(async () => type(field("tuner-frequency"), "5"));
    await act(async () => apply.click());
    expect(box.querySelector(".tuner")!.textContent).toContain(TUNING_TEXT.en.invalid);
    expect(asked.filter((one) => one.method === "POST")).toHaveLength(0);
    await act(async () => type(field("tuner-gain"), "31"));
    await act(async () => type(field("tuner-frequency"), "100"));
    fail(409);
    await act(async () => apply.click());
    expect(box.querySelector(".tuner")!.textContent).toContain(TUNING_TEXT.en.refused);
  });

  it("is open to the maintenance account, which may not configure", async () => {
    await render((client) => <Analyzer language="en" text={TEXT.en} client={client} me={{ actor: "a", role: "service", permissions: ["read"] }} />, tunable());
    expect(field("tuner-frequency").disabled).toBe(false);
    expect(box.querySelector(".tuner")!.textContent).not.toContain(TUNING_TEXT.en.notAllowed);
  });

  it("is locked for a role that only reads and for a recording", async () => {
    await render(tuner(["read"]), tunable());
    expect(field("tuner-frequency").disabled).toBe(true);
    expect(box.querySelector(".tuner")!.textContent).toContain(TUNING_TEXT.en.notAllowed);
    act(() => root.unmount());
    box.remove();
    await render(tuner(["read", "configure"]), tunable(false));
    expect(field("tuner-frequency").disabled).toBe(true);
    expect(box.querySelector(".tuner")!.textContent).toContain(TUNING_TEXT.en.notTunable);
  });
});

const view = {
  min_severity: "ERROR", escalate_minutes: 0, channels: [
    { id: "webhook", enabled: true, waiting: 0, sent: 2, dropped: 0, failing: false, last_sent_at: null, last_error: "status 500" },
    { id: "syslog", enabled: false, waiting: 0, sent: 0, dropped: 0, failing: false, last_sent_at: null, last_error: null },
  ],
};

describe("the notice channels", () => {
  it("shows each channel, without figures for one that is off, and lets an administrator test it", async () => {
    const { asked } = await render(channels(["read", "administer"]), { "/api/v1/notifications": view });
    const row = (id: string) => [...box.querySelectorAll(`[data-channel="${id}"] td`)].map((cell) => cell.textContent);
    expect(row("webhook").slice(2, 5)).toEqual(["0", "2", "0"]);
    expect(row("webhook")[1]).toContain(CHANNEL_TEXT.en.retrying);
    expect(row("syslog").slice(2, 7)).toEqual(["—", "—", "—", "—", "—"]);
    expect(box.querySelectorAll('[data-action="test-channel"]')).toHaveLength(1);
    await act(async () => box.querySelector<HTMLButtonElement>('[data-action="test-channel"]')!.click());
    const order = asked.find((request) => request.method === "POST")!;
    expect(order.path).toBe("/api/v1/notifications/test");
    expect(order.body).toMatchObject({ action: "notifications.test", target: "webhook", parameters: { channel: "webhook" } });
    expect(box.querySelector('[data-testid="channel-outcome"]')!.textContent).toContain("Webhook");
  });

  it("offers no test to other roles, and says why a test was refused", async () => {
    await render(channels(["read"]), { "/api/v1/notifications": view });
    expect(box.querySelector('[data-action="test-channel"]')).toBeNull();
    expect(box.textContent).toContain(CHANNEL_TEXT.en.testAdmin);
    act(() => root.unmount());
    box.remove();
    const { fail } = await render(channels(["read", "administer"]), { "/api/v1/notifications": view });
    fail(409);
    await act(async () => box.querySelector<HTMLButtonElement>('[data-action="test-channel"]')!.click());
    expect(box.querySelector('[data-testid="channel-outcome"]')!.textContent).toBe(TEXT.en.err_INVALID_STATE);
  });
});
