// =============================================================================
// SYNWAVE - src/views/rds/Sources.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The data sources: kept and saved apart from the RDS settings, tested before
// they are used. A stored password never comes back from the server.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../../api/client";
import type { RdsSource, RdsSourcesView, RdsSourceTest } from "../../api/types";
import { label, type Texts } from "../../i18n";
import type { EditorTexts } from "../../rds/texts";
import { Area, changed, Check, Field, lines, Panel, Select } from "./Fields";

const TYPES = ["mqtt", "http", "stream", "tcp", "file"] as const;

/** `filters`: whether the server has the newer filters; an older one refuses settings it does not know. */
export const newSource = (index: number, filters = false): RdsSource => ({
  id: `source-${index}`, name: "", type: "http", enabled: false, url: "", topic: "", path: "", file: "", username: "", password: "", insecure: false,
  ps_template: "", rt_template: "{artist} - {title}", priority: 1, refresh_s: 10, max_age_s: 60, fallback_ps: "", fallback_rt: "", blocked_words: [],
  replacements: [], title_case: false, ...(filters ? { strip_brackets: false, min_chars: 0, hide_words: [] } : {}),
});

const editable = (view: RdsSourcesView): RdsSource[] =>
  view.sources.map(({ has_password: _kept, status: _status, error: _error, age_s: _age, shown: _shown, ...source }) => ({ ...source, password: "" }));

export function Sources({ client, text, t, mayChange }: { client: Client; text: Texts; t: EditorTexts; mayChange: boolean }) {
  const [view, setView] = useState<RdsSourcesView | null>(null);
  const [draft, setDraft] = useState<RdsSource[] | null>(null);
  const [tests, setTests] = useState<Record<number, RdsSourceTest>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const failure = useCallback((thrown: unknown) => {
    const known = thrown instanceof ApiFailure ? thrown : new ApiFailure("INTERNAL_FAULT");
    const problems = Array.isArray(known.details.problems) ? (known.details.problems as { field: string; problem: string }[]) : [];
    setError(`${label(text, "err", known.code)} ${problems.map((item) => `${item.field}: ${item.problem}`).join("; ")}`);
  }, [text]);

  const read = useCallback(async () => {
    try {
      setView((await client.rdsSources()).data);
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
  const list = draft ?? editable(view);
  // A server that takes TCP also has the newer filters.
  const offered = TYPES.filter((key) => key !== "tcp" || (view.types ?? []).includes("tcp"));
  const newer = (view.types ?? []).includes("tcp");
  const patch = (index: number, change: Partial<RdsSource> | null) => setDraft(changed(list, index, change));
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (thrown) {
      failure(thrown);
    }
    setBusy(false);
  };

  return (
    <Panel title={t.sources} help={t.sourcesHelp} name="sources">
      {error && <p role="alert" className="problem">{error}</p>}
      {list.map((source, index) => {
        const state = view.sources.find((item) => item.id === source.id);
        const tried = tests[index];
        const field = (key: keyof RdsSource, title: string, extra?: { type?: string; secret?: boolean; max?: number; min?: number; help?: string }) => (
          <Field name={`source-${index}-${key}`} label={title} value={String(source[key] ?? "")} {...extra}
            onChange={(value) => patch(index, { [key]: extra?.type === "number" ? Number(value) : value })} />
        );
        return (
          <div className="rds-source" key={index} data-source={source.id}>
            <p><strong>{source.name || source.id}</strong> {state && <span className="rds-part">{t[`status_${state.status}`]}{state.error ? ` (${state.error})` : ""}</span>}</p>
            {state?.shown && <p className="hint">{t.raw}: {state.shown.raw} → <code>{state.shown.ps}</code> · {state.shown.radiotext}</p>}
            <div className="rds-row">
              <Check name={`source-${index}-enabled`} text={t.on} checked={source.enabled} disabled={!mayChange} onChange={(enabled) => patch(index, { enabled })} />
              {field("id", t.id, { max: 32 })}
              <Select name={`source-${index}-type`} label={t.type} value={source.type} options={offered.map((key) => [key, t[`type_${key}`]])} onChange={(type) => patch(index, { type: type as RdsSource["type"] })} />
              {source.type === "file" ? field("file", t.file) : field("url", t.url)}
              {source.type === "mqtt" && field("topic", t.topic)}
              {source.type !== "stream" && field("path", t.path)}
              {source.type === "tcp" && <Check name={`source-${index}-insecure`} text={t.insecure} checked={source.insecure} onChange={(insecure) => patch(index, { insecure })} />}
              {source.type !== "file" && source.type !== "tcp" && (
                <>
                  {field("username", t.username)}
                  {field("password", t.password, { secret: true, help: state?.has_password ? t.passwordKept : undefined })}
                  <Check name={`source-${index}-insecure`} text={t.insecure} checked={source.insecure} onChange={(insecure) => patch(index, { insecure })} />
                </>
              )}
              {field("ps_template", t.psTemplate, { max: 64 })}
              {field("rt_template", t.rtTemplate, { max: 128 })}
              {field("priority", t.priority, { type: "number", min: 0, max: 9 })}
              {field("refresh_s", t.refresh, { type: "number", min: 2, max: 3600 })}
              {field("max_age_s", t.maxAge, { type: "number", min: 5, max: 86400 })}
              {field("fallback_ps", t.fallbackPs, { max: 8 })}
              {field("fallback_rt", t.fallbackRt, { max: 64 })}
              <Area name={`source-${index}-blocked`} label={t.blocked} value={source.blocked_words.join("\n")} onChange={(value) => patch(index, { blocked_words: lines(value) })} />
              <Area name={`source-${index}-replacements`} label={t.replacements} value={source.replacements.map((item) => `${item.from}=${item.to}`).join("\n")}
                onChange={(value) => patch(index, { replacements: lines(value).map((line) => ({ from: line.split("=")[0]!, to: line.split("=").slice(1).join("=") })) })} />
              <Check name={`source-${index}-title_case`} text={t.titleCase} checked={source.title_case} onChange={(title_case) => patch(index, { title_case })} />
              {newer && (
                <>
                  <Check name={`source-${index}-strip_brackets`} text={t.stripBrackets} checked={source.strip_brackets === true} onChange={(strip_brackets) => patch(index, { strip_brackets })} />
                  {field("min_chars", t.minChars, { type: "number", min: 0, max: 64 })}
                  <Area name={`source-${index}-hide`} label={t.hideWords} value={(source.hide_words ?? []).join("\n")} onChange={(value) => patch(index, { hide_words: lines(value) })} />
                </>
              )}
            </div>
            {mayChange && (
              <p>
                <button type="button" data-action="test" disabled={busy} onClick={() => void run(async () => {
                  const answer = (await client.testRdsSource(source)).data;
                  setTests((old) => ({ ...old, [index]: answer }));
                })}>{t.test}</button>
                <button data-icon="trash" type="button" onClick={() => { patch(index, null); setTests({}); }}>{t.delete}</button>
              </p>
            )}
            {tried && (
              <p data-testid="source-test" role="status">
                {tried.ok && tried.shown ? <>{t.raw}: {tried.shown.raw} → <code className="rds-name">{tried.shown.ps.padEnd(8, " ")}</code> {tried.shown.radiotext}</> : <>{t.failed} {tried.error}</>}
              </p>
            )}
          </div>
        );
      })}
      {mayChange && (
        <p>
          <button type="button" data-action="add-source" disabled={list.length >= 8} onClick={() => setDraft([...list, newSource(list.length + 1, newer)])}>{t.addSource}</button>
          <button type="button" data-action="save-sources" disabled={busy || draft === null} onClick={() => void run(async () => {
            const clean = draft!.map((source) => ({
              ...source, blocked_words: source.blocked_words.filter((word) => word.trim() !== ""), replacements: source.replacements.filter((item) => item.from !== ""),
              ...(source.hide_words ? { hide_words: source.hide_words.filter((word) => word.trim() !== "") } : {}),
            }));
            setView((await client.setRdsSources(view.revision, clean)).data);
            setDraft(null);
          })}>{t.saveSources}</button>
        </p>
      )}
      <p className="hint">{t.sourceOthers}</p>
    </Panel>
  );
}
