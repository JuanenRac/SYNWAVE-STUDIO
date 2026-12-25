// =============================================================================
// Broadcast instruments - src/instruments/ballistics.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// How the instruments move, with nothing of the browser in it: the time is
// always given. Readings arrive some times a second and the screen draws sixty,
// so each value glides from the last reading to the new one over the time that
// passed between them, and on top of that each instrument has its own ballistics:
// a peak programme meter rises at once and falls slowly, a VU needle has weight.

/** 20 dB in 1.7 s, the fall of a digital peak programme meter (IEC 60268-18). */
export const PPM_FALL_DB_S = 20 / 1.7;
export const PPM_ATTACK_MS = 5;
/** The averaging of the RMS bar: 99 % of a step in 300 ms, like a VU meter. */
export const RMS_TAU_MS = 65;
export const HOLD_MS = 1500;
/** 0 VU on the needle, in dBFS: the EBU R68 alignment level, unless another one is chosen. */
export const VU_REFERENCE_DBFS = -18;
export const VU_REFERENCES = [-20, -18, -14, -12, -9] as const;

/** The gap between two readings that is believed: never shorter than a frame or two, never a whole second. */
export const MIN_GLIDE_MS = 24;
export const MAX_GLIDE_MS = 600;

export interface Glide {
  from: number;
  to: number;
  since: number;
  duration: number;
}

export const glideRest = (value: number): Glide => ({ from: value, to: value, since: 0, duration: MIN_GLIDE_MS });

export function glideAt(glide: Glide, now: number): number {
  const part = Math.min(1, Math.max(0, (now - glide.since) / glide.duration));
  return glide.from + (glide.to - glide.from) * part;
}

/** A new reading: the glide starts where the drawing is now and ends at the reading one interval later. */
export function glideTo(glide: Glide, value: number, now: number, intervalMs?: number): Glide {
  const measured = intervalMs ?? now - glide.since;
  return { from: glideAt(glide, now), to: value, since: now, duration: Math.min(MAX_GLIDE_MS, Math.max(MIN_GLIDE_MS, measured)) };
}

/** A first order approach: how far a value gets towards its target in a time. */
export const approach = (value: number, target: number, elapsedMs: number, tauMs: number): number =>
  value + (target - value) * (1 - Math.exp(-Math.max(0, elapsedMs) / tauMs));

/** The peak bar: at once upwards, at a fixed rate downwards. */
export function ppm(shown: number, target: number, elapsedMs: number, fallPerS: number = PPM_FALL_DB_S): number {
  if (target >= shown) return approach(shown, target, elapsedMs, PPM_ATTACK_MS);
  return Math.max(target, shown - (fallPerS * Math.max(0, elapsedMs)) / 1000);
}

export interface Held {
  value: number;
  at: number;
}

/** The highest point: it stays for HOLD_MS and then comes down at the rate of the bar. */
export function hold(held: Held, shown: number, now: number, elapsedMs: number, fallPerS: number = PPM_FALL_DB_S): Held {
  if (shown >= held.value) return { value: shown, at: now };
  if (now - held.at <= HOLD_MS) return held;
  return { value: Math.max(shown, held.value - (fallPerS * Math.max(0, elapsedMs)) / 1000), at: held.at };
}

export interface Needle {
  position: number;
  speed: number;
}

// A damped spring: 99 % of a step in 300 ms with little more than 1 % of overshoot, as the VU standard asks.
const NEEDLE_OMEGA = 13;
const NEEDLE_DAMPING = 0.81;

/** The needle a moment later; long pauses are cut in steps of a few milliseconds so that it cannot fly off. */
export function swing(needle: Needle, target: number, elapsedMs: number): Needle {
  let { position, speed } = needle;
  let left = Math.min(500, Math.max(0, elapsedMs)) / 1000;
  while (left > 0) {
    const step = Math.min(0.004, left);
    speed += (NEEDLE_OMEGA * NEEDLE_OMEGA * (target - position) - 2 * NEEDLE_DAMPING * NEEDLE_OMEGA * speed) * step;
    position += speed * step;
    left -= step;
  }
  return { position, speed };
}

/** The face of a VU meter: the needle goes with the amplitude, from 0 at rest to 1 at +3 VU. */
export function vuPosition(dbfs: number | null, reference: number = VU_REFERENCE_DBFS): number {
  if (dbfs === null || !Number.isFinite(dbfs)) return 0;
  return Math.min(1.05, 10 ** ((dbfs - reference - 3) / 20));
}

export const FLOOR_DB = -60;
// The marks of a level meter: more room for the levels that matter.
const DB_POINTS: readonly (readonly [number, number])[] = [[-60, 0], [-50, 0.08], [-40, 0.18], [-30, 0.31], [-20, 0.49], [-12, 0.66], [-6, 0.81], [0, 1]];
export const DB_MARKS = DB_POINTS.map(([db]) => db);

/** Where a level stands on a meter, 0 at the floor (or with no level) and 1 at full scale. */
export function dbPosition(level: number | null | undefined): number {
  if (level === null || level === undefined || !Number.isFinite(level) || level <= FLOOR_DB) return 0;
  if (level >= 0) return 1;
  const next = DB_POINTS.findIndex(([db]) => db >= level);
  const [high, top] = DB_POINTS[next]!;
  const [low, bottom] = DB_POINTS[next - 1]!;
  return bottom + ((level - low) / (high - low)) * (top - bottom);
}

export type Zone = "ok" | "warn" | "over";

/** The zones of a level: green up to the alignment level, amber up to the permitted maximum, red above. */
export const DB_ZONES: readonly (readonly [number, Zone])[] = [[FLOOR_DB, "ok"], [-18, "warn"], [-9, "over"]];

export function zoneOf(zones: readonly (readonly [number, Zone])[], value: number): Zone {
  let zone = zones[0]![1];
  for (const [from, next] of zones) if (value >= from) zone = next;
  return zone;
}
