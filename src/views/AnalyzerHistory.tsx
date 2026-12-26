// =============================================================================
// SYNWAVE - src/views/AnalyzerHistory.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The history of deviation and MPX power that the RF analyzer keeps, with its statistics (ITU-R SM.1268).
import { useState } from "react";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { ApiFailure, type Client } from "../api/client";
import { label, type Language, type Texts } from "../i18n";
import { Mark } from "./Marks";
import { Facts, MISSING } from "./snapshotParts";
import { usePolled } from "./usePolled";
import { Intro } from "./visual/Intro";

/** The most lines drawn and listed: the newest ones. */
const LINES = 240;

const object = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const number = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const shown = (value: unknown, decimals: number, scale = 1) => (number(value) === null ? MISSING : (number(value)! * scale).toFixed(decimals));

/** Peak deviation of each line against 100 kHz, with the line of 77 kHz. */
function Trend({ values, name }: { values: number[]; name: string }) {
  const y = (hertz: number) => 40 - (Math.min(100_000, Math.max(0, hertz)) / 100_000) * 40;
  const points = values.map((value, index) => `${((index / Math.max(1, values.length - 1)) * 100).toFixed(2)},${y(value).toFixed(2)}`).join(" ");
  return (
    <figure className="plot">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={name}>
        <title>{name}</title>
        <line x1="0" x2="100" y1={y(77_000)} y2={y(77_000)} strokeDasharray="2 2" />
        <polyline points={points} />
      </svg>
      <figcaption>{name} · 0…100 kHz · - - 77 kHz</figcaption>
    </figure>
  );
}

export function AnalyzerHistory({ language, text, client, allowed }: { language: Language; text: Texts; client: Client; allowed: boolean }) {
  const own = EXTRA_TEXT[language];
  const [turn, setTurn] = useState(0);
  const { data, missing, failed } = usePolled(() => client.analyzerFmHistory(), [client, turn], 5000);
  const [asked, setAsked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (missing) return <p className="hint" data-testid="history-unsupported">{own.unsupported}</p>;
  if (data === null) return <p>{failed ? own.failed : own.loading}</p>;
  const history = object(data.fm_history);
  const statistics = object(history.statistics);
  const series = (Array.isArray(history.series) ? history.series.map(object) : []).slice(-LINES);
  const verdict = (value: unknown) => value === true ? <Mark shape="circle" sign="✓" text={own.within} />
    : value === false ? <Mark shape="octagon" sign="×" tone="alarm" text={own.exceeded} /> : <Mark shape="dashed" sign="?" tone="attention" text={own.undecided} />;
  const reset = async () => {
    setAsked(false);
    setError(null);
    try {
      await client.resetFmHistory();
    } catch (thrown) {
      setError(label(text, "err", thrown instanceof ApiFailure ? thrown.code : "INTERNAL_FAULT"));
    }
    setTurn((value) => value + 1);
  };
  const peaks = series.map((line) => number(line.peak_deviation_hz)).filter((value): value is number => value !== null);
  return (
    <section data-testid="analyzer-history">
      <Intro language={language}>{own.historyHint}</Intro>
      {history.enabled === false && <p data-testid="history-off">{own.historyOff}</p>}
      {error !== null && <p role="alert" className="problem">{error}</p>}
      <p className="row">{own.deviationVerdict}: {verdict(statistics.deviation_passed)} {own.powerVerdict}: {verdict(statistics.mpx_passed)}</p>
      <Facts name="fm-statistics" rows={[
        [own.covered, shown(statistics.covered_s, 0)], [own.deviation, shown(statistics.peak_deviation_hz, 0)],
        [own.over77, shown(statistics.over_77k_fraction, 4, 100)], [own.maxPower, shown(statistics.mpx_power_max_dbr, 2)],
      ]} />
      {peaks.length > 1 && <Trend values={peaks} name={own.deviation} />}
      {series.length === 0 ? <p className="hint">{own.noLines}</p> : (
        <div className="scroll">
          <table data-testid="history-lines">
            <thead><tr><th>{own.time}</th><th>{own.frequency}</th><th>{own.deviation}</th><th>{own.over77}</th><th>{own.power}</th><th>{own.pilotDeviation}</th><th>{own.rdsDeviation}</th></tr></thead>
            <tbody>
              {[...series].reverse().map((line, index) => (
                <tr key={index}>
                  <td>{typeof line.time_utc === "string" ? new Date(line.time_utc).toLocaleString(language) : MISSING}</td>
                  <td>{shown(line.frequency_hz, 3, 1e-6)}</td><td>{shown(line.peak_deviation_hz, 0)}</td><td>{shown(line.over_77k_fraction, 4, 100)}</td>
                  <td>{shown(line.mpx_power_dbr, 2)}</td><td>{shown(line.pilot_deviation_hz, 0)}</td><td>{shown(line.rds_deviation_hz, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {allowed && (asked ? (
        <span className="confirm" role="alertdialog" aria-label={own.resetAsk}>
          <span>{own.resetAsk}</span>
          <button type="button" data-action="history-reset-confirm" onClick={() => void reset()}>{text.confirm}</button>
          <button data-icon="x" type="button" onClick={() => setAsked(false)}>{text.cancel}</button>
        </span>
      ) : <button type="button" data-action="history-reset" onClick={() => setAsked(true)}>{own.reset}</button>)}
    </section>
  );
}
