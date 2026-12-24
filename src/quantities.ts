// =============================================================================
// SYNWAVE - src/quantities.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the panels make of the catalog of quantities of SYNWAVE-CORE and of the
// readings, without React: scales, levels against the provisional limits and the
// history of this session. A reading without a value is a gap, never a zero.
import type { QuantityCatalog, QuantitySpec, Reading } from "./api/types";

/** The unit as it is written for a person. */
export const unitText = (unit: string) => (unit === "degC" ? "°C" : unit);

/** Points kept of each quantity since the page was opened. */
export const HISTORY_POINTS = 300;

export const readingKey = (reading: Reading) => (reading.instance === undefined ? reading.metric_id : `${reading.metric_id}#${reading.instance}`);

/** Only a reading that says it comes from hardware; a missing origin is not a real reading. */
export const isReal = (reading: Reading) => reading.origin === "HARDWARE";

export type Level = "low_alarm" | "low_warning" | "high_warning" | "high_alarm";

/** The provisional limit a value is beyond, the gravest first; null when it is within them. */
export function levelOf(spec: QuantitySpec, value: number): Level | null {
  const { low_alarm: lowAlarm, low_warning: lowWarning, high_warning: highWarning, high_alarm: highAlarm } = spec.limits;
  if (lowAlarm !== null && value < lowAlarm) return "low_alarm";
  if (highAlarm !== null && value > highAlarm) return "high_alarm";
  if (lowWarning !== null && value < lowWarning) return "low_warning";
  if (highWarning !== null && value > highWarning) return "high_warning";
  return null;
}

/** 1, 2 or 5 times a power of ten, at or above the number. */
export function niceCeiling(number: number): number {
  if (!(number > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(number));
  return ([1, 2, 5, 10].find((step) => step * power >= number) ?? 10) * power;
}

/**
 * The ends of the meter of a quantity. The ranges of the catalog are far wider than any one
 * installation, so the scale follows the limits and what has been seen.
 */
export function scaleOf(spec: QuantitySpec, seen: number[]): { min: number; max: number } {
  if (spec.unit === "%") return { min: 0, max: 100 };
  const limits = Object.values(spec.limits).filter((limit): limit is number => limit !== null);
  const highest = Math.max(0, ...limits.map((limit) => limit * 1.15), ...seen.map((value) => value * 1.25));
  const lowest = Math.min(0, ...seen);
  return { min: lowest < 0 ? -niceCeiling(-lowest) : 0, max: niceCeiling(highest) };
}

export type Trend = Map<string, (number | null)[]>;

/** The trend with one more sample of each reading. */
export function addSamples(trend: Trend, readings: Reading[]): Trend {
  const next: Trend = new Map(trend);
  for (const reading of readings) {
    const key = readingKey(reading);
    const value = reading.quality === "VALID" && typeof reading.value === "number" ? reading.value : null;
    next.set(key, [...(next.get(key) ?? []), value].slice(-HISTORY_POINTS));
  }
  return next;
}

/** The readings of some groups of the catalog, in the order of the catalog and then of the instance. */
export function inGroups(catalog: QuantityCatalog, readings: Reading[], group: string): { spec: QuantitySpec; readings: Reading[] }[] {
  return catalog.quantities
    .filter((spec) => spec.group === group)
    .map((spec) => ({
      spec,
      readings: readings.filter((reading) => reading.metric_id === spec.id)
        .sort((a, b) => (a.instance ?? "").localeCompare(b.instance ?? "", "en", { numeric: true })),
    }))
    .filter((entry) => entry.readings.length > 0);
}
