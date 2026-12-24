// =============================================================================
// SYNWAVE - src/spectrumMath.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The arithmetic of the live spectrum, without a screen: the frames held, max
// hold and average, zoom and pan, the bands on the axis and the CSV. Levels are
// relative and uncalibrated; a level that was not measured is never made up.

/** One measured block, as a row of the waterfall of the analyzer. */
export interface Frame {
  sequence: number;
  levels: number[];
  simulated: boolean | null;
}

/** The frequency axis: bin k is at `first + k * step` hertz. Without a tuning the frequencies are offsets from the centre. */
export interface Axis {
  first: number;
  step: number;
  bins: number;
  absolute: boolean;
}

/** The part of the span that is looked at, as shares of it from 0 to 1. */
export interface View {
  from: number;
  to: number;
}

export const FULL: View = { from: 0, to: 1 };
/** Fewest bins across the screen. */
const NARROWEST = 16;
/** Frames kept for the waterfall, max hold and average. */
export const HISTORY = 240;

export const spanOf = (axis: Axis) => axis.step * Math.max(1, axis.bins - 1);
export const frequencyAt = (axis: Axis, view: View, share: number) => axis.first + spanOf(axis) * (view.from + (view.to - view.from) * share);
export const shareOf = (axis: Axis, view: View, hz: number) => ((hz - axis.first) / spanOf(axis) - view.from) / (view.to - view.from);

/** The bin of a frequency, or null when it is outside the span. */
export function binAt(axis: Axis, hz: number): number | null {
  const index = Math.round((hz - axis.first) / axis.step);
  return index >= 0 && index < axis.bins ? index : null;
}

function placed(from: number, width: number): View {
  const start = Math.min(1 - width, Math.max(0, from));
  return { from: start, to: start + width };
}

/** `factor` above 1 looks closer; what is under `anchor` (a share of the view) stays there. */
export function zoom(view: View, factor: number, anchor: number, bins: number): View {
  const least = Math.min(1, NARROWEST / Math.max(1, bins));
  const width = Math.min(1, Math.max(least, (view.to - view.from) / factor));
  return placed(view.from + (view.to - view.from) * anchor - width * anchor, width);
}

/** Moves the view by a share of its own width. */
export const pan = (view: View, by: number): View => placed(view.from + (view.to - view.from) * by, view.to - view.from);

/** One value for each of `columns` columns across the view: the strongest bin of the column, or the nearest when there are fewer bins. */
export function columns(levels: number[], view: View, count: number): number[] {
  const last = levels.length - 1;
  const at = (share: number) => (view.from + (view.to - view.from) * share) * last;
  return Array.from({ length: count }, (_, column) => {
    const low = at((column - 0.5) / Math.max(1, count - 1));
    const high = at((column + 0.5) / Math.max(1, count - 1));
    const from = Math.max(0, Math.ceil(low));
    const to = Math.min(last, Math.floor(high));
    if (to < from) return levels[Math.min(last, Math.max(0, Math.round((low + high) / 2)))]!;
    let strongest = levels[from]!;
    for (let index = from + 1; index <= to; index += 1) strongest = Math.max(strongest, levels[index]!);
    return strongest;
  });
}

/** Adds the frames not yet held, oldest first. Numbers that go back mean the analyzer started again: the old ones are dropped. */
export function merge(held: Frame[], incoming: Frame[]): Frame[] {
  if (incoming.length === 0) return held;
  const newest = held.at(-1)?.sequence ?? -1;
  const before = incoming.at(-1)!.sequence < newest ? [] : held;
  const last = before.at(-1)?.sequence ?? -1;
  const fresh = incoming.filter((frame) => frame.sequence > last);
  return fresh.length === 0 && before === held ? held : [...before, ...fresh].slice(-HISTORY);
}

/** The strongest level of each bin over the frames and, when given, over what the analyzer already held. */
export function maxHold(frames: Frame[], seed: number[] | null): number[] | null {
  const all = [...frames.map((frame) => frame.levels), ...(seed === null ? [] : [seed])];
  if (all.length === 0) return null;
  return all[0]!.map((_, bin) => all.reduce((strongest, levels) => Math.max(strongest, levels[bin]!), -Infinity));
}

/** The mean power, not the mean of the decibels, of the last `depth` frames. */
export function average(frames: Frame[], depth: number): number[] | null {
  const used = frames.slice(-depth);
  if (used.length === 0) return null;
  return used[0]!.levels.map((_, bin) => {
    const power = used.reduce((sum, frame) => sum + 10 ** (frame.levels[bin]! / 10), 0) / used.length;
    return Math.round(1000 * Math.log10(power)) / 100;
  });
}

/** The DAB blocks of band III (EN 50248 centre frequencies, in kHz). Each one is 1.536 MHz wide. */
export const DAB_BLOCKS: [string, number][] = [
  ["5A", 174928], ["5B", 176640], ["5C", 178352], ["5D", 180064], ["6A", 181936], ["6B", 183648], ["6C", 185360], ["6D", 187072],
  ["7A", 188928], ["7B", 190640], ["7C", 192352], ["7D", 194064], ["8A", 195936], ["8B", 197648], ["8C", 199360], ["8D", 201072],
  ["9A", 202928], ["9B", 204640], ["9C", 206352], ["9D", 208064], ["10A", 209936], ["10B", 211648], ["10C", 213360], ["10D", 215072],
  ["11A", 216928], ["11B", 218640], ["11C", 220352], ["11D", 222064], ["12A", 223936], ["12B", 225648], ["12C", 227360], ["12D", 229072],
  ["13A", 230784], ["13B", 232496], ["13C", 234208], ["13D", 235776], ["13E", 237488], ["13F", 239200],
];

export interface Band {
  name: string;
  from: number;
  to: number;
}

/** What has a name between two frequencies: the FM broadcast band and the DAB blocks. */
export function bandsIn(from: number, to: number): Band[] {
  const all: Band[] = [
    { name: "FM 87.5–108", from: 87_500_000, to: 108_000_000 },
    ...DAB_BLOCKS.map(([name, khz]) => ({ name: `DAB ${name}`, from: khz * 1000 - 768_000, to: khz * 1000 + 768_000 })),
  ];
  return all.filter((band) => band.to > from && band.from < to);
}

/** A frequency for the screen: MHz when the tuning is known, else kHz from the centre. */
export const written = (axis: Axis, hz: number) => (axis.absolute ? `${(hz / 1e6).toFixed(3)} MHz` : `${(hz / 1000).toFixed(1)} kHz`);

/** The whole span as CSV, one line for each bin. */
export function csv(axis: Axis, latest: number[], max: number[] | null, mean: number[] | null, simulated: boolean | null): string {
  const origin = simulated === null ? "unknown" : String(simulated);
  const cell = (values: number[] | null, index: number) => (values === null ? "" : values[index]!.toFixed(2));
  const head = `${axis.absolute ? "frequency_hz" : "offset_hz"},level_dbfs_relative,max_hold_dbfs,average_dbfs,simulated,calibrated`;
  const rows = latest.map((level, index) => `${(axis.first + index * axis.step).toFixed(0)},${level.toFixed(2)},${cell(max, index)},${cell(mean, index)},${origin},false`);
  return [head, ...rows, ""].join("\n");
}

/** From dark through red to white as the level rises, so that strength is also lightness. */
export function colour(level: number, floor = -120, ceiling = 0): string {
  const share = (Math.min(ceiling, Math.max(floor, level)) - floor) / (ceiling - floor);
  return `hsl(${Math.round(260 + share * 130) % 360} 85% ${Math.round(6 + share * 88)}%)`;
}
