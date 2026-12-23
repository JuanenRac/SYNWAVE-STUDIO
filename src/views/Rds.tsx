// =============================================================================
// SYNWAVE - src/views/Rds.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// RDS: what would be on air, the traffic announcements and the settings. The
// server holds every rule; none of this reaches the transmitter.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, RdsSettings, RdsView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { RDS_TEXT, type RdsTexts } from "../rdsText";

export const RDS_POLL_MS = 5000;

/** The settings as they are typed: the frequencies are one text. */
type Form = Omit<RdsSettings, "af" | "other_stations"> & { af: string; other_stations: (Omit<RdsSettings["other_stations"][number], "af"> & { af: string })[] };

const toForm = (settings: RdsSettings): Form => ({
  ...settings, af: settings.af.join(" "), other_stations: settings.other_stations.map((station) => ({ ...station, af: station.af.join(" ") })),
});

/** What is not a number is sent as it is, so that the server refuses it instead of losing it. */
export const frequencies = (text: string): number[] =>
  text.split(/[\s;]+/).filter(Boolean).map((item) => (/^\d+(\.\d+)?$/.test(item) ? Number(item) : (item as unknown as number)));

const fromForm = (form: Form): RdsSettings => ({
  ...form, af: frequencies(form.af), other_stations: form.other_stations.map((station) => ({ ...station, af: frequencies(station.af) })),
});

function Check({ name, text, checked, onChange }: { name: string; text: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="check"><input type="checkbox" name={name} checked={checked} onChange={(event) => onChange(event.target.checked)} />{text}</label>;
}

function Field({ name, text, value, max, onChange }: { name: string; text: string; value: string; max?: number; onChange: (value: string) => void }) {
  return <label>{text}<input name={name} maxLength={max} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function Type({ name, own, value, onChange }: { name: string; own: RdsTexts; value: number; onChange: (value: number) => void }) {
  return <label>{own.pty}<input name={name} type="number" min={0} max={31} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

export function Rds({ text, language, client, me }: { text: Texts; language: Language; client: Client; me: Identity | null }) {
  const own = RDS_TEXT[language];
  const [view, setView] = useState<RdsView | null>(null);
  const [draft, setDraft] = useState<{ base: number; form: Form } | null>(null);
  const [minutes, setMinutes] = useState("5");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState<{ field: string }[]>([]);
  const [saved, setSaved] = useState(false);
  const [old, setOld] = useState(false);

  const failure = useCallback((thrown: unknown) => {
    const known = thrown instanceof ApiFailure ? thrown : new ApiFailure("INTERNAL_FAULT");
    if (known.code === "NOT_FOUND") setOld(true);
    else {
      setProblems(Array.isArray(known.details.problems) ? (known.details.problems as { field: string }[]) : []);
      setError(label(text, "err", known.code));
    }
  }, [text]);

  const read = useCallback(async () => {
    try {
      setView((await client.rds()).data);
    } catch (thrown) {
      // A server that does not answer is told by the header; what was read stays.
      if (!(thrown instanceof ApiFailure && thrown.code === "NETWORK")) failure(thrown);
    }
  }, [client, failure]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), RDS_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  const order = async (run: () => Promise<unknown>, after?: () => void) => {
    setBusy(true);
    setError(null);
    setProblems([]);
    setSaved(false);
    try {
      await run();
      after?.();
    } catch (thrown) {
      failure(thrown);
    }
    await read();
    setBusy(false);
  };

  if (old) return <section data-testid="rds"><h1>{text.rds}</h1><p>{own.tooOld}</p></section>;

  const form = draft?.form ?? (view ? toForm(view.settings) : null);
  const edit = (patch: Partial<Form>) => {
    if (view === null) return;
    setSaved(false);
    setDraft((current) => {
      const from = current ?? { base: view.revision, form: toForm(view.settings) };
      return { ...from, form: { ...from.form, ...patch } };
    });
  };
  const station = (index: number, patch: Partial<Form["other_stations"][number]> | null) => {
    if (form === null) return;
    const list = [...form.other_stations];
    if (patch === null) list.splice(index, 1);
    else list[index] = { ...list[index]!, ...patch };
    edit({ other_stations: list });
  };
  // The stations that carry traffic announcements, the own one first.
  const carriers = view === null ? [] : [
    ...(view.settings.tp ? [{ pi: null, name: own.own }] : []),
    ...view.settings.other_stations.filter((item) => item.tp).map((item) => ({ pi: item.pi, name: `${item.ps} (${item.pi})` })),
  ];
  const source = view?.effective.ta_source === "manual" ? ` (${own.byHand})` : view?.effective.ta_source === "programme" ? ` (${own.byProgramme})` : "";

  return (
    <section data-testid="rds" className="programme">
      <h1>{text.rds}</h1>
      <p>{own.intro}</p>
      <p className="hint">{own.notLinked}</p>
      {error && <p role="alert" className="problem">{error}</p>}
      {view && (
        <>
          <h2>{own.onAir}</h2>
          {!view.settings.enabled && <p data-testid="rds-off"><strong>{own.off}</strong></p>}
          <table data-testid="rds-effective">
            <tbody>
              <tr data-field="pi"><th>PI</th><td>{view.settings.pi || "—"}</td></tr>
              <tr data-field="ps"><th>{own.ps}</th><td>{view.effective.ps || "—"}</td></tr>
              <tr data-field="radiotext"><th>{own.radiotext}</th><td>{view.effective.radiotext || "—"}</td></tr>
              <tr data-field="ta"><th>{own.ta}</th><td>{view.effective.ta ? own.yes : own.no}{source}</td></tr>
            </tbody>
          </table>
          {view.effective.altered.length > 0 && <p className="hint" data-testid="altered">{own.altered}</p>}

          <h2>{own.announcements}</h2>
          {carriers.length === 0 ? <p>{own.noCarriers}</p> : (
            <>
              {may(me, "programme") && <label>{own.minutes}<input name="minutes" type="number" min={1} max={60} value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>}
              <ul data-testid="announcements">
                {carriers.map((item) => {
                  const running = view.announcements.find((found) => found.station === item.pi);
                  return (
                    <li key={item.pi ?? "own"} data-station={item.pi ?? "own"}>
                      <strong>{item.name}</strong>: {running ? `${own.yes}, ${own.until} ${new Date(running.until).toLocaleTimeString(language)}` : own.no}
                      {may(me, "programme") && (running
                        ? <button type="button" data-action="stop" disabled={busy} onClick={() => void order(() => client.announceTraffic(false, undefined, item.pi))}>{own.stop}</button>
                        : <button type="button" data-action="announce" disabled={busy || minutes === ""} onClick={() => void order(() => client.announceTraffic(true, Number(minutes), item.pi))}>{own.announce}</button>)}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}

      {may(me, "configure") && view && form && (
        <form data-testid="rds-settings" onSubmit={(event) => {
          event.preventDefault();
          if (draft === null) return;
          void order(() => client.setRds(draft.base, fromForm(draft.form)), () => { setDraft(null); setSaved(true); });
        }}>
          <h2>{own.edit}</h2>
          {draft && <p role="status">{own.unsaved}</p>}
          {draft && view.revision !== draft.base && <p className="problem">{own.changedElsewhere}</p>}
          <Check name="enabled" text={own.enabled} checked={form.enabled} onChange={(enabled) => edit({ enabled })} />
          <Field name="pi" text={own.pi} value={form.pi} max={4} onChange={(pi) => edit({ pi })} />
          <Field name="ps" text={own.ps} value={form.ps} max={8} onChange={(ps) => edit({ ps })} />
          <Field name="radiotext" text={own.radiotext} value={form.radiotext} max={64} onChange={(radiotext) => edit({ radiotext })} />
          <Type name="pty" own={own} value={form.pty} onChange={(pty) => edit({ pty })} />
          <Check name="tp" text={own.tp} checked={form.tp} onChange={(tp) => edit({ tp })} />
          <Check name="music" text={own.music} checked={form.music} onChange={(music) => edit({ music })} />
          <Check name="clock_time" text={own.clockTime} checked={form.clock_time} onChange={(clock_time) => edit({ clock_time })} />
          <Check name="follow_programme" text={own.follow} checked={form.follow_programme} onChange={(follow_programme) => edit({ follow_programme })} />
          <Field name="af" text={own.af} value={form.af} onChange={(af) => edit({ af })} />

          <h3>{own.stations}</h3>
          {form.other_stations.map((item, index) => (
            <fieldset key={index} data-entry={index}>
              <legend>{item.ps || item.pi || index + 1}</legend>
              <Field name={`station-${index}-pi`} text={own.pi} value={item.pi} max={4} onChange={(pi) => station(index, { pi })} />
              <Field name={`station-${index}-ps`} text={own.ps} value={item.ps} max={8} onChange={(ps) => station(index, { ps })} />
              <Type name={`station-${index}-pty`} own={own} value={item.pty} onChange={(pty) => station(index, { pty })} />
              <Check name={`station-${index}-tp`} text={own.tp} checked={item.tp} onChange={(tp) => station(index, { tp })} />
              <Field name={`station-${index}-af`} text={own.af} value={item.af} onChange={(af) => station(index, { af })} />
              <button type="button" data-action="remove" onClick={() => station(index, null)}>{own.remove}</button>
            </fieldset>
          ))}
          <button type="button" data-action="add-station" disabled={form.other_stations.length >= 4}
            onClick={() => edit({ other_stations: [...form.other_stations, { pi: "", ps: "", pty: 0, tp: false, af: "" }] })}>{own.addStation}</button>

          <p>
            <button type="submit" data-action="save" disabled={busy || draft === null}>{own.save}</button>
            <button type="button" data-action="discard" disabled={draft === null} onClick={() => { setDraft(null); setProblems([]); setError(null); }}>{own.discard}</button>
            {saved && <span role="status">{own.saved}</span>}
          </p>
          {problems.length > 0 && (
            <div role="alert" className="problem" data-testid="problems">
              <p>{own.problems}</p>
              <ul>{problems.map((item) => <li key={item.field}>{item.field}: {own.badValue}</li>)}</ul>
            </div>
          )}
        </form>
      )}

      {view && (
        <>
          <h2>{own.encoderText}</h2>
          <pre data-testid="encoder-text">{view.encoder_settings}</pre>
        </>
      )}
    </section>
  );
}
