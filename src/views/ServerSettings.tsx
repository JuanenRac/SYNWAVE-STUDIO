// =============================================================================
// SYNWAVE - src/views/ServerSettings.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The configuration of the server, drawn from what the server answers: groups,
// and for each setting its type, limits, origin and when it takes effect. A
// setting nobody here knows is offered all the same, under its own name.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { ServerSetting, ServerSettingValue, ServerSettingsView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { SERVER_KEY_TEXT } from "../serverKeyText";
import { SYSTEM_TEXT } from "../systemText";
import { RestartState, useRestart } from "./Restart";
import { SERVER_SETTINGS_TEXT, type ServerSettingsTexts } from "../serverSettingsText";
import "../server-settings.css";
import { Intro } from "./visual/Intro";
import { Tile, Tiles } from "./visual/Tile";
import { VISUAL_TEXT } from "../visualText";
import { Glyph } from "./visual/Glyph";
import { groupGlyph } from "./visual/groupGlyph";

/** What is typed; null asks for the factory value. */
type Draft = Record<string, string | null>;

const fill = (template: string, ...values: (string | number)[]) => values.reduce<string>((out, value, at) => out.replace(`{${at}}`, String(value)), template);
const word = (own: ServerSettingsTexts, prefix: string, key: string): string | undefined =>
  (own as Record<string, string>)[`${prefix}_${key.replaceAll(".", "_")}`];
/** A readable name for a key without words: "stations.url" reads "url". */
const plain = (key: string) => key.slice(key.indexOf(".") + 1).replaceAll(/[._]/g, " ");

/** Seconds as days, hours, minutes and seconds. */
export function span(seconds: number): string {
  const parts: [number, string][] = [[86_400, "d"], [3600, "h"], [60, "min"], [1, "s"]];
  let left = seconds;
  const out = parts.flatMap(([size, unit]) => {
    const count = Math.floor(left / size);
    left -= count * size;
    return count > 0 ? [`${count} ${unit}`] : [];
  });
  return out.join(" ") || "0 s";
}

const written = (value: ServerSettingValue) => (value === null ? "" : String(value));

/** The value a typed text stands for; undefined when it is not one. */
export function parsed(item: ServerSetting, typed: string): ServerSettingValue | undefined {
  if (item.type === "boolean") return typed === "true";
  if (item.type !== "integer") return typed;
  if (!/^-?\d+$/.test(typed.trim())) return undefined;
  const value = Number(typed);
  return (item.min !== undefined && value < item.min) || (item.max !== undefined && value > item.max) ? undefined : value;
}

/** Name and help of a setting; a key nobody here knows has its own name and no help. */
function described(language: Language, own: ServerSettingsTexts, key: string): { name: string; help: string | undefined } {
  const [name, help] = SERVER_KEY_TEXT[language][key]?.split("|") ?? [];
  return { name: word(own, "k", key) ?? name ?? plain(key), help: word(own, "h", key) ?? help };
}

function Field({ language, own, item, typed, onType }: { language: Language; own: ServerSettingsTexts; item: ServerSetting; typed: string | null | undefined; onType: (value: string | null | undefined) => void }) {
  const { name, help } = described(language, own, item.key);
  const shown = typed === undefined ? written(item.value) : typed === null ? written(item.default) : typed;
  const say = (value: ServerSettingValue) => (value === true || value === "true" ? own.yes : value === false || value === "false" ? own.no : written(value) || own.empty);
  const unit = item.unit ?? "";
  const bad = typeof typed === "string" && parsed(item, typed) === undefined;
  const id = `server-${item.key}`;
  // Only what a person writes anew is sent: what the server shows of such an address is not all of it.
  const hidden = item.redacted === true;
  return (
    <div className="server-setting" data-key={item.key} data-changed={typed !== undefined || undefined}>
      <label htmlFor={id}>{name}</label>
      <div className="server-control">
        {item.type === "boolean" || item.type === "choice" ? (
          <select id={id} name={item.key} value={shown} disabled={!item.editable} onChange={(event) => onType(event.target.value)}>
            {(item.type === "boolean" ? ["true", "false"] : (item.choices ?? []).map(String)).map((choice) => <option key={choice} value={choice}>{say(choice)}</option>)}
          </select>
        ) : hidden ? (
          <input id={id} name={item.key} type="text" value={typeof typed === "string" ? typed : ""} placeholder={written(item.value)} autoComplete="off" spellCheck={false}
            disabled={!item.editable} aria-invalid={bad || undefined} onChange={(event) => onType(event.target.value === "" ? undefined : event.target.value)} />
        ) : (
          <input id={id} name={item.key} type={item.type === "integer" ? "number" : "text"} value={shown} min={item.min} max={item.max}
            disabled={!item.editable} aria-invalid={bad || undefined} onChange={(event) => onType(event.target.value)} />
        )}
        {unit !== "" && <span className="server-unit">{unit}</span>}
        {unit === "s" && /^\d+$/.test(shown) && Number(shown) >= 60 && <span className="server-unit">= {span(Number(shown))}</span>}
      </div>
      {hidden && <p className="hint">{own.hidden}</p>}
      {hidden && item.editable && typed === undefined && <button type="button" data-action="switch-off" onClick={() => onType("")}>{own.switchOff}</button>}
      {hidden && typed === "" && <p role="status">{own.willOff}</p>}
      <details className="field-more">
        <summary><Glyph name="info" size={14} />{VISUAL_TEXT[language].more}</summary>
        {help && <p className="hint">{help}</p>}
        <p className="server-facts">
          <span data-source={item.source}>{item.source === "saved" ? own.saved : item.source === "environment" ? own.environment : own.factory}</span>
          <span data-applies={item.applies}>{item.applies === "restart" ? own.restartNeeded : own.now}</span>
          <span>{fill(own.defaultIs, say(item.default))}</span>
          {item.min !== undefined && item.max !== undefined && <span>{fill(own.range, item.min, item.max)}</span>}
          <code>{item.key}</code>
        </p>
      </details>
      {!item.editable && <p className="hint">{own.readOnly}</p>}
      {typed === null && <p role="status">{own.willFactory}</p>}
      {item.editable && typed === undefined && item.source === "saved" && <button type="button" data-action="factory" onClick={() => onType(null)}>{own.useFactory}</button>}
      {typed !== undefined && <button type="button" data-action="undo" onClick={() => onType(undefined)}>{own.undo}</button>}
    </div>
  );
}

export function ServerSettings({ language, text, client, onRestarted }: {
  language: Language; text: Texts; client: Client;
  /** The server answers again after a restart ordered here. */
  onRestarted?: () => void;
}) {
  const own = SERVER_SETTINGS_TEXT[language];
  const [view, setView] = useState<ServerSettingsView | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "denied" | "failed" | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [asking, setAsking] = useState<"save" | "restart" | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ good: boolean; message: string } | null>(null);
  const restart = useRestart(client, onRestarted);
  const [closed, setClosed] = useState<string[]>([]);

  const take = (data: ServerSettingsView) => {
    if (!Array.isArray(data?.groups)) throw new ApiFailure("INTERNAL_FAULT");
    setView(data);
  };
  const load = useCallback(async () => {
    setProblem(null);
    try {
      take((await client.serverSettings()).data);
    } catch (failure) {
      const code = failure instanceof ApiFailure ? failure.code : null;
      setProblem(code === "NOT_FOUND" ? "tooOld" : code === "PERMISSION_DENIED" ? "denied" : "failed");
    }
  }, [client]);
  useEffect(() => {
    void load();
  }, [load]);

  if (view === null) {
    return (
      <section data-testid="server-settings">
        <h2>{own.title}</h2>
        {problem === null ? <p>{own.loading}</p> : (
          <p role="alert" className="problem">{own[problem]} {problem === "failed" && <button type="button" data-action="retry" onClick={() => void load()}>{own.retry}</button>}</p>
        )}
      </section>
    );
  }

  const items = view.groups.flatMap((group) => group.items);
  const changed = Object.keys(draft);
  const changes = Object.fromEntries(changed.map((key) => {
    const item = items.find((found) => found.key === key)!;
    const typed = draft[key];
    return [key, typed === null || typed === undefined ? null : parsed(item, typed)];
  }));
  const valid = Object.values(changes).every((value) => value !== undefined);
  const name = (key: string) => (items.some((item) => item.key === key) ? described(language, own, key).name : key);

  const type = (key: string, value: string | null | undefined) => {
    setNotice(null);
    setAsking(null);
    setDraft((old) => {
      const next = { ...old };
      const item = items.find((found) => found.key === key)!;
      if (value === undefined || (value !== null && item.redacted !== true && value === written(item.value))) delete next[key];
      else next[key] = value;
      return next;
    });
  };

  const run = async (order: () => Promise<void>) => {
    setBusy(true);
    setAsking(null);
    setNotice(null);
    try {
      await order();
    } catch (failure) {
      const known = failure instanceof ApiFailure ? failure : null;
      const key = typeof known?.details.key === "string" ? known.details.key : null;
      const reason = typeof known?.details.reason === "string" ? known.details.reason : null;
      const why = reason === null ? label(text, "err", known?.code ?? "INTERNAL_FAULT") : word(own, "r", reason) ?? label(text, "acc", reason);
      setNotice({ good: false, message: key === null ? why : fill(own.refused, name(key), why) });
    }
    setBusy(false);
  };
  const save = () => run(async () => {
    take((await client.saveServerSettings(changes as Record<string, ServerSettingValue>)).data);
    setDraft({});
    setNotice({ good: true, message: own.done });
  });
  const title = (id: string) => word(own, "g", id) ?? id;

  return (
    <section data-testid="server-settings" className="server-settings">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
      {view.restart_pending && (
        <p className="server-pending" role="status">
          {own.pending}{" "}
          {asking === "restart" ? (
            <span className="confirm" role="alertdialog" aria-label={own.restartAsk}>
              <span>{own.restartAsk}</span>
              <button type="button" data-action="restart-confirm" disabled={busy} onClick={() => { setAsking(null); setNotice(null); void restart.order(); }}>{text.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setAsking(null)}>{text.cancel}</button>
            </span>
          ) : <button type="button" data-action="restart" disabled={busy || restart.waiting} onClick={() => setAsking("restart")}>{own.restart}</button>}
        </p>
      )}
      <RestartState own={SYSTEM_TEXT[language]} text={text} restart={restart} />
      <Tiles name="server-settings">
        <Tile glyph="sliders" name={own.title} value={items.length} />
        <Tile glyph="list" name={own.groupsCount} value={view.groups.length} />
        <Tile glyph="restart" name={own.restartWaits} value={view.restart_pending ? own.yesWord : own.noWord} tone={view.restart_pending ? "warn" : undefined} />
        <Tile glyph="file" name={own.unsavedCount} value={changed.length} tone={changed.length > 0 ? "warn" : undefined} />
      </Tiles>
      <nav className="server-index" aria-label={own.title}>
        {view.groups.map((group) => (
          <button key={group.id} type="button" data-jump={group.id} onClick={() => {
            setClosed((old) => old.filter((id) => id !== group.id));
            document.getElementById(`server-group-${group.id}`)?.scrollIntoView?.({ behavior: "smooth" });
          }}>
            <Glyph name={groupGlyph(group.id)} size={18} /> {title(group.id)} <small>{group.items.length}</small>
          </button>
        ))}
      </nav>
      <div className="server-groups">
        {view.groups.map((group) => (
          <fieldset key={group.id} id={`server-group-${group.id}`} data-group={group.id}>
            <legend>
              <button type="button" className="panel-toggle" aria-expanded={!closed.includes(group.id)}
                onClick={() => setClosed((old) => (old.includes(group.id) ? old.filter((id) => id !== group.id) : [...old, group.id]))}>
                <Glyph name={groupGlyph(group.id)} size={20} /><span>{title(group.id)}</span>
              </button>
            </legend>
            <div hidden={closed.includes(group.id)}>
              {word(own, "gh", group.id) && <p className="hint">{word(own, "gh", group.id)}</p>}
              {group.items.map((item) => <Field key={item.key} language={language} own={own} item={item} typed={draft[item.key]} onType={(value) => type(item.key, value)} />)}
            </div>
          </fieldset>
        ))}
      </div>
      {notice && <p role={notice.good ? "status" : "alert"} className={notice.good ? undefined : "problem"}>{notice.message}</p>}
      {changed.length > 0 && (
        <div className="server-save">
          <strong>{fill(own.changes, changed.length)}</strong>
          {asking === "save" ? (
            <span className="confirm" role="alertdialog" aria-label={own.ask}>
              <span>{own.ask}</span>
              <button type="button" data-action="save-confirm" disabled={busy} onClick={() => void save()}>{text.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setAsking(null)}>{text.cancel}</button>
            </span>
          ) : <button type="button" data-action="save" disabled={busy || !valid} onClick={() => setAsking("save")}>{own.save}</button>}
          <button type="button" data-action="discard" disabled={busy} onClick={() => { setDraft({}); setAsking(null); setNotice(null); }}>{own.discard}</button>
        </div>
      )}
    </section>
  );
}
