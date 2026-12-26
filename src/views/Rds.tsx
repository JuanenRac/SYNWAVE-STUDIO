// =============================================================================
// SYNWAVE - src/views/Rds.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// RDS: what would be on air, the traffic announcements and the editor, which
// shows as much as the user's profile asks for. The server holds every rule;
// none of this reaches the transmitter.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, RdsView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { localText, RDS_PROFILES, shows, type RdsProfile, type When } from "../rds/model";
import { editorTexts } from "../rds/texts";
import { EwsPanel } from "./EwsPanel";
import { RDS_TEXT } from "../rdsText";
import { SCREENS_TEXT } from "../screensText";
import { Mark } from "./Marks";
import { Panel } from "./visual/Panel";
import { Glyph } from "./visual/Glyph";
import { Intro } from "./visual/Intro";
import { OtherStations, Rds2, Sequence, Switches, Unavailable } from "./rds/Extras";
import { fromForm, toForm, type Form } from "./rds/form";
import { NameModes } from "./rds/NameModes";
import { Preview } from "./rds/Preview";
import { RadioText } from "./rds/RadioText";
import { Sources } from "./rds/Sources";
import { Station } from "./rds/Station";
import { Presets, Timed, Timetable } from "./rds/Timetable";
import "./rds/rds.css";

export { frequencies } from "./rds/form";
export const RDS_POLL_MS = 5000;

const ADVANCED_MISSING = ["u_ptyn", "u_long_ps", "u_ecc_lic", "u_rtplus"];
const COMPLETE_MISSING = ["u_free_groups", "u_oda", "u_tmc", "u_uecp"];

export function Rds({ text, language, client, me }: { text: Texts; language: Language; client: Client; me: Identity | null }) {
  const own = RDS_TEXT[language];
  const t = editorTexts(language);
  const words = SCREENS_TEXT[language];
  const [view, setView] = useState<RdsView | null>(null);
  const [draft, setDraft] = useState<{ base: number; form: Form } | null>(null);
  const [profile, setProfile] = useState<RdsProfile>("basic");
  const [minutes, setMinutes] = useState("5");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState<{ field: string; problem?: string }[]>([]);
  const [saved, setSaved] = useState(false);
  const [old, setOld] = useState(false);

  const failure = useCallback((thrown: unknown) => {
    const known = thrown instanceof ApiFailure ? thrown : new ApiFailure("INTERNAL_FAULT");
    if (known.code === "NOT_FOUND") setOld(true);
    else {
      setProblems(Array.isArray(known.details.problems) ? (known.details.problems as { field: string; problem?: string }[]) : []);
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

  // The profile of this user; a server that does not keep it leaves the choice for this visit.
  useEffect(() => {
    client.preferences().then((answer) => {
      const kept = answer.data.preferences?.rds_profile as RdsProfile | undefined;
      if (kept && RDS_PROFILES.includes(kept)) setProfile(kept);
    }).catch(() => {});
  }, [client]);

  const choose = (next: RdsProfile) => {
    setProfile(next);
    client.setPreferences({ rds_profile: next }).catch(() => {});
  };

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
  // The stations that carry traffic announcements, the own one first.
  const carriers = view === null ? [] : [
    ...(view.settings.tp ? [{ pi: null, name: own.own }] : []),
    ...view.settings.other_stations.filter((item) => item.tp).map((item) => ({ pi: item.pi, name: `${item.ps} (${item.pi})` })),
  ];
  const source = view?.effective.ta_source === "manual" ? ` (${own.byHand})` : view?.effective.ta_source === "programme" ? ` (${own.byProgramme})` : "";
  // A server without the newer settings keeps the editor to what it knows.
  const modern = form !== null && form.switches !== undefined;
  const timeZone = view?.clock?.time_zone ?? "UTC";
  const when: When = {
    station: form?.station_name ?? "", language: form?.station_language ?? "en",
    local: localText(timeZone, view?.clock ? Date.parse(view.clock.now) : Date.now()),
    synced: view?.clock?.synchronised ?? true, frequency: form?.frequency_mhz || view?.frequency_mhz || null,
  };
  const on = (needed: RdsProfile) => modern && shows(profile, needed);
  const parts = form === null ? null : { form, edit, t, own, profile };

  return (
    <section data-testid="rds" className="programme">
      <h1><img src="/rds.gif" alt="" width="40" height="40" /> {text.rds}</h1>
      <EwsPanel language={language} text={text} client={client} allowed={may(me, "programme")} />
      <Intro language={language}>{own.intro}</Intro>
      <p className="hint">{own.notLinked}</p>
      {error && <p role="alert" className="problem">{error}</p>}
      {view && (
        <>
          <Panel name="on-air" title={own.onAir} glyph="rds" badge={view.settings.enabled
            ? <Mark shape="circle" sign="✓" text={words.switchOn} />
            : <Mark shape="dashed" sign="–" text={words.switchOff} />}>
            {!view.settings.enabled && <p data-testid="rds-off"><strong>{own.off}</strong></p>}
            <figure className="receiver">
              <figcaption>{words.onDisplay}</figcaption>
              <table data-testid="rds-effective">
                <tbody>
                  <tr data-field="pi"><th>PI</th><td>{view.settings.pi || "—"}</td></tr>
                  <tr data-field="ps"><th>{own.ps}</th><td>{view.effective.ps || "—"}</td></tr>
                  <tr data-field="radiotext"><th>{own.radiotext}</th><td>{view.effective.radiotext || "—"}</td></tr>
                  <tr data-field="ta"><th>{own.ta}</th><td>{view.effective.ta ? own.yes : own.no}{source}</td></tr>
                </tbody>
              </table>
            </figure>
            <p className="row">
              <Mark shape={view.effective.ta ? "octagon" : "dashed"} sign={view.effective.ta ? "!" : "–"} tone={view.effective.ta ? "attention" : "plain"} text={`${words.trafficShort}: ${view.effective.ta ? own.yes : own.no}`} />
              {view.settings.tp && <Mark shape="circle" sign="✓" text={words.programmeFlag} />}
            </p>
            {view.effective.altered.length > 0 && <p className="hint" data-testid="altered">{own.altered}</p>}
          </Panel>

          <Panel name="announcements" title={own.announcements} glyph="bell">
          {carriers.length === 0 ? <p>{own.noCarriers}</p> : (
            <>
              {may(me, "programme") && <label>{own.minutes}<input name="minutes" type="number" min={1} max={60} value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>}
              <ul data-testid="announcements" className="event-cards">
                {carriers.map((item) => {
                  const running = view.announcements.find((found) => found.station === item.pi);
                  return (
                    <li key={item.pi ?? "own"} data-station={item.pi ?? "own"}>
                      <Glyph name="bell" size={18} /><strong>{item.name}</strong> {running ? `${own.yes}, ${own.until} ${new Date(running.until).toLocaleTimeString(language)}` : own.no}
                      {may(me, "programme") && (running
                        ? <button type="button" data-action="stop" disabled={busy} onClick={() => void order(() => client.announceTraffic(false, undefined, item.pi))}>{own.stop}</button>
                        : <button type="button" data-action="announce" disabled={busy || minutes === ""} onClick={() => void order(() => client.announceTraffic(true, Number(minutes), item.pi))}>{own.announce}</button>)}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          </Panel>
        </>
      )}

      {view && form && parts && (
        <Panel name="editor" title={own.edit} glyph="sliders">
          <div className="rds-profiles" role="group" aria-label={t.profile}>
            <strong>{t.profile}: </strong>
            {RDS_PROFILES.map((key) => <button type="button" key={key} data-profile={key} aria-pressed={profile === key} onClick={() => choose(key)}>{key === "rds2" ? "RDS2" : t[key]}</button>)}
            <p className="hint">{t.profileHelp}</p>
          </div>
          {!modern && <p className="hint">{t.updateServer}</p>}
          <div className="rds-layout">
            <div>
              {may(me, "configure") && (
                <form data-testid="rds-settings" onSubmit={(event) => {
                  event.preventDefault();
                  if (draft === null) return;
                  void order(() => client.setRds(draft.base, fromForm(draft.form)), () => { setDraft(null); setSaved(true); });
                }}>
                  {draft && <p role="status">{own.unsaved}</p>}
                  {draft && view.revision !== draft.base && <p className="problem">{own.changedElsewhere}</p>}
                  <Station {...parts} language={language} />
                  {on("intermediate") && <NameModes {...parts} when={when} />}
                  {on("intermediate") && <RadioText {...parts} when={when} />}
                  {(!modern || shows(profile, "advanced")) && <OtherStations {...parts} language={language} />}
                  {on("advanced") && <Sequence {...parts} />}
                  {form.rds2 && shows(profile, "rds2") && <Rds2 {...parts} view={view.rds2} />}
                  {on("advanced") && <Timed {...parts} language={language} />}
                  {on("advanced") && <Presets {...parts} />}
                  {on("advanced") && <Timetable {...parts} language={language} when={when} />}
                  {on("intermediate") && <Switches {...parts} />}
                  {on("advanced") && <Unavailable t={t} keys={shows(profile, "complete") ? [...ADVANCED_MISSING, ...COMPLETE_MISSING] : ADVANCED_MISSING} />}
                  <p>
                    <button type="submit" data-action="save" disabled={busy || draft === null}>{own.save}</button>
                    <button type="button" data-action="discard" disabled={draft === null} onClick={() => { setDraft(null); setProblems([]); setError(null); }}>{own.discard}</button>
                    {saved && <span role="status">{own.saved}</span>}
                  </p>
                  {problems.length > 0 && (
                    <div role="alert" className="problem" data-testid="problems">
                      <p>{own.problems}</p>
                      <ul>{problems.map((item) => <li key={`${item.field} ${item.problem}`}>{item.field}: {own.badValue}</li>)}</ul>
                    </div>
                  )}
                </form>
              )}
              {on("advanced") && <Sources client={client} text={text} t={t} mayChange={may(me, "configure")} />}
            </div>
            <Preview settings={fromForm(form)} when={when} t={t} language={language} timeZone={timeZone} />
          </div>
        </Panel>
      )}

      {view && (
        <Panel name="encoder" title={own.encoderText} glyph="encoder" startsOpen={false}>
          <pre data-testid="encoder-text">{view.encoder_settings}</pre>
        </Panel>
      )}
    </section>
  );
}
