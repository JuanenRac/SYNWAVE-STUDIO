// =============================================================================
// SYNWAVE - src/views/Glance.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The readings that matter, at a glance, from the telemetry the dashboard already
// has. The same rules as the table below: a missing value is a dash, an old one
// says so, and whatever is not from hardware is marked as simulated. A reading
// the server does not send has no tile. It only reads.
import type { Reading } from "../api/types";
import { GLANCE_TEXT, type GlanceKey } from "../glanceText";
import { label, type Language, type Texts } from "../i18n";
import { shownReading, shownValue } from "../model";
import { metricFeature, useProfile } from "../profile";
import { isReal, readingKey, unitText } from "../quantities";
import { QualityMark } from "./Marks";
import { Simulated } from "./Simulated";

export const GLANCE_GROUPS: readonly { id: GlanceKey; tiles: readonly (readonly [metric: string, name: GlanceKey])[] }[] = [
  { id: "pa", tiles: [["pa.forward_power", "forward"], ["pa.reflected_power", "reflected"], ["pa.vswr", "vswr"], ["pa.module_temperature", "paTemp"]] },
  { id: "supply", tiles: [["supply.input_voltage", "inVoltage"], ["supply.input_current", "inCurrent"], ["supply.total_power", "consumption"], ["psu.output_voltage", "psuVoltage"]] },
  { id: "signal", tiles: [["frequency.carrier", "carrier"], ["frequency.reference_error", "refError"], ["fm.deviation_peak", "deviation"], ["fm.pilot_deviation", "pilot"]] },
  { id: "dab", tiles: [["dab.capacity_used", "capacity"], ["dab.lost_frames", "lostFrames"], ["dab.edi_lost_packets", "lostPackets"], ["dab.mer", "mer"]] },
];

/** A large frequency is read in MHz or kHz; every other figure is written as it arrives. */
export function glanceFigure(value: string, unit: string): { value: string; unit: string } {
  const number = Number(value);
  if (unit === "Hz" && Number.isFinite(number)) {
    if (Math.abs(number) >= 1_000_000) return { value: String(Number((number / 1_000_000).toFixed(3))), unit: "MHz" };
    if (Math.abs(number) >= 1000) return { value: String(Number((number / 1000).toFixed(2))), unit: "kHz" };
  }
  return { value, unit: unitText(unit) };
}

export function Glance({ language, text, readings, since }: {
  language: Language;
  text: Texts;
  readings: Reading[];
  /** Milliseconds since the telemetry arrived. */
  since: number;
}) {
  const own = GLANCE_TEXT[language];
  const has = useProfile();
  const groups = GLANCE_GROUPS.map((group) => ({
    id: group.id,
    tiles: group.tiles.filter(([metric]) => has(metricFeature(metric))).flatMap(([metric, name]) => readings.filter((reading) => reading.metric_id === metric).map((reading) => ({ name, reading }))),
  })).filter((group) => group.tiles.length > 0);
  if (groups.length === 0) return null;
  return (
    <section className="glance" data-testid="glance" aria-label={own.title}>
      <h2>{own.title}</h2>
      <div className="glance-groups">
        {groups.map((group) => (
          <div key={group.id} className="glance-group" data-group={group.id}>
            <h3>{own[group.id === "signal" && !has("fm") ? "signalNoFm" : group.id]}</h3>
            <div className="tiles">
              {group.tiles.map(({ name, reading }) => {
                const shown = shownReading(reading, since);
                const written = shownValue(shown);
                const figure = written === null ? null : glanceFigure(written, reading.unit);
                const several = group.tiles.filter((other) => other.name === name).length > 1;
                return (
                  <div key={readingKey(reading)} className="tile" data-kpi={readingKey(reading)} data-quality={shown.quality} data-old={shown.quality === "STALE" || undefined}>
                    <span className="tile-name">{own[name]}{several && reading.instance !== undefined ? ` · ${reading.instance}` : ""}</span>
                    <span className="tile-value">{figure === null ? "—" : <>{figure.value} <small>{figure.unit}</small></>}</span>
                    {shown.quality !== "VALID" && <QualityMark quality={shown.quality} text={label(text, "q", shown.quality)} />}
                    <Simulated when={figure !== null && !isReal(reading)} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
