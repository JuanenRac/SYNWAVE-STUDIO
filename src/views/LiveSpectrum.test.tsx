// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/LiveSpectrum.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The live spectrum: markers and their difference, zoom, pause, max hold and
// average, export, and that synthetic data is written on the picture.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LANGUAGE_NAMES, type Language } from "../i18n";
import { average, bandsIn, binAt, columns, csv, HISTORY, maxHold, merge, pan, zoom, FULL, type Axis, type Frame } from "../spectrumMath";
import { SPECTRUM_TEXT } from "../spectrumText";
import { LiveSpectrum, measured } from "./LiveSpectrum";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const frame = (sequence: number, levels: number[]): Frame => ({ sequence, levels, simulated: true });
// Nine bins of 1 kHz around 98 MHz; the strongest is the one at the centre.
const axis: Axis = { first: 97_996_000, step: 1000, bins: 9, absolute: true };
const quiet = [-90, -90, -90, -90, -20, -90, -90, -90, -90];

function documents(sequence: number, levels = quiet, simulated: boolean | null = true) {
  return {
    spectrum: { sequence, simulated, spectrum: { center_hz: 98_000_000, first_offset_hz: -4000, bin_hz: 1000, levels, max_hold: levels, average: levels } },
    waterfall: { sequence, simulated, rows: [{ sequence, levels, center_hz: 98_000_000, simulated }] },
  };
}

describe("the arithmetic of the live spectrum", () => {
  it("zooms around a point, stays inside the span and pans", () => {
    const close = zoom(FULL, 4, 0.5, 1024);
    expect(close).toEqual({ from: 0.375, to: 0.625 });
    expect(zoom(close, 0.01, 0.5, 1024)).toEqual(FULL);
    expect(pan(close, 10)).toEqual({ from: 0.75, to: 1 });
    expect(pan(close, -10)).toEqual({ from: 0, to: 0.25 });
    const least = zoom(FULL, 1e9, 0, 160);
    expect(least.to - least.from).toBeCloseTo(0.1);
  });

  it("keeps the strongest of each column, and the nearest bin when there are more columns than bins", () => {
    expect(columns([0, -10, -20, -30, -40, -50], FULL, 2)).toEqual([0, -30]);
    expect(columns([0, -10], FULL, 4)).toEqual([0, 0, -10, -10]);
  });

  it("holds the maximum and averages power, not decibels", () => {
    const frames = [frame(1, [-10, -80]), frame(2, [-30, -20])];
    expect(maxHold(frames, null)).toEqual([-10, -20]);
    expect(maxHold(frames, [-5, -90])).toEqual([-5, -20]);
    expect(maxHold([], null)).toBeNull();
    expect(average(frames, 8)![0]).toBeCloseTo(-12.97, 2);
    expect(average(frames, 1)).toEqual([-30, -20]);
  });

  it("adds only new frames, starts again when the numbers go back, and keeps a bounded history", () => {
    const held = [frame(5, [0]), frame(6, [0])];
    expect(merge(held, [frame(5, [1]), frame(6, [1])])).toBe(held);
    expect(merge(held, [frame(6, [1]), frame(7, [1])]).map((item) => item.sequence)).toEqual([5, 6, 7]);
    expect(merge(held, [frame(1, [1])]).map((item) => item.sequence)).toEqual([1]);
    expect(merge([], Array.from({ length: HISTORY + 10 }, (_, index) => frame(index, [0])))).toHaveLength(HISTORY);
  });

  it("names the FM band and the DAB blocks in view", () => {
    expect(bandsIn(97e6, 99e6).map((band) => band.name)).toEqual(["FM 87.5–108"]);
    expect(bandsIn(227.3e6, 227.4e6).map((band) => band.name)).toEqual(["DAB 12C"]);
    expect(bandsIn(400e6, 401e6)).toEqual([]);
    expect(binAt(axis, 98_000_000)).toBe(4);
    expect(binAt(axis, 99_000_000)).toBeNull();
  });

  it("writes the CSV with the origin of the data, and offsets when the tuning is unknown", () => {
    const lines = csv(axis, quiet, null, quiet, true).split("\n");
    expect(lines[0]).toBe("frequency_hz,level_dbfs_relative,max_hold_dbfs,average_dbfs,simulated,calibrated");
    expect(lines[1]).toBe("97996000,-90.00,,-90.00,true,false");
    expect(csv({ ...axis, absolute: false }, quiet, null, null, null)).toContain("offset_hz");
  });

  it("reads the documents of the analyzer, and nothing from one without a spectrum", () => {
    const { spectrum, waterfall } = documents(3);
    expect(measured(spectrum, waterfall)!.axis).toEqual(axis);
    expect(measured(spectrum, waterfall)!.frames.map((item) => item.sequence)).toEqual([3]);
    expect(measured({ spectrum: null }, waterfall)).toBeNull();
    expect(measured({ spectrum: { levels: quiet } }, waterfall)).toBeNull();
  });
});

let box: HTMLDivElement;
let root: Root;
let written: string[];
let saved: { name: string; blob: Blob }[];
beforeEach(() => {
  written = [];
  saved = [];
  const context: Record<string, unknown> = { fillText: (text: string) => written.push(text), measureText: () => ({ width: 10 }) };
  for (const name of ["fillRect", "setTransform", "setLineDash", "beginPath", "moveTo", "lineTo", "stroke", "strokeRect", "save", "restore"]) context[name] = () => undefined;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 1000, height: 520 } as DOMRect);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) => done(new Blob(["png"], { type: "image/png" })));
  let blob: Blob | null = null;
  URL.createObjectURL = (value) => { blob = value as Blob; return "blob:x"; };
  URL.revokeObjectURL = () => undefined;
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { saved.push({ name: this.download, blob: blob! }); });
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.restoreAllMocks();
});

const show = (sequence: number, levels = quiet, simulated: boolean | null = true, language: Language = "en") => {
  const { spectrum, waterfall } = documents(sequence, levels, simulated);
  act(() => root.render(<LiveSpectrum language={language} spectrum={spectrum} waterfall={waterfall} />));
};
const find = <T extends Element = HTMLElement>(selector: string) => box.querySelector<T>(selector)!;
const press = (selector: string) => act(() => find(selector).click());
const cells = (marker: string) => [...box.querySelectorAll(`[data-marker="${marker}"] td`)].map((cell) => cell.textContent);
const canvas = () => find<HTMLCanvasElement>("canvas");
/** The plot starts 46 units from the left and is 946 wide on a canvas of 1000. */
const at = (share: number) => 46 + share * 946;
const pointer = (type: string, clientX: number, pointerId = 1) => act(() => {
  canvas().dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX }), { pointerId }));
});
const click = (share: number) => { pointer("pointerdown", at(share)); pointer("pointerup", at(share)); };

describe("the live spectrum", () => {
  it("places two markers with a click and gives their difference", () => {
    show(1);
    click(0.5);
    click(0.75);
    expect(cells("1")).toEqual(["98.000 MHz", "-20.0 dBFS", "-20.0 dBFS"]);
    expect(cells("2")).toEqual(["98.002 MHz", "-90.0 dBFS", "-90.0 dBFS"]);
    expect(cells("delta")).toEqual(["2.0 kHz", "-70.0 dB", "—"]);
    expect(written).toContain("M1 98.000 MHz");
    press('[data-action="marker-clear"]');
    expect(cells("1")[0]).toBe("—");
    press('[data-action="marker-peak"]');
    expect(cells("1")[0]).toBe("98.000 MHz");
  });

  it("zooms with the buttons, the wheel and the keys, and a drag moves the view without marking", () => {
    // Enough bins for the zoom to have room.
    show(1, Array.from({ length: 256 }, () => -90));
    const view = () => [find('[data-testid="live-spectrum"]').getAttribute("data-from"), find('[data-testid="live-spectrum"]').getAttribute("data-to")];
    press('[data-action="zoom-in"]');
    expect(view()).toEqual(["0.2500", "0.7500"]);
    pointer("pointerdown", at(0.5));
    pointer("pointermove", at(0.7));
    pointer("pointerup", at(0.7));
    expect(view()).toEqual(["0.1500", "0.6500"]);
    expect(cells("1")[0]).toBe("—");
    act(() => { canvas().dispatchEvent(new WheelEvent("wheel", { clientX: at(0), deltaY: -100, cancelable: true })); });
    expect(view()).toEqual(["0.1500", "0.5500"]);
    act(() => { canvas().dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true })); });
    expect(view()).toEqual(["0.0000", "1.0000"]);
    act(() => { canvas().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
    expect(cells("1")[0]).not.toBe("—");
    press('[data-action="zoom-out"]');
    expect(view()).toEqual(["0.0000", "1.0000"]);
  });

  it("does not follow the analyzer while paused, and keeps the maximum until it is restarted", () => {
    const loud = quiet.map((level, index) => (index === 4 ? -10 : level));
    show(1);
    click(0.5);
    press('[data-action="pause"]');
    show(2, loud);
    expect(cells("1")[1]).toBe("-20.0 dBFS");
    expect(canvas().getAttribute("data-rows")).toBe("1");
    expect(find('[data-testid="live-paused"]').textContent).toContain(SPECTRUM_TEXT.en.paused);
    press('[data-action="pause"]');
    expect(cells("1")[1]).toBe("-10.0 dBFS");
    show(3);
    expect(cells("1")).toEqual(["98.000 MHz", "-20.0 dBFS", "-10.0 dBFS"]);
    expect(canvas().getAttribute("data-rows")).toBe("3");
    press('[data-action="reset-traces"]');
    show(4);
    expect(cells("1")[2]).toBe("-20.0 dBFS");
  });

  it("exports the spectrum as CSV and as a picture that says it is simulated", async () => {
    show(1);
    press('[data-action="export-csv"]');
    written = [];
    press('[data-action="export-png"]');
    expect(saved.map((file) => file.name)).toEqual(["synwave-spectrum.csv", "synwave-spectrum.png"]);
    expect(await saved[0]!.blob.text()).toContain("98000000,-20.00,-20.00,-20.00,true,false");
    expect(written).toContain(SPECTRUM_TEXT.en.simulated.toUpperCase());
  });

  it("writes the origin on the saved picture only, in the eight languages, and nothing over received data", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      written = [];
      show(1, quiet, true, language);
      expect(written).not.toContain(SPECTRUM_TEXT[language].simulated.toUpperCase());
      press('[data-action="export-png"]');
      expect(written).toContain(SPECTRUM_TEXT[language].simulated.toUpperCase());
    }
    written = [];
    show(1, quiet, null);
    expect(find('[data-testid="live-origin"]').textContent).toContain(SPECTRUM_TEXT.en.unknownOrigin);
    act(() => root.unmount());
    root = createRoot(box);
    written = [];
    show(1, quiet, false);
    expect(box.querySelector('[data-testid="live-origin"]')).toBeNull();
    expect(written).not.toContain(SPECTRUM_TEXT.en.simulated.toUpperCase());
  });
});
