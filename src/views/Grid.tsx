// =============================================================================
// SYNWAVE - src/views/Grid.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The single grid: the week as a board, the holidays, the dated events and what
// is in force. The server holds every rule; nothing here arms or transmits.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, newId, type Client } from "../api/client";
import type { GridChanges, GridData, GridEvent, GridPreview, GridProposal, GridSlot, GridView, Identity } from "../api/types";
import { GRID_TEXT } from "../gridText";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import "./grid/grid.css";
import { Mark } from "./Marks";
import { Simulated } from "./Simulated";
import { Glyph } from "./visual/Glyph";
import { Intro } from "./visual/Intro";
import { Panel } from "./visual/Panel";
import { Ask } from "./grid/Ask";
import { Chips, ChangesFields } from "./grid/Changes";
import { Editor } from "./grid/Editor";
import { Holidays } from "./grid/Holidays";
import { addDays, columnOf, holidayOn } from "./grid/model";
import { dayName, KIND_GLYPHS, WeekBoard } from "./grid/WeekBoard";
import { nowOf } from "./WeekTimeline";

export const GRID_POLL_MS = 5000;

type Asking = "save" | "switch" | "discard" | "propose" | null;
interface Problem { field: string; problem: string }

export function Grid({ text, language, client, me }: { text: Texts; language: Language; client: Client; me: Identity | null }) {
  const own = GRID_TEXT[language];
  const [view, setView] = useState<GridView | null>(null);
  const [preview, setPreview] = useState<GridPreview | null>(null);
  const [presets, setPresets] = useState<string[]>([]);
  const [draft, setDraft] = useState<{ base: number; grid: GridData } | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [asking, setAsking] = useState<Asking>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [leftOut, setLeftOut] = useState<GridProposal["left_out"]>([]);
  const [saved, setSaved] = useState(false);
  const [old, setOld] = useState(false);

  const failure = useCallback((thrown: unknown) => {
    const known = thrown instanceof ApiFailure ? thrown : new ApiFailure("INTERNAL_FAULT");
    setProblems(Array.isArray(known.details.problems) ? (known.details.problems as Problem[]) : []);
    setError(known.code === "STALE_REVISION" ? own.stale : label(text, "err", known.code));
  }, [text, own]);

  const read = useCallback(async () => {
    try {
      const { data } = await client.grid();
      if (!data?.grid) return;
      setView(data);
      const coming = await client.gridPreview(7);
      if (Array.isArray(coming.data?.changes)) setPreview(coming.data);
    } catch (thrown) {
      if (!(thrown instanceof ApiFailure)) return;
      if (thrown.code === "NOT_FOUND") setOld(true);
      else if (thrown.code !== "NETWORK") failure(thrown);
    }
  }, [client, failure]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), GRID_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  // The presets a slot may name; without them the choice keeps what the grid already says.
  useEffect(() => {
    void client.rds().then(({ data }) => Array.isArray(data?.settings?.presets) && setPresets(data.settings.presets.map((preset) => preset.name)), () => undefined);
  }, [client]);

  if (old) return <section data-testid="grid"><h1>{text.grid}</h1><p>{own.tooOld}</p></section>;
  if (view === null) {
    return <section data-testid="grid"><h1>{text.grid}</h1>{error ? <p role="alert" className="problem">{error}</p> : <p>{own.loading}</p>}</section>;
  }

  const editing = may(me, "configure");
  const grid = draft?.grid ?? view.grid;
  const today = view.now_local.slice(0, 10);
  const here = nowOf(view.now_local);
  const holiday = holidayOn(view.grid, today);
  const entry: GridSlot | GridEvent | null = grid.week.find((item) => item.id === chosen) ?? grid.events.find((item) => item.id === chosen) ?? null;
  const nameOf = (source: string | undefined) => {
    const id = source?.replace(/^grid:/, "");
    return id === "default" ? own.defaults : [...view.grid.week, ...view.grid.events].find((item) => item.id === id)?.name ?? id ?? "";
  };
  const edit = (change: Partial<GridData>) => {
    setSaved(false);
    setDraft((current) => {
      const from = current ?? { base: view.revision, grid: structuredClone(view.grid) };
      return { base: from.base, grid: { ...from.grid, ...change } };
    });
  };
  const change = (next: GridSlot | GridEvent) => ("days" in next
    ? edit({ week: grid.week.map((item) => (item.id === next.id ? next : item)) })
    : edit({ events: grid.events.map((item) => (item.id === next.id ? next : item)) }));
  const addSlot = (column: number, hour: number) => {
    const id = `s-${newId().slice(0, 12)}`;
    const two = (value: number) => String(value).padStart(2, "0");
    edit({ week: [...grid.week, { id, name: own.newSlot, enabled: true, priority: 0, days: [column], start: `${two(hour)}:00`, end: hour === 23 ? "24:00" : `${two(hour + 1)}:00`, changes: {} }] });
    setChosen(id);
  };
  const forget = () => {
    setDraft(null);
    setChosen(null);
    setProblems([]);
    setError(null);
    setLeftOut([]);
  };

  const order = async (run: () => Promise<GridView>) => {
    setBusy(true);
    setAsking(null);
    setError(null);
    setProblems([]);
    setSaved(false);
    try {
      setView(await run());
      setDraft(null);
      setLeftOut([]);
      setSaved(true);
    } catch (thrown) {
      failure(thrown);
    }
    await read();
    setBusy(false);
  };
  const propose = async () => {
    setAsking(null);
    setError(null);
    try {
      const { data } = await client.gridProposal();
      setChosen(null);
      setSaved(false);
      setDraft({ base: data.revision, grid: data.grid });
      setLeftOut(data.left_out);
    } catch (thrown) {
      failure(thrown);
    }
  };

  /** "week[2].start" is told with the name of that entry. */
  const problemName = (field: string) => {
    const found = /^(week|events|holidays)\[(\d+)\]\.?(.*)$/.exec(field);
    if (found === null) return field;
    const list = grid[found[1] as "week" | "events" | "holidays"];
    return [list[Number(found[2])]?.name, found[3]].filter(Boolean).join(" · ");
  };

  const question = asking === "save" ? (grid.enabled ? own.askSaveOn : own.askSaveOff) : asking === "switch" ? (view.grid.enabled ? own.askOff : own.askOn)
    : asking === "discard" ? own.askDiscard : asking === "propose" ? own.askImport : null;
  const atBar = asking !== "switch";
  const answer = () => {
    if (asking === "save" && draft) void order(async () => (await client.setGrid(draft.base, draft.grid)).data);
    else if (asking === "switch") void order(async () => (await client.setGrid(view.revision, { ...view.grid, enabled: !view.grid.enabled })).data);
    else if (asking === "discard") { setAsking(null); forget(); } else if (asking === "propose") void propose();
  };

  return (
    <section className="grid-screen" data-testid="grid">
      <h1>{text.grid}</h1>
      <Intro language={language}>{own.intro}</Intro>
      <Simulated when={view.simulated === true} />
      {error && <p role="alert" className="problem">{error}</p>}

      <div className="grid-status" data-on={view.grid.enabled}>
        <span className="grid-lamp"><Glyph name="calendar" size={28} /><strong data-testid="grid-state">{view.grid.enabled ? own.on : own.off}</strong></span>
        <dl>
          <div><dt>{own.localTime}</dt><dd data-testid="grid-time">{view.now_local.slice(11, 16)}</dd></div>
          <div><dt>{own.today}</dt><dd>{holiday ? <Mark shape="triangle" sign="!" tone="attention" text={`${own.holidayToday}: ${holiday.name}`} /> : here ? dayName(language, own, here.day, "long") : "—"}</dd></div>
          <div><dt>{own.zone}</dt><dd>{view.time_zone}</dd></div>
        </dl>
        {editing ? (
          <button type="button" data-action="switch-grid" disabled={busy || draft !== null} title={draft ? own.saveFirst : undefined} onClick={() => setAsking("switch")}>
            {view.grid.enabled ? own.turnOff : own.turnOn}
          </button>
        ) : <span className="grid-lock" data-testid="grid-read-only"><Glyph name="lock" size={16} /> {own.readOnly}</span>}
      </div>
      {question && !atBar && <Ask text={text} question={question} busy={busy} onYes={answer} onNo={() => setAsking(null)} />}

      <Panel name="now" title={own.now} glyph="clock">
        {Object.keys(view.in_force.changes).length === 0 ? <p className="hint">{own.nothing}</p>
          : <Chips own={own} language={language} changes={view.in_force.changes} source={(field) => nameOf(view.in_force.sources[field])} />}
        {view.missing_presets.length > 0 && <p className="problem" data-testid="missing-presets">{own.missing} {view.missing_presets.join(", ")}</p>}
      </Panel>

      <Panel name="week" title={own.week} glyph="calendar">
        <ul className="board-legend" aria-hidden="true">
          {(["programme", "rds", "level", "mixed"] as const).map((kind) => (
            <li key={kind} data-kind={kind}><Glyph name={KIND_GLYPHS[kind]} size={14} />{kind === "programme" ? own.audio : own[kind]}</li>
          ))}
        </ul>
        <WeekBoard own={own} language={language} week={grid.week} chosen={chosen} editing={editing} onChoose={(id) => setChosen(chosen === id ? null : id)} onAdd={addSlot}
          now={here ? { column: columnOf(view.grid, today), minute: here.minute } : null} />
      </Panel>

      {entry && (editing
        ? <Editor key={entry.id} own={own} text={text} language={language} entry={entry} presets={presets} onChange={change} onClose={() => setChosen(null)}
          onRemove={() => { edit({ week: grid.week.filter((item) => item.id !== entry.id), events: grid.events.filter((item) => item.id !== entry.id) }); setChosen(null); }} />
        : (
          <Panel name="detail" title={entry.name} glyph="info">
            <p><time>{entry.start.replace("T", " ")} – {entry.end.replace("T", " ")}</time></p>
            <Chips own={own} language={language} changes={entry.changes} />
          </Panel>
        ))}

      <Panel name="coming" title={own.coming} glyph="list">
        {!view.grid.enabled && <p className="hint">{own.gridOff}</p>}
        <ol className="coming-days" data-testid="coming">
          {Array.from({ length: 7 }, (_item, index) => addDays(today, index)).map((date) => {
            const free = holidayOn(view.grid, date);
            const changes = preview?.changes.filter((item) => item.local.startsWith(date)) ?? [];
            return (
              <li key={date} data-date={date} data-holiday={free !== undefined || undefined}>
                <h3>{new Intl.DateTimeFormat(language, { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`))}</h3>
                {free && <p className="coming-holiday"><Glyph name="flag" size={14} /> {free.name}</p>}
                {view.grid.enabled && changes.length === 0 && <p className="hint">{own.noChanges}</p>}
                {changes.map((item) => (
                  <details key={item.at_utc}>
                    <summary><time>{item.local.slice(11, 16)}</time></summary>
                    <Chips own={own} language={language} changes={item.changes} />
                  </details>
                ))}
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel name="events" title={own.events} glyph="flag" badge={<span className="count">{grid.events.length}</span>}>
        {grid.events.length === 0 && <p className="hint">{own.none}</p>}
        <ul className="event-cards" data-testid="grid-events">
          {[...grid.events].sort((a, b) => a.start.localeCompare(b.start)).map((item) => (
            <li key={item.id} data-off={!item.enabled || undefined}>
              <button type="button" data-event={item.id} aria-pressed={chosen === item.id} onClick={() => setChosen(chosen === item.id ? null : item.id)}>
                <Glyph name="clock" size={16} /> <strong>{item.name}</strong> <time>{item.start.replace("T", " ")} – {item.end.replace("T", " ")}</time>
              </button>
              <Chips own={own} language={language} changes={item.changes} />
            </li>
          ))}
        </ul>
        {editing && (
          <button type="button" data-action="add-grid-event" onClick={() => {
            const id = `e-${newId().slice(0, 12)}`;
            edit({ events: [...grid.events, { id, name: own.newEvent, enabled: true, priority: 0, start: `${today}T12:00`, end: `${today}T13:00`, changes: {} }] });
            setChosen(id);
          }}>{own.addEvent}</button>
        )}
      </Panel>

      <Panel name="holidays" title={own.holidays} glyph="flag" badge={<span className="count">{grid.holidays.length}</span>}>
        <Holidays own={own} text={text} language={language} holidays={grid.holidays} today={today} editing={editing} onChange={(holidays) => edit({ holidays })} />
      </Panel>

      <Panel name="defaults" title={own.defaults} glyph="sliders" startsOpen={false}>
        {editing
          ? <ChangesFields own={own} language={language} prefix="defaults" value={grid.defaults} presets={presets} onChange={(defaults: GridChanges) => edit({ defaults })} />
          : <Chips own={own} language={language} changes={grid.defaults} />}
      </Panel>

      {editing && (
        <div className="grid-bar" role="region" aria-label={text.grid}>
          <label>{own.ramp}<input name="ramp_seconds" type="number" min={0} max={600} value={grid.ramp_seconds} onChange={(event) => edit({ ramp_seconds: Number(event.target.value) })} /></label>
          <button type="button" data-action="save-grid" disabled={busy || draft === null} onClick={() => setAsking("save")}>{own.save}</button>
          <button type="button" data-action="discard-grid" disabled={draft === null} onClick={() => setAsking("discard")}>{own.discard}</button>
          <button type="button" data-action="propose-grid" disabled={busy} onClick={() => setAsking("propose")}>{own.propose}</button>
          {draft && <span role="status"><Mark shape="triangle" sign="!" tone="attention" text={own.unsaved} /></span>}
          {saved && <span role="status"><Mark shape="circle" sign="✓" text={own.saved} /></span>}
          {question && atBar && <Ask text={text} question={question} busy={busy} onYes={answer} onNo={() => setAsking(null)} />}
        </div>
      )}
      {draft && draft.base !== view.revision && <p className="problem">{own.stale}</p>}
      {leftOut.length > 0 && (
        <div className="problem" data-testid="left-out">
          <p>{own.leftOut}</p>
          <ul>{leftOut.map((item) => <li key={`${item.from}-${item.what}`}>{(own as Record<string, string>)[`from_${item.from}`] ?? item.from}: {item.what}</li>)}</ul>
        </div>
      )}
      {problems.length > 0 && (
        <div role="alert" className="problem" data-testid="grid-problems">
          <p>{own.notSaved}</p>
          <ul>{problems.map((item) => <li key={`${item.field}-${item.problem}`}>{problemName(item.field)}: {own.badValue} <code lang="en">{item.problem}</code></li>)}</ul>
        </div>
      )}
    </section>
  );
}
