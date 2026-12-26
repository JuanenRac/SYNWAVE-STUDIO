// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/AudioProcessor.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The audio processor page: what it says it controls, what a role may do, what is
// sent, and the meters channel.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Client } from "../api/client";
import { watchProcessor, type ProcessorFrame, type ProcessorView } from "../api/processor";
import { TEXT } from "../i18n";
import { AudioProcessor } from "./AudioProcessor";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let box: HTMLDivElement;
let root: Root;
beforeEach(() => {
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

const one = <T extends Element = HTMLElement>(selector: string) => box.querySelector<T>(selector)!;
const press = (selector: string) => act(async () => one(selector).click());
const which = () => one('[data-testid="processor-which"]').textContent;
const lit = () => Array.from(box.querySelectorAll(".proc-stage[data-active]"), (stage) => stage.getAttribute("data-stage"));

const names = (one: string) => ({ en: one, es: one, de: one, fr: one, it: one, ja: one, zh: one, pt: one });
const VIEW: ProcessorView = {
  simulated: true,
  catalog: {
    preset_name_max: 32,
    bands: {
      fm: { names: names("FM processor of synwave-fm"), stages: [{ id: "agc", names: names("AGC leveller"), switch: "agc", params: [{ key: "agc_target_db", type: "number", min: -40, max: -6, step: 1, unit: "dB", count: 1, names: names("Target") }] }] },
      dab: { names: names("DAB leveller of SYNWAVE-MUX"), stages: [{ id: "true_peak", names: names("True-peak limiter"), switch: null, params: [] }] },
    },
  },
  units: [
    { id: "fm:1", band: "fm", channel: 1, on: false, bypass: false, values: { agc: false, agc_target_db: -18 }, config_lines: ["agc = off"] },
    { id: "dab:1", band: "dab", channel: 1, on: false, bypass: false, values: {}, config_lines: [] },
  ],
  presets: [{ id: "factory:fm:music", band: "fm", name: "Music", names: names("Music") }],
};

const LEVELS = { peak_dbfs: [-8, -9], rms_dbfs: [-18, -19] };
const FRAME: ProcessorFrame = {
  unit: "fm:1", seq: 1, simulated: true, on: true, bypass: false, active: ["agc"], input: LEVELS, output: LEVELS,
  loudness: { momentary_lufs: -19, short_lufs: -20, integrated_lufs: -21 },
  reduction: { agc_gain_db: 2, band_reduction_db: null, limiter_reduction_db: null, leveller_gain_db: null },
  spectrum: { bands_hz: [63, 1000], input_db: [-30, -25], output_db: [-28, -23] },
  mpx: { deviation_peak_hz: 50_000, limit_hz: 75_000, pilot_hz: 6750, power_dbr: -1 },
};

async function show(permissions: string[]) {
  const processorChange = vi.fn(async () => ({ data: VIEW.units[0] }));
  const client = { session: { token: "t" }, processor: vi.fn(async () => ({ data: VIEW })), processorChange, audio: vi.fn(async () => ({ data: { listen: false, sources: [] } })) } as unknown as Client;
  const watch: typeof watchProcessor = (_token, unit, onFrame) => {
    if (unit === "fm:1") onFrame(FRAME);
    return () => {};
  };
  await act(async () => root.render(<AudioProcessor language="en" text={TEXT.en} client={client} me={{ actor: "a", role: "operator", permissions } as never} watch={watch} />));
  return { processorChange };
}

describe("the audio processor page", () => {
  it("says which processor is controlled and lights only what is processing", async () => {
    await show(["read", "programme"]);
    expect(which()).toContain("synwave-fm");
    expect(lit()).toEqual(["agc"]);
    await press('[role="tab"]:nth-of-type(2)');
    expect(which()).toContain("SYNWAVE-MUX");
    expect(lit()).toEqual([]);
  });

  it("sends the switch, the bypass and a setting", async () => {
    const { processorChange } = await show(["read", "programme"]);
    await press(".proc-power");
    expect(processorChange).toHaveBeenLastCalledWith("fm:1", { on: true });
    await press(".proc-bypass");
    expect(processorChange).toHaveBeenLastCalledWith("fm:1", { bypass: true });
    const target = one<HTMLInputElement>('input[aria-label="Target"]');
    await act(async () => {
      target.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(target, "-14");
      target.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => target.blur());
    expect(processorChange).toHaveBeenLastCalledWith("fm:1", { values: { agc_target_db: -14 } });
  });

  it("lets a role that only reads look and not change", async () => {
    await show(["read"]);
    expect(one<HTMLButtonElement>(".proc-power").disabled).toBe(true);
    expect(box.querySelector(".proc-save")).toBeNull();
  });
  it("asks for the meters after the snapshot and drops what is not a frame", () => {
    const sent: unknown[] = [];
    const frames: unknown[] = [];
    const socket = { send: (data: string) => sent.push(JSON.parse(data)), close: () => {}, onopen: null as (() => void) | null, onmessage: null as ((message: { data: unknown }) => void) | null, onclose: null };
    const stop = watchProcessor("tok", "fm:1", (frame) => frames.push(frame), () => socket, "ws://x/ws");
    socket.onopen!();
    socket.onmessage!({ data: JSON.stringify({ type: "snapshot" }) });
    expect(sent).toEqual([{ type: "auth", token: "tok" }, { type: "meters", unit: "fm:1" }]);
    for (const data of ["null", "x", JSON.stringify({ type: "processor", frame: { unit: "fm:1" } }), JSON.stringify({ type: "processor", frame: FRAME })]) socket.onmessage!({ data });
    expect(frames).toHaveLength(1);
    stop();
  });
});
