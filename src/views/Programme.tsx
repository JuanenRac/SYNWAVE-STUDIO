// =============================================================================
// SYNWAVE - src/views/Programme.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The programme: what is in force, what comes next, the weekly grid, the manual
// override and the editor of the timetable. The server holds every rule; none
// of this reaches the transmitter.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, newId, type Client } from "../api/client";
import {
  ANNOUNCEMENTS, PROGRAMME_FIELDS, type Identity, type ProgrammeFields, type ProgrammePreview, type ProgrammeProblem, type ProgrammeView,
  type StoredTimetable, type Timetable,
} from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { PROGRAMME_TEXT, type ProgrammeTexts } from "../programmeText";
import { Mark } from "./Marks";
import { Glyph, type GlyphName } from "./visual/Glyph";
import { Intro } from "./visual/Intro";
import { Panel } from "./visual/Panel";
import { WeekTimeline } from "./WeekTimeline";

export const PROGRAMME_POLL_MS = 5000;

/** The fields without the empty ones: a field that is absent is left to the timetable. */
export function cleaned(fields: ProgrammeFields): ProgrammeFields {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value.length > 0)) as ProgrammeFields;
}

/** 1 January 2024 was a Monday. */
const weekday = (language: string, day: number) =>
  new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2024, 0, day));

const shown = (own: ProgrammeTexts, value: string | string[] | undefined): string =>
  Array.isArray(value) ? value.map((kind) => (own as Record<string, string>)[`an_${kind}`] ?? kind).join(", ") : value ?? "—";

const FIELD_GLYPHS: Record<(typeof PROGRAMME_FIELDS)[number], GlyphName> = {
  service_label: "stations", short_label: "list", radiotext: "rds", dls: "multiplex", audio_source: "source", announcements: "bell",
};

const localShown = (local: string) => local.replace("T", " ");

function summary(own: ProgrammeTexts, fields: ProgrammeFields): string {
  return PROGRAMME_FIELDS.filter((field) => fields[field] !== undefined).map((field) => `${own[field]}: ${shown(own, fields[field])}`).join(" · ");
}

function Fields({ own, value, onChange, prefix }: {
  own: ProgrammeTexts;
  value: ProgrammeFields;
  onChange: (value: ProgrammeFields) => void;
  prefix: string;
}) {
  const limits = { service_label: 16, short_label: 8, radiotext: 64, dls: 128, audio_source: 32 } as const;
  const set = (patch: ProgrammeFields) => onChange(cleaned({ ...value, ...patch }));
  return (
    <div className="fields">
      {(Object.keys(limits) as (keyof typeof limits)[]).map((field) => (
        <label key={field}>
          {own[field]}
          <input name={`${prefix}-${field}`} maxLength={limits[field]} value={value[field] ?? ""} onChange={(event) => set({ [field]: event.target.value })} />
        </label>
      ))}
      <fieldset>
        <legend>{own.announcements}</legend>
        {ANNOUNCEMENTS.map((kind) => (
          <label key={kind} className="check">
            <input type="checkbox" name={`${prefix}-an-${kind}`} checked={value.announcements?.includes(kind) ?? false}
              onChange={(event) => set({
                announcements: ANNOUNCEMENTS.filter((item) => (item === kind ? event.target.checked : value.announcements?.includes(item))),
              })} />
            {own[`an_${kind}`]}
          </label>
        ))}
      </fieldset>
    </div>
  );
}

export function Programme({ text, language, client, me }: { text: Texts; language: Language; client: Client; me: Identity | null }) {
  const own = PROGRAMME_TEXT[language];
  const [view, setView] = useState<ProgrammeView | null>(null);
  const [stored, setStored] = useState<StoredTimetable | null>(null);
  const [preview, setPreview] = useState<ProgrammePreview | null>(null);
  const [days, setDays] = useState(7);
  const [draft, setDraft] = useState<{ base: number; table: Timetable } | null>(null);
  const [override, setOverride] = useState<ProgrammeFields>({});
  const [minutes, setMinutes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState<ProgrammeProblem[]>([]);
  const [saved, setSaved] = useState(false);
  const [old, setOld] = useState(false);

  const failure = useCallback((thrown: unknown) => {
    const known = thrown instanceof ApiFailure ? thrown : new ApiFailure("INTERNAL_FAULT");
    if (known.code === "NOT_FOUND") setOld(true);
    else {
      setProblems(Array.isArray(known.details.problems) ? (known.details.problems as ProgrammeProblem[]) : []);
      setError(label(text, "err", known.code));
    }
  }, [text]);

  const read = useCallback(async () => {
    try {
      const [now, table, coming] = await Promise.all([client.programme(), client.timetable(), client.programmePreview(days)]);
      setView(now.data);
      setStored(table.data);
      setPreview(coming.data);
    } catch (thrown) {
      // A server that does not answer is told by the header; what was read stays.
      if (!(thrown instanceof ApiFailure && thrown.code === "NETWORK")) failure(thrown);
    }
  }, [client, days, failure]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), PROGRAMME_POLL_MS);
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

  if (old) return <section data-testid="programme"><h1>{text.programme}</h1><p>{own.tooOld}</p></section>;

  const table = draft?.table ?? stored?.timetable ?? null;
  const edit = (patch: Partial<Timetable>) => {
    if (stored === null) return;
    setSaved(false);
    setDraft((current) => {
      const from = current ?? { base: stored.revision, table: structuredClone(stored.timetable) };
      return { ...from, table: { ...from.table, ...patch } };
    });
  };
  const change = <K extends "weekly" | "events">(list: K, index: number, patch: Partial<Timetable[K][number]> | null) => {
    if (table === null) return;
    const entries = [...table[list]] as Timetable[K];
    if (patch === null) entries.splice(index, 1);
    else entries[index] = { ...entries[index]!, ...patch };
    edit({ [list]: entries });
  };
  const nameOf = (source: string | undefined) =>
    source === "grid:default" ? text.grid : source === "default" ? own.fromDefault : source === "override" ? own.fromOverride : view?.entries.find((entry) => entry.id === source)?.name ?? source ?? "—";
  const editing = may(me, "configure");

  return (
    <section data-testid="programme" className="programme">
      <h1>{text.programme}</h1>
      <Intro language={language}>{own.intro}</Intro>
      <p className="hint">{own.notLinked}</p>
      {error && <p role="alert" className="problem">{error}</p>}
      {view && (
        <Panel name="now" title={own.now} glyph="clock" badge={view.override ? <Mark shape="triangle" sign="!" tone="attention" text={own.active} /> : undefined}>
          <p>{own.localTime}: <span data-testid="local-time">{localShown(view.now_local)}</span> · {own.zone}: {view.time_zone}</p>
          {Object.keys(view.programme).length === 0 ? <p data-testid="in-force">{own.nothing}</p> : (
            <ul className="glyph-tiles" data-testid="in-force">
              {PROGRAMME_FIELDS.filter((field) => view.programme[field] !== undefined).map((field) => (
                <li key={field} data-field={field}>
                  <Glyph name={FIELD_GLYPHS[field]} size={24} />
                  <span className="glyph-tile-name">{own[field]}</span>
                  <strong>{shown(own, view.programme[field])}</strong>
                  <small>{own.source}: {nameOf(view.sources[field])}</small>
                </li>
              ))}
            </ul>
          )}
          <p data-testid="next-change">{own.next}: {view.next ? `${localShown(view.next.local)} — ${summary(own, view.next.programme) || own.nothing}` : own.none}</p>
          {view.override && (
            <p data-testid="override-active">
              <strong>{own.active}</strong> ({view.override.actor}, {view.override.until ? `${own.until} ${new Date(view.override.until).toLocaleString(language)}` : own.untilReleased})
              {may(me, "programme") && <button type="button" data-action="release" disabled={busy} onClick={() => void order(() => client.releaseProgramme())}>{own.release}</button>}
            </p>
          )}
        </Panel>
      )}

      {table && (
        <Panel name="week" title={own.grid} glyph="calendar">
          <WeekTimeline language={language} table={table} now={view?.now_local} weekday={weekday} empty={own.emptyDay}
            summary={(entry) => summary(own, entry.changes)} />
        </Panel>
      )}

      {may(me, "programme") && (
        <Panel name="override" title={own.override} glyph="sliders">
          <form data-testid="override" onSubmit={(event) => {
            event.preventDefault();
            void order(() => client.overrideProgramme(override, minutes === "" ? undefined : Number(minutes)), () => setOverride({}));
          }}>
            <p className="hint">{own.overrideHint}</p>
            <Fields own={own} value={override} onChange={setOverride} prefix="override" />
            <label>{own.minutes}<input name="minutes" type="number" min={1} max={10080} value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>
            <button type="submit" data-action="override" disabled={busy || Object.keys(override).length === 0}>{own.apply}</button>
          </form>
        </Panel>
      )}

      <Panel name="preview" title={own.preview} glyph="list">
      <label>{own.days}
        <select name="days" value={days} onChange={(event) => setDays(Number(event.target.value))}>
          {[1, 7, 14, 31].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {preview && (
        <>
          {preview.changes.length === 0 ? <p>{own.noChanges}</p> : (
            <ul data-testid="preview" className="event-cards">
              {preview.changes.map((item) => (
                <li key={item.at_utc}><Glyph name="clock" size={18} /><time>{localShown(item.local)}</time> <span>{summary(own, item.programme) || own.nothing}</span></li>
              ))}
            </ul>
          )}
          {preview.truncated && <p className="hint">{own.truncated}</p>}
          {preview.skipped.map((run) => (
            <p key={`${run.entry}-${run.at_utc}`} className="problem" data-testid="skipped">{run.name} ({run.at_utc.slice(0, 10)}): {own.skipped}</p>
          ))}
        </>
      )}
      </Panel>

      {table && (
        <Panel name="events" title={own.events} glyph="flag" badge={<span className="count">{table.events.length}</span>}>
          {table.events.length === 0 ? <p>{own.none}</p> : (
            <ul data-testid="events-list" className="event-cards">
              {[...table.events].sort((a, b) => a.start.localeCompare(b.start)).map((entry) => (
                <li key={entry.id}><time>{localShown(entry.start)} – {localShown(entry.end)}</time> <strong>{entry.name}</strong>: {summary(own, entry.changes)}</li>
              ))}
            </ul>
          )}
        </Panel>
      )}

      {editing && table && (
        <Panel name="editor" title={own.edit} glyph="file">
        <form data-testid="editor" onSubmit={(event) => {
          event.preventDefault();
          if (draft === null) return;
          void order(() => client.setTimetable(draft.base, draft.table), () => { setDraft(null); setSaved(true); });
        }}>
          {draft && <p role="status">{own.unsaved}</p>}
          {draft && stored && stored.revision !== draft.base && <p className="problem">{own.changedElsewhere}</p>}
          <label>{own.zone}<input name="time_zone" value={table.time_zone} onChange={(event) => edit({ time_zone: event.target.value })} /></label>
          <h3>{own.defaults}</h3>
          <Fields own={own} value={table.defaults} onChange={(defaults) => edit({ defaults })} prefix="defaults" />

          <h3>{own.grid}</h3>
          <p className="hint">{own.endHint}</p>
          {table.weekly.map((entry, index) => (
            <fieldset key={entry.id} data-entry={entry.id}>
              <legend>{entry.name || entry.id}</legend>
              <label>{own.name}<input name="name" maxLength={64} required value={entry.name} onChange={(event) => change("weekly", index, { name: event.target.value })} /></label>
              <fieldset>
                <legend>{own.weekdays}</legend>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                  <label key={day} className="check">
                    <input type="checkbox" name={`day-${day}`} checked={entry.days.includes(day)}
                      onChange={(event) => change("weekly", index, {
                        days: [1, 2, 3, 4, 5, 6, 7].filter((item) => (item === day ? event.target.checked : entry.days.includes(item))),
                      })} />
                    {weekday(language, day)}
                  </label>
                ))}
              </fieldset>
              <label>{own.start}<input name="start" type="time" required value={entry.start} onChange={(event) => change("weekly", index, { start: event.target.value })} /></label>
              <label>{own.end}<input name="end" pattern="([01][0-9]|2[0-3]):[0-5][0-9]|24:00" required value={entry.end} onChange={(event) => change("weekly", index, { end: event.target.value })} /></label>
              <Fields own={own} value={entry.changes} onChange={(changes) => change("weekly", index, { changes })} prefix={`w${index}`} />
              <button type="button" data-action="remove" onClick={() => change("weekly", index, null)}>{own.remove}</button>
            </fieldset>
          ))}
          <button type="button" data-action="add-weekly" onClick={() => edit({
            weekly: [...table.weekly, { id: `w-${newId().slice(0, 12)}`, name: "", days: [1, 2, 3, 4, 5], start: "08:00", end: "09:00", changes: {} }],
          })}>{own.addWeekly}</button>

          <h3>{own.events}</h3>
          {table.events.map((entry, index) => (
            <fieldset key={entry.id} data-entry={entry.id}>
              <legend>{entry.name || entry.id}</legend>
              <label>{own.name}<input name="name" maxLength={64} required value={entry.name} onChange={(event) => change("events", index, { name: event.target.value })} /></label>
              <label>{own.start}<input name="start" type="datetime-local" required value={entry.start} onChange={(event) => change("events", index, { start: event.target.value })} /></label>
              <label>{own.end}<input name="end" type="datetime-local" required value={entry.end} onChange={(event) => change("events", index, { end: event.target.value })} /></label>
              <Fields own={own} value={entry.changes} onChange={(changes) => change("events", index, { changes })} prefix={`e${index}`} />
              <button type="button" data-action="remove" onClick={() => change("events", index, null)}>{own.remove}</button>
            </fieldset>
          ))}
          <button type="button" data-action="add-event" onClick={() => edit({
            events: [...table.events, { id: `e-${newId().slice(0, 12)}`, name: "", start: "", end: "", changes: {} }],
          })}>{own.addEvent}</button>

          <p>
            <button type="submit" data-action="save" disabled={busy || draft === null}>{own.save}</button>
            <button type="button" data-action="discard" disabled={draft === null} onClick={() => { setDraft(null); setProblems([]); setError(null); }}>{own.discard}</button>
            {saved && <span role="status">{own.saved}</span>}
          </p>
          {problems.length > 0 && (
            <div role="alert" className="problem" data-testid="problems">
              <p>{own.problems}</p>
              <ul>
                {problems.map((item) => {
                  const name = (id: string | undefined) => [...table.weekly, ...table.events].find((entry) => entry.id === id)?.name || id;
                  const fields = item.fields?.map((field) => (own as Record<string, string>)[field] ?? field).join(", ");
                  return (
                    <li key={`${item.entry}-${item.other}-${item.field}`}>
                      {item.other ? `${name(item.entry)} ${own.conflict} ${name(item.other)} (${fields})` : `${name(item.entry) ?? ""} ${item.field}: ${own.badValue}`}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </form>
        </Panel>
      )}
    </section>
  );
}
