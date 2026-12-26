// =============================================================================
// SYNWAVE - src/views/Settings.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Every setting of the catalog of the server, with a search. A change goes whole,
// on the generation it was made on; what is not live is confirmed first, and the
// last change can be undone. No setting turns RF on.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, QuantityCatalog, SettingError, SettingSpec, SettingsCatalog, SettingsView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { groupFeature, metricFeature, useProfile } from "../profile";
import { alarmKey, CHANGES_MAX, changesOf, edit, keyOf, searchSettings, writtenValue, type Draft } from "../settingsForm";
import { BROADCAST_TEXT } from "../broadcastText";
import { SETTINGS_TEXT, type SettingsTexts } from "../settingsText";
import { unitText } from "../quantities";
import { VISUAL_TEXT } from "../visualText";
import { SCREENS_TEXT } from "../screensText";
import { Mark } from "./Marks";
import { Glyph } from "./visual/Glyph";
import { groupGlyph } from "./visual/groupGlyph";

const fill = (template: string, value: string | number) => template.replace("{0}", String(value));
const word = (own: SettingsTexts, key: string) => (own as Record<string, string>)[key] ?? key;

function Control({ spec, name, value, written, disabled, onChange }: { spec: SettingSpec; name: string; written: (value: string) => string; value: string; disabled: boolean; onChange: (value: string) => void }) {
  if (spec.type === "boolean" || spec.type === "enum") {
    const choices = spec.type === "boolean" ? ["false", "true"] : spec.values!.map(String);
    return (
      <select name={name} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        {choices.map((choice) => <option key={choice} value={choice}>{written(choice)}</option>)}
      </select>
    );
  }
  return (
    <input name={name} value={value} disabled={disabled} maxLength={spec.max_length ?? undefined}
      inputMode={spec.type === "string" ? "text" : "decimal"} onChange={(event) => onChange(event.target.value)} />
  );
}

type Asking = { kind: "apply"; settings: string[] } | { kind: "rollback" };

export function SettingsPanel({ language, text, client, me, generation, onChanged }: {
  language: Language;
  text: Texts;
  client: Client;
  me: Identity | null;
  generation: number | undefined;
  onChanged: () => void;
}) {
  const own = SETTINGS_TEXT[language];
  const has = useProfile();
  const [catalog, setCatalog] = useState<SettingsCatalog | null>(null);
  const [quantities, setQuantities] = useState<QuantityCatalog | null>(null);
  const [view, setView] = useState<SettingsView | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "failed" | null>(null);
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState(1);
  const [quantity, setQuantity] = useState("");
  // The generation the changes were started on: the server refuses them if it moved.
  const [draft, setDraft] = useState<{ base: number; values: Draft }>({ base: 0, values: {} });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [notice, setNotice] = useState<{ message: string; errors: SettingError[]; limit?: number | null } | null>(null);
  /** Groups folded by the person; a search opens them all. */
  const [closed, setClosed] = useState<string[]>([]);
  const shown = SCREENS_TEXT[language];

  const readView = useCallback(async () => {
    const { data } = await client.settings();
    if (typeof data.values !== "object" || data.values === null) throw new ApiFailure("INTERNAL_FAULT");
    setView(data);
  }, [client]);

  const load = useCallback(async () => {
    setProblem(null);
    try {
      const { data } = await client.settingsCatalog();
      if (!Array.isArray(data.settings)) throw new ApiFailure("INTERNAL_FAULT");
      await readView();
      setCatalog(data);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed");
      return;
    }
    // The limits of the catalog of quantities are only a help: without them the alarm limits are left out.
    await client.quantityCatalog().then(({ data }) => Array.isArray(data.quantities) && setQuantities(data), () => undefined);
  }, [client, readView]);

  useEffect(() => {
    void load();
  }, [load]);

  // A change made elsewhere is read again; what was typed here stays.
  useEffect(() => {
    if (catalog !== null && generation !== undefined) void readView().catch(() => undefined);
  }, [generation, catalog, readView]);

  if (catalog === null || view === null) {
    return (
      <section data-testid="settings">
        <h1>{text.settings}</h1>
        {problem === null ? <p>{own.loading}</p> : (
          <p role="alert" className="problem">{own[problem]} <button type="button" data-action="retry" onClick={() => void load()}>{own.retry}</button></p>
        )}
      </section>
    );
  }

  const writer = may(me, "programme");
  // Yes and no are written in the language of Studio; any other value is its own name.
  const written = (value: string) => (value === "true" ? BROADCAST_TEXT[language].yes : value === "false" ? BROADCAST_TEXT[language].no : value);
  const pending = Object.keys(draft.values);
  const type = (key: string, value: string) => {
    setDone(false);
    setNotice(null);
    setAsking(null);
    setDraft((old) => ({ base: Object.keys(old.values).length === 0 ? view.generation : old.base, values: edit(old.values, view, key, value) }));
  };
  const discard = () => {
    setDraft({ base: view.generation, values: {} });
    setAsking(null);
    setNotice(null);
  };

  const send = async (order: () => Promise<SettingsView>, sent: boolean) => {
    setBusy(true);
    setNotice(null);
    setAsking(null);
    setDone(false);
    try {
      const next = await order();
      setView(next);
      // What was typed and sent is now in force; a rollback keeps what is still being typed.
      setDraft((old) => ({ base: next.generation, values: sent ? {} : old.values }));
      setDone(true);
      onChanged();
    } catch (failure) {
      const known = failure instanceof ApiFailure ? failure : new ApiFailure("INTERNAL_FAULT");
      if (known.details.reason === "confirmation_required") {
        const listed = Array.isArray(known.details.settings) ? (known.details.settings as { setting: string }[]) : [];
        setAsking({ kind: "apply", settings: listed.map((item) => item.setting) });
      } else if (known.code === "STALE_REVISION") {
        setNotice({ message: own.stale, errors: [] });
        await client.settings().then(({ data }) => {
          setView(data);
          setDraft((old) => ({ ...old, base: data.generation }));
        }, () => undefined);
      } else {
        const errors = Array.isArray(known.details.errors) ? (known.details.errors as SettingError[]) : [];
        const limit = known.details.reason === "above_licensed_limit" && typeof known.details.licensed_limit_db === "number" ? known.details.licensed_limit_db : null;
        setNotice({ message: `${label(text, "err", known.code)} ${own.refused}`, errors, limit });
      }
    }
    setBusy(false);
  };

  const apply = (confirm: boolean) => {
    const changes = changesOf(catalog, draft.values);
    if (changes === null) setNotice({ message: own.badNumber, errors: [] });
    else void send(() => client.writeSettings(draft.base, changes, confirm), true);
  };

  const found = searchSettings(catalog, search, language).filter((spec) => has(groupFeature(spec.group)));
  const groups = Object.keys(catalog.groups).map((id) => ({ id, specs: found.filter((spec) => spec.group === id) })).filter((group) => group.specs.length > 0);
  const channels = Math.max(1, ...catalog.settings.map((spec) => spec.instance?.max ?? 1));
  const words = search.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const measured = (quantities?.quantities ?? []).filter((spec) => {
    if (!has(metricFeature(spec.id))) return false;
    const all = `alarm ${own.alarmLimits} ${spec.id} ${spec.names[language]} ${spec.names.en}`.toLocaleLowerCase();
    return words.every((part) => all.includes(part));
  });
  const measure = measured.find((spec) => spec.id === quantity) ?? measured[0];
  const nameOf = (key: string) => {
    for (const spec of catalog.settings) {
      for (let at = 1; at <= (spec.instance?.max ?? 1); at += 1) {
        if (keyOf(spec, at) === key) return `${spec.names[language] ?? spec.names.en}${spec.instance ? ` (${own.channel} ${at})` : ""}`;
      }
    }
    return key;
  };
  const alarmLocked = !may(me, catalog.alarm_limits.permission) || !writer;

  return (
    <section className="settings" data-testid="settings">
      <h1>{text.settings}</h1>
      <p>{own.intro}</p>
      {!writer && <p data-testid="read-only">{own.readOnly}</p>}
      {view.rf_off !== true && <p className="problem" data-testid="rf-not-off">{own.rfNotOff}</p>}
      <div className="row">
        <label>{own.search}<input type="search" name="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label>
          {own.channel}
          <select name="channel" value={channel} onChange={(event) => setChannel(Number(event.target.value))}>
            {Array.from({ length: channels }, (_item, index) => <option key={index} value={index + 1}>{index + 1}</option>)}
          </select>
        </label>
      </div>
      {groups.length === 0 && measured.length === 0 && <p>{own.noMatch}</p>}
      {groups.length > 1 && (
        <nav className="group-index" aria-label={shown.groups}>
          {groups.map((group) => {
            const touched = group.specs.filter((spec) => keyOf(spec, channel) in draft.values).length;
            return (
              <button key={group.id} type="button" data-jump={group.id} onClick={() => {
                setClosed((old) => old.filter((id) => id !== group.id));
                document.getElementById(`setting-group-${group.id}`)?.scrollIntoView?.({ behavior: "smooth" });
              }}>
                <Glyph name={groupGlyph(group.id)} size={26} />
                <span>{catalog.groups[group.id]?.[language] ?? group.id}</span>
                <small>{group.specs.length}{touched > 0 && ` · ${touched} ${shown.changed}`}</small>
              </button>
            );
          })}
        </nav>
      )}
      {groups.map((group) => {
        const open = words.length > 0 || !closed.includes(group.id);
        return (
        <fieldset key={group.id} id={`setting-group-${group.id}`} data-group={group.id}>
          <legend>
            <button type="button" className="panel-toggle" aria-expanded={open} onClick={() => setClosed((old) => (open ? [...old, group.id] : old.filter((id) => id !== group.id)))}>
              <Glyph name={groupGlyph(group.id)} size={20} /><span>{catalog.groups[group.id]?.[language] ?? group.id}</span>
            </button>
          </legend>
          <div className="setting-grid" hidden={!open}>
          {group.specs.map((spec) => {
            const key = keyOf(spec, channel);
            const allowed = writer && may(me, spec.permission);
            const blocked = spec.apply === "rf_off" && view.rf_off !== true;
            return (
              <div className="setting" key={spec.id} data-setting={key} data-changed={key in draft.values || undefined}>
                <label>
                  {spec.names[language] ?? spec.names.en}{spec.unit === null ? "" : ` (${unitText(spec.unit)})`}
                  <Control spec={spec} name={key} written={written} value={draft.values[key] ?? writtenValue(view, key)} disabled={!allowed || blocked || busy}
                    onChange={(value) => type(key, value)} />
                </label>
                {spec.type === "boolean" && ((draft.values[key] ?? writtenValue(view, key)) === "true"
                  ? <Mark shape="circle" sign="✓" text={shown.switchOn} />
                  : <Mark shape="dashed" sign="–" text={shown.switchOff} />)}
                <details className="field-more">
                  <summary><Glyph name="info" size={14} />{VISUAL_TEXT[language].more}</summary>
                  <small className="hint">
                    <code>{key}</code> · {word(own, `apply_${spec.apply}`)} · {fill(own.factory, written(String(spec.default)) || "—")}
                  </small>
                </details>
                {!allowed && <small className="hint">{own.locked}</small>}
                {key === "system.history_days" && typeof view.history_space?.days_max === "number" && (
                  <small className="hint" data-testid="history-space">{fill(own.historyRoom, view.history_space.days_max)}</small>
                )}
              </div>
            );
          })}
          </div>
        </fieldset>
        );
      })}
      {measure && (
        <fieldset data-group="alarm">
          <legend>{own.alarmLimits}</legend>
          <label>
            {own.quantity}
            <select name="quantity" value={measure.id} onChange={(event) => setQuantity(event.target.value)}>
              {measured.map((spec) => <option key={spec.id} value={spec.id}>{spec.names[language] ?? spec.names.en}</option>)}
            </select>
          </label>
          <p className="hint">{own.alarmHint}</p>
          {catalog.alarm_limits.fields.map((field) => {
            const key = alarmKey(measure.id, field);
            const preset = (measure.limits as Record<string, number | null>)[field];
            return (
              <div className="setting" key={key} data-setting={key} data-changed={key in draft.values || undefined}>
                <label>
                  {word(own, field)}
                  <input name={key} inputMode="decimal" value={draft.values[key] ?? writtenValue(view, key)} placeholder={preset === null || preset === undefined ? "" : String(preset)}
                    disabled={alarmLocked || busy} onChange={(event) => type(key, event.target.value)} />
                </label>
              </div>
            );
          })}
        </fieldset>
      )}
      <div className="apply-bar" role="region" aria-label={own.apply}>
        {notice && (
          <div role="alert" className="problem">
            <p>{notice.message}</p>
            {notice.errors.length > 0 && (
              <ul>
                {notice.errors.map((error) => (
                  <li key={`${error.setting}-${error.code}`} data-error={error.setting}>{nameOf(error.setting)}: {error.setting === "system.history_days" && error.code === "INVALID_STATE" ? own.noRoom
                    : typeof notice.limit === "number" && /^fm\.[1-8]\.level_db$/.test(error.setting) ? fill(own.aboveLimit, notice.limit) : word(own, `why_${error.code}`)} <code>{error.reason}</code></li>
                ))}
              </ul>
            )}
          </div>
        )}
        {done && <p role="status">{own.applied}</p>}
        {pending.length > 0 && (
          <>
            <p data-testid="pending">{fill(own.pending, pending.length)}</p>
            <ul>{pending.map((key) => <li key={key}>{nameOf(key)}: {written(writtenValue(view, key)) || "—"} → {written(draft.values[key] ?? "") || "—"}</li>)}</ul>
          </>
        )}
        {pending.length > CHANGES_MAX && <p role="alert" className="problem">{own.tooMany}</p>}
        {asking ? (
          <div className="confirm" role="alertdialog" aria-label={asking.kind === "apply" ? own.confirmApply : own.confirmRollback}>
            <p>{asking.kind === "apply" ? own.confirmApply : own.confirmRollback}</p>
            {asking.kind === "apply" && <ul>{asking.settings.map((key) => <li key={key}>{nameOf(key)}</li>)}</ul>}
            <button type="button" data-action="confirm" disabled={busy} onClick={() => (asking.kind === "apply"
              ? apply(true) : void send(() => client.rollbackSettings(view.generation, true), false))}>{own.confirm}</button>
            <button type="button" data-action="cancel" onClick={() => setAsking(null)}>{own.cancel}</button>
          </div>
        ) : writer && (
          <>
            <button type="button" data-action="apply" disabled={busy || pending.length === 0 || pending.length > CHANGES_MAX} onClick={() => apply(false)}>{own.apply}</button>
            <button type="button" data-action="discard" disabled={busy || pending.length === 0} onClick={discard}>{own.discard}</button>
            <button type="button" data-action="rollback" disabled={busy || !view.can_rollback} onClick={() => setAsking({ kind: "rollback" })}>{own.rollback}</button>
          </>
        )}
      </div>
    </section>
  );
}
