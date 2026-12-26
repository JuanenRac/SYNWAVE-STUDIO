// =============================================================================
// SYNWAVE - src/views/AnalyzerCampaigns.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The measurement campaigns of the RF analyzer: their switch, the campaigns, the runs, their reports and the
// comparison of two. Reception only.
import { useState } from "react";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { ApiFailure, type Client } from "../api/client";
import { label, type Language, type Texts } from "../i18n";
import { Mark } from "./Marks";
import { MISSING } from "./snapshotParts";
import { usePolled } from "./usePolled";
import { Intro } from "./visual/Intro";

const object = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value.map(object) : []);
const word = (value: unknown): string => (typeof value === "string" && value !== "" ? value : typeof value === "number" ? String(value) : MISSING);

/** "98.0, 100.5" in MHz as whole hertz; null when a part is not a number or there are too many. */
export function frequenciesOf(typed: string): number[] | null {
  const parts = typed.split(",").map((item) => item.trim()).filter(Boolean);
  const hertz = parts.map((item) => Math.round(Number(item) * 1e6));
  return parts.length >= 1 && parts.length <= 200 && hertz.every((value) => Number.isFinite(value) && value > 0) ? hertz : null;
}

/** Hands a report to the browser to keep. */
export function keep(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function AnalyzerCampaigns({ language, text, client, allowed }: { language: Language; text: Texts; client: Client; allowed: boolean }) {
  const own = EXTRA_TEXT[language];
  const [turn, setTurn] = useState(0);
  const { data, missing, failed } = usePolled(() => client.analyzerCampaigns(), [client, turn], 3000);
  const [name, setName] = useState("");
  const [typed, setTyped] = useState("");
  const [every, setEvery] = useState("");
  const [pair, setPair] = useState<[string, string]>(["", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const attempt = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (thrown) {
      setError(label(text, "err", thrown instanceof ApiFailure ? thrown.code : "INTERNAL_FAULT"));
    }
    setBusy(false);
    setTurn((value) => value + 1);
  };
  const order = (body: Record<string, unknown>) => attempt(() => client.orderCampaign(body));
  const report = (path: string, file: string) => attempt(async () => keep(await client.analyzerReport(`${path}&lang=${language}`), file));

  if (missing) return <p className="hint" data-testid="campaigns-unsupported">{own.unsupported}</p>;
  if (data === null) return <p>{failed ? own.failed : own.loading}</p>;
  const state = object(data.campaigns);
  const on = state.enabled === true;
  const running = typeof state.running === "object" && state.running !== null ? object(state.running) : null;
  const campaigns = list(state.campaigns);
  const runs = list(state.runs);
  const save = () => {
    const hertz = frequenciesOf(typed);
    if (hertz === null || name.trim() === "") return setError(own.badFrequencies);
    void order({ action: "save", campaign: { name: name.trim(), enabled: true, frequencies: hertz, blocks: 1, schedule: every === "" ? null : { every_minutes: Number(every) } } });
  };
  return (
    <section data-testid="analyzer-campaigns">
      <Intro language={language}>{own.campaignsHint}</Intro>
      {error !== null && <p role="alert" className="problem">{error}</p>}
      {word(state.error) !== MISSING && <p role="alert" className="problem">{word(state.error)}</p>}
      {state.available === false && <p className="hint">{own.notTunable}</p>}
      <p className="row">
        <Mark shape={on ? "circle" : "dashed"} sign={on ? "✓" : "…"} text={on ? own.on : own.off} />
        {allowed && <button type="button" data-action="campaigns-switch" disabled={busy} onClick={() => void order({ action: "enable", enabled: !on })}>{on ? own.switchOff : own.switchOn}</button>}
      </p>
      {running !== null && (
        <p role="status" data-testid="campaign-running">
          {own.running}: {word(running.campaign)} ({word(running.done)}/{word(running.points)})
          {allowed && <button type="button" data-action="campaign-cancel" disabled={busy} onClick={() => void order({ action: "cancel" })}>{own.cancelRun}</button>}
        </p>
      )}
      <h2>{own.tabCampaigns}</h2>
      {campaigns.length === 0 ? <p className="hint">{own.noCampaigns}</p> : (
        <div className="scroll">
          <table data-testid="campaign-list">
            <thead><tr><th>{own.name}</th><th>{own.points}</th><th /></tr></thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={word(campaign.name)}>
                  <td>{word(campaign.name)}</td><td>{Array.isArray(campaign.frequencies) ? campaign.frequencies.length : MISSING}</td>
                  <td>
                    {allowed && <button type="button" data-action="campaign-run" disabled={busy || !on || running !== null || state.available === false} onClick={() => void order({ action: "run", name: campaign.name })}>{own.run}</button>}
                    {allowed && <button type="button" data-action="campaign-delete" disabled={busy} onClick={() => void order({ action: "delete", name: campaign.name })}>{own.delete}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {allowed && (
        <fieldset data-testid="campaign-form">
          <legend>{own.campaign}</legend>
          <label>{own.name}<input name="campaign-name" value={name} maxLength={64} onChange={(event) => setName(event.target.value)} /></label>
          <label>{own.frequencies}<input name="campaign-frequencies" value={typed} inputMode="decimal" onChange={(event) => setTyped(event.target.value)} /></label>
          <label>{own.every}<input name="campaign-every" value={every} type="number" min={1} onChange={(event) => setEvery(event.target.value)} /></label>
          <button type="button" data-action="campaign-save" disabled={busy} onClick={save}>{own.save}</button>
        </fieldset>
      )}
      <h2>{own.runs}</h2>
      {runs.length === 0 ? <p className="hint">{own.noRuns}</p> : (
        <div className="scroll">
          <table data-testid="campaign-runs">
            <thead><tr><th>{own.campaign}</th><th>{own.started}</th><th>{own.status}</th><th>{own.points}</th><th>{own.origin}</th><th /></tr></thead>
            <tbody>
              {runs.map((run) => (
                <tr key={word(run.id)}>
                  <td>{word(run.campaign)}</td><td>{word(run.started_utc)}</td><td>{word(run.status)}</td><td>{word(run.points)}</td>
                  <td>{run.simulated === false ? word(run.origin) : <Mark shape="triangle" sign="!" tone="attention" text={own.simulated} />}</td>
                  <td>
                    {(["csv", "pdf"] as const).map((format) => (
                      <button key={format} type="button" data-action={`run-${format}`} disabled={busy}
                        onClick={() => void report(`/api/analyzer/campaigns/run?id=${encodeURIComponent(word(run.id))}&format=${format}`, `synwave-campaign-${word(run.id)}.${format}`)}>{format.toUpperCase()}</button>
                    ))}
                    {allowed && <button type="button" data-action="run-delete" disabled={busy} onClick={() => void order({ action: "delete_run", run: run.id })}>{own.delete}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {runs.length > 1 && (
        <fieldset data-testid="campaign-compare">
          <legend>{own.compareTwo}</legend>
          {([0, 1] as const).map((at) => (
            <label key={at}>{at === 0 ? own.before : own.after}
              <select name={`compare-${at}`} value={pair[at]} onChange={(event) => setPair(at === 0 ? [event.target.value, pair[1]] : [pair[0], event.target.value])}>
                <option value="">{MISSING}</option>
                {runs.map((run) => <option key={word(run.id)} value={word(run.id)}>{word(run.campaign)} · {word(run.started_utc)}</option>)}
              </select>
            </label>
          ))}
          {(["csv", "pdf"] as const).map((format) => (
            <button key={format} type="button" data-action={`compare-${format}`} disabled={busy || pair[0] === "" || pair[1] === "" || pair[0] === pair[1]}
              onClick={() => void report(`/api/analyzer/campaigns/compare?a=${encodeURIComponent(pair[0])}&b=${encodeURIComponent(pair[1])}&format=${format}`, `synwave-comparison.${format}`)}>{format.toUpperCase()}</button>
          ))}
        </fieldset>
      )}
    </section>
  );
}
