// =============================================================================
// SYNWAVE - src/views/AnalyzerCompare.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What SYNWAVE-BROADCAST generates beside what the RF analyzer received, under the same names and units.
import { EXTRA_TEXT, type ExtraKey } from "../broadcastAnalyzerText";
import type { Client } from "../api/client";
import type { Language } from "../i18n";
import { Mark } from "./Marks";
import { MISSING } from "./snapshotParts";
import { usePolled } from "./usePolled";
import { Intro } from "./visual/Intro";

const object = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const shown = (value: unknown, decimals: number): string =>
  typeof value === "number" && Number.isFinite(value) ? value.toFixed(decimals) : typeof value === "string" && value !== "" ? value : MISSING;

const FIGURES: readonly (readonly [field: string, name: ExtraKey, decimals: number])[] = [
  ["deviation_peak_hz", "deviation", 0], ["power_dbr", "power", 1], ["pilot_deviation_hz", "pilotDeviation", 0],
  ["pilot_frequency_hz", "pilotFrequency", 1], ["rds_deviation_hz", "rdsDeviation", 0],
];

/** `fm` is the FM reading of the analyzer, or nothing while there is none. */
export function AnalyzerCompare({ language, client, fm }: { language: Language; client: Client; fm: unknown }) {
  const own = EXTRA_TEXT[language];
  const { data, missing } = usePolled(() => client.broadcast(), [client], 2000);
  // A server without this route draws nothing.
  if (missing || data === null || typeof data.link !== "string") return null;
  const mpx = object(data.mpx);
  const telemetry = object(object(fm).telemetry);
  const received = object(telemetry.mpx);
  const rdsGenerated = object(data.rds_set);
  const rdsReceived = object(telemetry.rds);
  const texts: readonly (readonly [string, string])[] = [["pi", "PI"], ["ps", "PS"], ["rt", own.radiotext], ["pty", "PTY"]];
  return (
    <section data-testid="analyzer-compare">
      <h2>{own.compare}</h2>
      <Intro language={language}>{own.compareHint}</Intro>
      {data.enabled !== true ? <p className="hint" data-testid="compare-off">{own.compareOff}</p> : (
        <>
          {data.link === "stale" && <p><Mark shape="dashed" sign="…" tone="attention" text={own.compareStale} /></p>}
          {data.link === "unreadable" && <p role="alert" className="problem">{own.compareUnread}</p>}
          <div className="scroll">
            <table data-testid="compare-table" data-old={data.link !== "ok"}>
              <thead><tr><th>{own.figure}</th><th>{own.generated}</th><th>{own.received}</th></tr></thead>
              <tbody>
                {FIGURES.map(([field, name, decimals]) => (
                  <tr key={field} data-figure={field}><th scope="row">{own[name]}</th><td>{shown(mpx[field], decimals)}</td><td>{shown(received[field], decimals)}</td></tr>
                ))}
                {texts.map(([field, name]) => (
                  <tr key={field} data-figure={field}><th scope="row">{name}</th><td>{shown(rdsGenerated[field], 0)}</td><td>{shown(rdsReceived[field], 0)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
