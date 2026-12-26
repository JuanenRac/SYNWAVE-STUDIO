// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Broadcast.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The FM and DAB panels: what is missing is a dash and never a zero, what does
// not come from hardware says so, and old or unusable snapshots are not shown as current.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import type { DabChain, DabSnapshot, FmSnapshot } from "../api/types";
import { CHAIN_TEXT } from "../chainText";
import { BROADCAST_TEXT } from "../broadcastText";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { Dab } from "./Dab";
import { Fm } from "./Fm";
import { SimulationScope } from "./Simulated";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const fm: FmSnapshot = {
  origin: "SIMULATED", quality: "VALID", channel: 1, timestamp: "2000-01-01T00:00:00Z", frequency_hz: 100_500_000, on_air: false,
  input: { source: "simulated-tone", level_left_dbfs: -12, level_right_dbfs: null, peak_left_dbfs: -6, peak_right_dbfs: null, silence: false },
  processing: { preemphasis_us: 50, stereo: true, limiter: false },
  mpx: { deviation_peak_hz: 68000, power_dbr: -1.5, pilot_deviation_hz: 6750, pilot_frequency_hz: 19000, rds_deviation_hz: null,
    spectrum: { start_hz: 0, step_hz: 500, level_db: [-12, -20, -70] } },
  rds: { enabled: true, pi: "E123", ps: "EXAMPLE", rt: "A text", pty: 0, tp: false, ta: null, ms: true, ct: null, af_hz: [101_000_000],
    groups_per_second: 11.4, block_error_rate: null },
};

const dab: DabSnapshot = {
  origin: "SIMULATED", quality: "VALID", channel: 2, timestamp: "2000-01-01T00:00:00Z", block: "12C", frequency_hz: 227_360_000, on_air: false,
  ensemble: { eid: "4FFF", ecc: "E1", label: "Simulated", short_label: null, mode: 1 }, capacity: { total_cu: 864, used_cu: 168 },
  subchannels: [{ id: 0, start_cu: 0, size_cu: 96, bitrate_kbps: 128, protection: { profile: "EEP_A", level: 3 } }],
  services: [{ sid: "4FF1", label: "One", short_label: null, kind: "AUDIO", codec: "DAB_PLUS", subchannel_ids: [0], programme_type: 10, language: 9,
    audio: { level_left_dbfs: -14, level_right_dbfs: null, silence: false }, dls: "Now", slideshow: false }],
  fic: { fibs: 30, crc_errors: 0 }, msc: { frames: 10, rs_corrected: 0, rs_uncorrected: 0, au_crc_errors: 0 },
  eti: { active: true, frames: 10, frame_bytes: 6144, fct: 10, fp: 2, crc_errors: 0, lost_frames: 0 },
  edi: { active: false, transport: null, destination: null, pft: null, fec: null, packets: null, lost_packets: null, bits_per_second: null },
  tist: { present: false, ticks: null, offset_ms: null }, errors: { input_underruns: 0, input_losses: 0, late_frames: 0 },
};

let box: HTMLDivElement;
let root: Root;
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.useRealTimers();
});

async function render(panel: "fm" | "dab", channels: unknown[], language: Language = "en", status = 200, extra: object = {}) {
  let failing = false;
  const transport = (async () => new Response(JSON.stringify(status === 200 && !failing
    ? { status: "ok", data: { channels, ...extra } } : { status: "error", error: { code: "NOT_FOUND" } }), { status: failing ? 500 : status })) as typeof fetch;
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  const View = panel === "fm" ? Fm : Dab;
  const client = new Client({ token: "t" }, "http://server.test", transport);
  await act(async () => root.render(<SimulationScope language={language}><View language={language} text={TEXT[language]} client={client} /></SimulationScope>));
  return { fail: () => { failing = true; } };
}
const facts = (name: string) => [...box.querySelectorAll(`[data-facts="${name}"] dd`)].map((item) => item.textContent);

describe("the FM panel", () => {
  it("marks what is simulated and writes a dash for what is missing", async () => {
    await render("fm", [fm]);
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
    expect(facts("carrier")).toEqual(["100.50 MHz", "No"]);
    expect([...box.querySelectorAll('[data-testid="level-value"]')].map((item) => item.textContent)).toEqual(["-12 dBFS", "—"]);
    expect(box.querySelectorAll('[data-testid="vu"]')).toHaveLength(1);
    expect(facts("mpx").at(-1)).toBe("—");
    expect(facts("rds")).toContain("EXAMPLE");
    // PTY 0 is a real value and stays a zero; a TA that is not known is a dash.
    expect(facts("rds")[4]).toBe("0");
    expect(facts("rds")[6]).toBe("—");
    expect(box.querySelector(".spectrum polyline")!.getAttribute("points")!.split(" ")).toHaveLength(3);
  });

  it("shows no figure of a snapshot without quality", async () => {
    await render("fm", [{ ...fm, quality: "UNAVAILABLE", origin: "HARDWARE" }]);
    expect(box.querySelector('[data-testid="simulation-notice"]')).toBeNull();
    expect(facts("mpx").every((value) => value === "—")).toBe(true);
    expect(box.querySelector(".spectrum")).toBeNull();
    expect(box.querySelector("meter")).toBeNull();
  });

  it("says when what it shows stopped arriving", async () => {
    vi.useFakeTimers();
    const server = await render("fm", [fm]);
    server.fail();
    await act(async () => { await vi.advanceTimersByTimeAsync(4000); });
    expect(box.querySelector('[data-channel="1"]')!.getAttribute("data-quality")).toBe("STALE");
    expect(box.textContent).toContain(TEXT.en.notFresh);
  });

  it("tells an older server from a failure, and a server without channels", async () => {
    await render("fm", [], "es", 404);
    expect(box.querySelector('[role="alert"]')!.textContent).toBe(BROADCAST_TEXT.es.tooOld);
    act(() => root.unmount());
    box.remove();
    await render("fm", [], "es");
    expect(box.textContent).toContain(BROADCAST_TEXT.es.none);
  });
});

describe("the DAB panel", () => {
  it("shows the ensemble, the services, the capacity, ETI and EDI", async () => {
    await render("dab", [dab]);
    expect(box.querySelector('[data-testid="capacity"]')!.textContent).toContain("168 / 864 CU");
    expect(box.querySelector('[data-testid="services"] [data-sid="4FF1"]')!.textContent).toContain("-14 / — dBFS");
    expect(facts("eti")).toEqual(["Yes", "10", "6144", "10", "2", "0", "0"]);
    expect(facts("edi")).toEqual(["No", "—", "—", "—", "—", "—", "—", "—"]);
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
  });

  it("is written in the eight languages without an empty text", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(BROADCAST_TEXT[language])).toEqual(Object.keys(BROADCAST_TEXT.en));
      expect(Object.values(BROADCAST_TEXT[language]).every((value) => value.length > 0)).toBe(true);
    }
    await render("dab", [dab], "ja");
    expect(box.textContent).toContain(BROADCAST_TEXT.ja.capacity);
  });
});

const chain: DabChain = {
  link: "ok", origin: "SIMULATED", age_ms: 1500, timestamp_utc: "2000-01-01T00:00:00.000Z", state: "running", uptime_s: 12,
  ensemble: { eid: "4FFF", label: "Laboratory", short_label: null }, frames: 500, alarms: 0, restarts: 3, stalls: 0,
  processes: [{ name: "mux", state: "running", restarts: 1, stalls: 0, last_exit: null, uptime_s: 3 }],
  subchannels: [{ id: 1, source: "silence", bitrate_kbps: 64, input_state: "ok", underruns: 0, encoder_frames: null }],
};

describe("the DAB chain card", () => {
  it("is not there when the server does not report the chain", async () => {
    await render("dab", [dab]);
    expect(box.querySelector('[data-testid="chain"]')).toBeNull();
  });

  it("shows the ensemble, sub-channels, frames, restarts and age, told by the one notice", async () => {
    await render("dab", [dab], "en", 200, { chain });
    expect(facts("chain")).toEqual(["Current", "1.5 s", "Running", "Laboratory", "—", "4FFF", "500", "3", "0", "0"]);
    expect(box.querySelector('[data-testid="chain-subchannels"] tbody tr')!.textContent).toBe("1Silence64Data arriving0—");
    expect(box.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
  });

  it("shows the destinations, the live changes and the encoder levels only when they are reported", async () => {
    const [first] = chain.subchannels!;
    await render("dab", [dab], "en", 200, { chain: {
      ...chain, multiplex_updates: 2, multiplex_refused: null,
      subchannels: [{ ...first!, input_state: "disabled", level_left: 32767, level_right: 3277 }],
      destinations: [{ id: 3, kind: "tcp", enabled: true, packets: 40, errors: 1, connected: true, connections: 2, discarded: 0 }],
    } });
    const row = box.querySelector('[data-testid="chain-subchannels"] tbody tr')!.textContent!;
    expect(row).toContain("Switched off");
    expect(row).toContain("0 dBFS");
    expect(row).toContain("-20 dBFS");
    expect(box.querySelector('[data-testid="chain-destinations"] tbody tr')!.textContent).toBe("3TCPYes401Yes20");
    expect(facts("chain")).toContain("2");
  });

  it("writes no figure of statistics that are old", async () => {
    await render("dab", [dab], "es", 200, { chain: { ...chain, link: "stale", age_ms: 60_000 } });
    expect(facts("chain")).toEqual([CHAIN_TEXT.es.link_stale, "60.0 s", "—", "—", "—", "—", "—", "—", "—", "—"]);
    expect(box.querySelector('[data-testid="chain-subchannels"]')).toBeNull();
  });

  it("drops the figures when the answers stop arriving", async () => {
    vi.useFakeTimers();
    const server = await render("dab", [dab], "en", 200, { chain });
    server.fail();
    await act(async () => { await vi.advanceTimersByTimeAsync(4000); });
    expect(facts("chain")).toEqual([CHAIN_TEXT.en.link_old, "—", "—", "—", "—", "—", "—", "—", "—", "—"]);
  });

  it("is written in the eight languages without an empty text", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(CHAIN_TEXT[language])).toEqual(Object.keys(CHAIN_TEXT.en));
      expect(Object.values(CHAIN_TEXT[language]).every((value) => value.length > 0)).toBe(true);
    }
  });
});
