// =============================================================================
// SYNWAVE - src/views/History.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the server kept of one reading: the mean of each span with its lowest and
// highest, and the CSV file of the period. A span without a good figure is a gap.
import { useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { HistorySeries } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { PANEL_TEXT } from "../panelText";
import { unitText } from "../quantities";
import { Mark } from "./Marks";

export interface HistoryChoice {
  key: string;
  metric: string;
  instance: string | undefined;
  name: string;
}

const PERIODS = [["h1", 1], ["h6", 6], ["h24", 24], ["d7", 168]] as const;
export const HISTORY_ASKED = 240;

const fill = (template: string, ...values: (string | number)[]) =>
  values.reduce<string>((done, value, index) => done.replace(`{${index}}`, String(value)), template);

function Graph({ series, name }: { series: HistorySeries; name: string }) {
  const known = series.points.filter((point) => point.value !== null);
  const low = Math.min(...known.map((point) => point.min ?? point.value!));
  const span = Math.max(...known.map((point) => point.max ?? point.value!)) - low || 1;
  const start = Date.parse(series.from);
  const length = Date.parse(series.to) - start || 1;
  const x = (time: string) => Math.min(100, Math.max(0, ((Date.parse(time) - start) / length) * 100)).toFixed(2);
  const y = (value: number) => (48 - ((value - low) / span) * 46).toFixed(2);
  const runs: string[][] = [[]];
  for (const point of series.points) {
    if (point.value === null) runs.push([]);
    else runs.at(-1)!.push(`${x(point.t)},${y(point.value)}`);
  }
  return (
    <svg className="graph" data-testid="history-graph" viewBox="0 0 100 50" preserveAspectRatio="none" role="img" aria-label={name}>
      <title>{name}</title>
      {series.thinned && known.map((point) => (
        point.min === null || point.max === null || point.min === point.max ? null
          : <line key={point.t} x1={x(point.t)} x2={x(point.t)} y1={y(point.min)} y2={y(point.max)} />
      ))}
      {runs.filter((run) => run.length > 0).map((run, index) => (
        run.length === 1
          ? <circle key={index} cx={run[0]!.split(",")[0]} cy={run[0]!.split(",")[1]} r="0.6" />
          : <polyline key={index} points={run.join(" ")} />
      ))}
    </svg>
  );
}

export function History({ language, text, client, choices }: { language: Language; text: Texts; client: Client; choices: HistoryChoice[] }) {
  const own = PANEL_TEXT[language];
  const [chosen, setChosen] = useState("");
  const [hours, setHours] = useState(1);
  const [result, setResult] = useState<{ series: HistorySeries; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [busy, setBusy] = useState(false);
  const choice = choices.find((item) => item.key === chosen) ?? choices[0];
  if (choice === undefined) return null;

  const since = () => new Date(Date.now() - hours * 3_600_000).toISOString().replace(/\.\d+Z$/, "Z");
  const ask = async (run: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setTruncated(false);
    try {
      await run();
    } catch (failure) {
      const code = failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT";
      setResult(null);
      setError(code === "NOT_FOUND" ? own.noHistoryRoute : `${own.historyFailed} ${label(text, "err", code)}`);
    }
    setBusy(false);
  };
  const show = () => ask(async () => {
    const { data } = await client.history(choice.metric, choice.instance, since(), HISTORY_ASKED);
    if (!Array.isArray(data.points)) throw new ApiFailure("INTERNAL_FAULT");
    setResult({ series: data, name: choice.name });
  });
  const save = () => ask(async () => {
    const { data } = await client.historyExport([choice.key], since());
    const url = URL.createObjectURL(new Blob([data.csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = data.filename;
    link.click();
    URL.revokeObjectURL(url);
    setTruncated(data.truncated);
  });

  const figures = result === null ? [] : result.series.points.flatMap((point) => (point.value === null ? [] : [point.min ?? point.value, point.max ?? point.value]));
  const when = (time: string) => new Date(time).toLocaleString(language);
  return (
    <div className="history">
      <h2>{own.history}</h2>
      <div className="row">
        <label>{own.reading}
          <select name="history-reading" value={choice.key} onChange={(event) => setChosen(event.target.value)}>
            {choices.map((item) => <option key={item.key} value={item.key}>{item.name}</option>)}
          </select>
        </label>
        <label>{own.period}
          <select name="history-period" value={hours} onChange={(event) => setHours(Number(event.target.value))}>
            {PERIODS.map(([key, value]) => <option key={key} value={value}>{own[key]}</option>)}
          </select>
        </label>
        <button type="button" data-action="show-history" disabled={busy} onClick={() => void show()}>{own.show}</button>
        <button type="button" data-action="export-history" disabled={busy} onClick={() => void save()}>{own.exportCsv}</button>
      </div>
      {error !== null && <p role="alert" className="problem">{error}</p>}
      {truncated && <p role="status">{own.truncated}</p>}
      {result !== null && (figures.length === 0 ? <p data-testid="history-empty">{own.noHistory}</p> : (
        <>
          <p>{result.name} ({unitText(result.series.unit)})</p>
          {result.series.origin !== "HARDWARE" && <p><Mark shape="triangle" sign="!" tone="attention" text={text.simulatedReading} /></p>}
          <Graph series={result.series} name={result.name} />
          <p data-testid="history-range">{fill(own.range, Math.min(...figures), Math.max(...figures), when(result.series.from), when(result.series.to))}</p>
        </>
      ))}
    </div>
  );
}
