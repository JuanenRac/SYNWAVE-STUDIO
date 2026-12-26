// =============================================================================
// SYNWAVE - src/views/power/PowerTimetable.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The output level by time of day, in four profiles. The server holds every
// rule; a server without it shows nothing here.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../../api/client";
import type { Identity, PowerSlot, PowerTimetable as Table, PowerView, RdsTimetable } from "../../api/types";
import { label, type Language, type Texts } from "../../i18n";
import { may } from "../../model";
import { conflicts, DAYS, dayName, dayParts, nextChange, PROFILES, shows, weekDates, type Profile } from "../../rds/model";
import { editorTexts, ORDER } from "../../rds/texts";
import { changed, Check, Field, Panel } from "../rds/Fields";
import { Days } from "../rds/Timetable";
import "../rds/rds.css";
import { POWER } from "./texts";
import { SETTINGS_TEXT } from "../../settingsText";

/** The same grid as the RDS timetable, with the level written where that one names a preset. */
export const asGrid = (table: Table): RdsTimetable => {
  const slot = ({ level_db, ...rest }: PowerSlot) => ({ ...rest, preset: String(level_db) });
  const text = (level: number | null) => (level === null ? "" : String(level));
  return {
    week: table.week.map(slot) as RdsTimetable["week"], dates: table.dates.map(slot) as RdsTimetable["dates"],
    default_preset: text(table.default_level_db), override_preset: text(table.override_level_db), override_until: table.override_until, change_pi: false,
  };
};

interface Two { day: number; night: number; dayFrom: string; nightFrom: string }

/** The two slots of the basic profile, or null when the grid holds more than that. */
export function twoSlots(table: Table): Two | null {
  const [day, night] = table.week;
  const whole = (slot: PowerSlot) => slot.enabled !== false && slot.days?.length === 7;
  if (table.week.length !== 2 || !day || !night || !whole(day) || !whole(night) || day.to !== night.from || night.to !== day.from) return null;
  if (table.dates.length > 0 || table.default_level_db !== null || table.override_level_db !== null) return null;
  return { day: day.level_db, night: night.level_db, dayFrom: day.from, nightFrom: night.from };
}

export const fromTwo = (two: Two): PowerSlot[] => [
  { enabled: true, level_db: two.day, from: two.dayFrom, to: two.nightFrom, priority: 0, days: [...DAYS] },
  { enabled: true, level_db: two.night, from: two.nightFrom, to: two.dayFrom, priority: 0, days: [...DAYS] },
];

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function PowerTimetable({ text, language, client, me }: { text: Texts; language: Language; client: Client; me: Identity | null }) {
  const t = editorTexts(language);
  const own = Object.fromEntries(Object.entries(POWER).map(([key, row]) => [key, row[ORDER.indexOf(language)]!])) as Record<keyof typeof POWER, string>;
  const [view, setView] = useState<PowerView | null>(null);
  const [draft, setDraft] = useState<Table | null>(null);
  const [limit, setLimit] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>("basic");
  const [error, setError] = useState<string | null>(null);

  const failure = useCallback((thrown: unknown) => {
    const known = thrown instanceof ApiFailure ? thrown : new ApiFailure("INTERNAL_FAULT");
    const problems = Array.isArray(known.details.problems) ? (known.details.problems as { field: string; problem: string }[]) : [];
    setError(`${label(text, "err", known.code)} ${problems.map((item) => {
      // The server says the licensed limit in English; it is said here in the language of Studio.
      const limit = /licensed limit of (-?[0-9.]+) dB/.exec(item.problem)?.[1];
      return `${item.field}: ${limit === undefined ? item.problem : SETTINGS_TEXT[language].aboveLimit.replace("{0}", limit)}`;
    }).join("; ")}`);
  }, [text]);

  const read = useCallback(async () => {
    try {
      const data = (await client.powerTimetable()).data;
      if (data?.timetable) setView(data);
    } catch (thrown) {
      if (!(thrown instanceof ApiFailure && (thrown.code === "NETWORK" || thrown.code === "NOT_FOUND"))) failure(thrown);
    }
  }, [client, failure]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), 5000);
    return () => clearInterval(poll);
  }, [read]);

  if (view === null) return null;
  const table = draft ?? view.timetable;
  const mayChange = may(me, "configure");
  const set = (patch: Partial<Table>) => setDraft({ ...table, ...patch });
  const order = async (run: () => Promise<{ data: PowerView }>, after: () => void) => {
    setError(null);
    try {
      setView((await run()).data);
      after();
    } catch (thrown) {
      failure(thrown);
    }
  };

  const grid = asGrid(table);
  const named = (level: string) => (level === "" ? own.asSet : `${level} dB`);
  const next = nextChange(grid, view.clock.local);
  const clashes = conflicts(grid);
  const two = twoSlots(table);
  const optional = (value: string) => (value === "" ? null : Number(value));
  const slot = (layer: "week" | "dates", item: PowerSlot, index: number) => {
    const patch = (change: Partial<PowerSlot> | null) => set({ [layer]: changed(table[layer], index, change) });
    const id = `${layer}-${index}`;
    return (
      <div className="rds-row" key={id} data-slot={id}>
        <Check name={`${id}-on`} text={t.on} checked={item.enabled !== false} onChange={(enabled) => patch({ enabled })} />
        <Field name={`${id}-level`} label={own.level} type="number" min={-60} max={0} step={0.1} value={item.level_db} onChange={(value) => patch({ level_db: Number(value) })} />
        {layer === "week"
          ? <Days name={`${id}-day`} days={item.days ?? []} language={language} onChange={(days) => patch({ days })} />
          : <Field name={`${id}-date`} label={t.date} type="date" value={item.date ?? ""} onChange={(date) => patch({ date })} />}
        <Field name={`${id}-from`} label={t.from} type="time" value={item.from} onChange={(from) => patch({ from })} />
        <Field name={`${id}-to`} label={t.to} type="time" value={item.to} onChange={(to) => patch({ to })} />
        <Field name={`${id}-priority`} label={t.priority} type="number" min={0} max={9} value={item.priority} onChange={(value) => patch({ priority: Number(value) })} />
        <button data-icon="trash" type="button" onClick={() => patch(null)}>{t.delete}</button>
      </div>
    );
  };
  const fresh = { enabled: true, level_db: -6, from: "07:00", to: "22:00", priority: 0 };

  return (
    <section className="programme" data-testid="power-timetable">
      <h2>{own.title}</h2>
      <p className="hint">{own.help}</p>
      {error && <p role="alert" className="problem">{error}</p>}
      <p data-testid="power-now">
        {own.inForce}: <strong>{view.level_db} dB</strong> · {own.configured}: {view.configured_level_db} dB · {view.on_air ? own.onAir : own.offAir}
        {view.timetable.enabled && next && <> · {t.next}: {next.at.replace("T", " ")} {named(next.preset)}</>}
      </p>
      {!view.clock.synchronised && <p className="rds-warning" role="status">{own.noClock}</p>}
      <div role="group" aria-label={t.profile}>
        <strong>{t.profile}: </strong>
        {PROFILES.map((key) => <button type="button" key={key} data-profile={key} aria-pressed={profile === key} onClick={() => setProfile(key)}>{t[key]}</button>)}
      </div>
      {may(me, "level_ceiling") && (
        <Panel title={own.limit} name="limit">
          <Field name="max_level_db" label={own.limit} type="number" min={-60} max={0} step={0.1} value={limit ?? view.max_level_db ?? ""} onChange={setLimit} />
          <button type="button" data-action="save-limit" disabled={limit === null} onClick={() => void order(() => client.setPowerLimit(view.revision, optional(limit!)), () => setLimit(null))}>{own.saveLimit}</button>
        </Panel>
      )}
      {mayChange && (
        <Panel title={t.timetable} name="power-slots">
          <Check name="power-enabled" text={own.enabled} checked={table.enabled} onChange={(enabled) => set({ enabled })} />
          {profile === "basic" && (two ? (
            <div className="rds-row" data-testid="two-slots">
              {(["day", "night"] as const).map((key) => (
                <Field key={key} name={`two-${key}`} label={own[key]} type="number" min={-60} max={0} step={0.1} value={two[key]}
                  onChange={(value) => set({ week: fromTwo({ ...two, [key]: Number(value) }) })} />
              ))}
              {(["dayFrom", "nightFrom"] as const).map((key) => (
                <Field key={key} name={`two-${key}`} label={own[key]} type="time" value={two[key]} onChange={(value) => set({ week: fromTwo({ ...two, [key]: value }) })} />
              ))}
            </div>
          ) : table.week.length + table.dates.length === 0 ? (
            <button type="button" data-action="two-slots" onClick={() => set({ week: fromTwo({ day: -3, night: -9, dayFrom: "07:00", nightFrom: "22:00" }) })}>{own.useTwo}</button>
          ) : <p className="hint">{own.richer}</p>)}
          {shows(profile, "intermediate") && (
            <>
              {table.week.map((item, index) => slot("week", item, index))}
              <button type="button" data-action="add-slot" disabled={table.week.length >= 32} onClick={() => set({ week: [...table.week, { ...fresh, days: [...DAYS] }] })}>{t.addSlot}</button>
            </>
          )}
          {shows(profile, "advanced") && (
            <>
              {table.dates.map((item, index) => slot("dates", item, index))}
              <button type="button" data-action="add-date" disabled={table.dates.length >= 32} onClick={() => set({ dates: [...table.dates, { ...fresh, date: view.clock.local.slice(0, 10) }] })}>{t.addDate}</button>
              <Field name="default_level_db" label={own.other} type="number" min={-60} max={0} step={0.1} value={table.default_level_db ?? ""} onChange={(value) => set({ default_level_db: optional(value) })} />
              <Field name="override_level_db" label={own.override} type="number" min={-60} max={0} step={0.1} value={table.override_level_db ?? ""} onChange={(value) => set({ override_level_db: optional(value) })} />
              <Field name="override_until" label={t.until} type="datetime-local" value={table.override_until} onChange={(override_until) => set({ override_until })} />
            </>
          )}
          {shows(profile, "complete") && (
            <Field name="ramp_seconds" label={own.ramp} type="number" min={0} max={600} value={table.ramp_seconds} onChange={(value) => set({ ramp_seconds: Number(value) })} />
          )}
          <p>
            <button type="button" data-action="save-power" disabled={draft === null} onClick={() => void order(() => client.setPowerTimetable(view.revision, draft!), () => setDraft(null))}>{own.save}</button>
          </p>
        </Panel>
      )}
      {clashes.length > 0 && <p className="problem" role="alert">{t.conflict} {clashes.map((found) => `${grid[found.layer][found.first]!.preset} dB / ${grid[found.layer][found.second]!.preset} dB`).join(", ")}</p>}
      <h3>{t.weekView}</h3>
      <table data-testid="power-week">
        <tbody>
          {weekDates(view.clock.local).map((date, index) => (
            <tr key={date}>
              <th>{dayName(language, index + 1)} {date.slice(8)}</th>
              <td>{dayParts(grid, date).map((part) => <span className="rds-part" key={part.from}>{clock(part.from)}–{clock(part.to)} {named(part.preset)}</span>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
