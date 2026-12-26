// =============================================================================
// SYNWAVE - src/views/ChainSourcesPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The audio sources of the DAB chain: chosen here and applied through the
// server, with the permission and after a confirmation, and what the chain says
// about each of them. The server and the chain service check every value and
// say whether choosing is possible; a user who only reads is told no address.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import { CHAIN_CODEC_MODES, type ChainAudioSetting, type ChainCodec, type ChosenSource, type DabChain, type DabMultiplexView, type Identity, type Levels } from "../api/types";
import { APPLY_TEXT } from "../applyText";
import { TEXT, type Language } from "../i18n";
import { may } from "../model";
import { EDITOR_TEXT } from "../multiplexEditorText";
import { SOURCE_TEXT } from "../sourceText";
import { VuMeter } from "./VuMeter";
import { Intro } from "./visual/Intro";

const POLL_MS = 2000;
const PSY_MODELS = ["improved", "classic", "tuned"] as const;
const MISSING = "\u2014";
const overHttp = (input: string) => /^https?:/.test(input);
const overFile = (input: string) => input.startsWith("file:");
const hlsOverHttps = (input: string) => /^https:.*\.m3u8($|[?#])/i.test(input.trim());

/** A source of the chain as a row of the list, with nothing it does not say. */
export function chosenOf(item: ChainAudioSetting): ChosenSource {
  return tidy({
    subchannel: item.subchannel, codec: item.codec, input: item.input ?? "", channel_mode: item.channel_mode ?? undefined,
    sbr: item.sbr, silence_after_s: item.silence_after_s ?? undefined, tls_verify: item.tls_verify,
    psy_model: item.psy_model, resample: item.resample, input_rate: item.input_rate,
  });
}

/** Only what goes with the codec and the input of a source. */
export function tidy(source: ChosenSource): ChosenSource {
  const modes: readonly string[] = CHAIN_CODEC_MODES[source.codec];
  return {
    subchannel: source.subchannel, codec: source.codec, input: source.input.trim(),
    ...(source.channel_mode !== undefined && modes.includes(source.channel_mode) ? { channel_mode: source.channel_mode } : {}),
    ...(source.codec === "aac" && source.sbr === true ? { sbr: true } : {}),
    ...(source.silence_after_s === undefined ? {} : { silence_after_s: source.silence_after_s }),
    ...(overHttp(source.input.trim()) ? { tls_verify: source.tls_verify !== false } : {}),
    ...(source.psy_model === undefined ? {} : { psy_model: source.psy_model }),
    ...(source.resample === true && overFile(source.input.trim())
      ? { resample: true, ...(source.input_rate === undefined ? {} : { input_rate: source.input_rate }) } : {}),
  };
}

const levelsOf = (level: NonNullable<NonNullable<DabChain["subchannels"][number]["audio"]>["level"]> | null | undefined): Levels | null =>
  level ? {
    peak_l: level.peak_dbfs[0] ?? null, peak_r: level.peak_dbfs[1] ?? null, rms_l: level.rms_dbfs[0] ?? null, rms_r: level.rms_dbfs[1] ?? null,
    hold_l: level.hold_dbfs[0] ?? null, hold_r: level.hold_dbfs[1] ?? null, clip_l: level.clip[0], clip_r: level.clip[1], silent: level.silent,
  } as Levels : null;

export function ChainSourcesPanel({ language, subchannels, client, me = null }: { language: Language; subchannels: number[]; client?: Client | null; me?: Identity | null }) {
  const own = SOURCE_TEXT[language];
  const said = APPLY_TEXT[language];
  const meter = EDITOR_TEXT[language];
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<DabMultiplexView | null>(null);
  const [chain, setChain] = useState<DabChain | null>(null);
  // null until the chain has said what was chosen; from then on it is what the person writes.
  const [draft, setDraft] = useState<ChosenSource[] | null>(null);
  const [asked, setAsked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const allowed = may(me, "configure");

  const read = useCallback(async () => {
    if (!client) return;
    try {
      const now = (await client.dab()).data.chain ?? null;
      setView((await client.dabMultiplex()).data);
      setChain(now);
      if (now?.link === "ok") setDraft((old) => old ?? (now.audio_settings ?? []).filter((item) => item.chosen && item.input !== null).map(chosenOf));
    } catch {
      // What cannot be read is not kept as if it still held.
      setView(null);
      setChain(null);
    }
  }, [client]);
  useEffect(() => {
    if (!open) return;
    void read();
    const timer = setInterval(() => void read(), POLL_MS);
    return () => clearInterval(timer);
  }, [open, read]);

  const run = async (order: () => Promise<unknown>) => {
    setAsked(false);
    setBusy(true);
    setRefused(null);
    try {
      await order();
    } catch (failure) {
      setRefused(failure instanceof ApiFailure ? failure.message : String(failure));
    } finally {
      await read();
      setBusy(false);
    }
  };

  const list = draft ?? [];
  const known = [...new Set([...subchannels, ...(chain?.subchannels ?? []).map((item) => item.id)])].sort((a, b) => a - b);
  const free = known.find((id) => !list.some((item) => item.subchannel === id));
  const change = (index: number, changes: Partial<ChosenSource>) => setDraft(list.map((item, at) => (at === index ? { ...item, ...changes } : item)));
  const taken = list.some((item, at) => list.findIndex((other) => other.subchannel === item.subchannel) !== at);
  const complete = !taken && list.every((item) => item.input.trim() !== "");
  const why = !view?.enabled ? own.notSetUp : !allowed ? said.noRole : !view.takes_sources ? own.notTaken : view.sources_on === false && list.length > 0 ? own.off : null;
  const takes = (field: string) => view?.source_fields?.includes(field) === true;
  const inUse = chain?.link === "ok" ? chain.audio_settings ?? [] : [];

  return (
    <section className="chain-sources" data-testid="chain-sources">
      <button type="button" data-action="sources-open" aria-expanded={open} onClick={() => setOpen(!open)}>{own.show}</button>
      {open && (
        <div className="mux-panel">
          <Intro language={language}>{own.intro}</Intro>
          <p className="hint">{own.licence}</p>
          <p className="hint">{own.packets}</p>
          {view?.sources_on !== undefined && (
            <label className="check">
              <input type="checkbox" name="sources-allowed" checked={view.sources_on} disabled={!allowed || busy || !client}
                onChange={(event) => void run(() => client!.setStationSwitches({ sources: event.target.checked }))} />
              {own.allow}
            </label>
          )}
          {allowed && (
            <>
              <h4>{own.rows}</h4>
              {list.length === 0 && <p data-testid="no-sources">{own.none}</p>}
              {list.map((item, index) => (
                <fieldset key={index} data-source={item.subchannel}>
                  <label>{own.subchannel}
                    <select name={`subchannel-${index}`} value={item.subchannel} onChange={(event) => change(index, { subchannel: Number(event.target.value) })}>
                      {[...new Set([...known, item.subchannel])].map((id) => <option key={id} value={id}>{id}</option>)}
                    </select>
                  </label>
                  <label>{own.codec}
                    <select name={`codec-${index}`} value={item.codec} onChange={(event) => change(index, { codec: event.target.value as ChainCodec, channel_mode: undefined })}>
                      <option value="aac">AAC (DAB+)</option>
                      <option value="mp2">MP2 (DAB)</option>
                    </select>
                  </label>
                  <label>{own.input}
                    <input name={`input-${index}`} value={item.input} maxLength={800} spellCheck={false} autoComplete="off" onChange={(event) => change(index, { input: event.target.value })} />
                  </label>
                  <p className="hint">{own.hint}</p>
                  <label>{own.mode}
                    <select name={`mode-${index}`} value={item.channel_mode ?? "auto"} onChange={(event) => change(index, { channel_mode: event.target.value as ChosenSource["channel_mode"] })}>
                      {CHAIN_CODEC_MODES[item.codec].map((mode) => <option key={mode} value={mode}>{own[`m_${mode}`]}</option>)}
                    </select>
                  </label>
                  {item.codec === "aac" && (
                    <label className="check"><input type="checkbox" name={`sbr-${index}`} checked={item.sbr === true} onChange={(event) => change(index, { sbr: event.target.checked })} />{own.sbr}</label>
                  )}
                  <label>{own.silence}
                    <input type="number" name={`silence-${index}`} min={0} max={3600} value={item.silence_after_s ?? ""}
                      onChange={(event) => change(index, { silence_after_s: event.target.value === "" ? undefined : Math.max(0, Math.min(3600, Math.round(Number(event.target.value)))) })} />
                  </label>
                  {takes("psy_model") && (
                    <label>{own.psyModel}
                      <select name={`psy-${index}`} value={item.psy_model ?? ""} onChange={(event) => change(index, { psy_model: (event.target.value || undefined) as ChosenSource["psy_model"] })}>
                        <option value="">{own.general}</option>
                        {PSY_MODELS.map((model) => <option key={model} value={model}>{model}</option>)}
                      </select>
                    </label>
                  )}
                  {takes("resample") && overFile(item.input.trim()) && (
                    <label className="check"><input type="checkbox" name={`resample-${index}`} checked={item.resample === true} onChange={(event) => change(index, { resample: event.target.checked })} />{own.resample}</label>
                  )}
                  {takes("input_rate") && item.resample === true && overFile(item.input.trim()) && (
                    <label>{own.inputRate}
                      <input type="number" name={`rate-${index}`} min={8000} max={192000} value={item.input_rate ?? ""}
                        onChange={(event) => change(index, { input_rate: event.target.value === "" ? undefined : Math.round(Number(event.target.value)) })} />
                    </label>
                  )}
                  {overHttp(item.input) && (
                    <>
                      <label className="check"><input type="checkbox" name={`tls-${index}`} checked={item.tls_verify !== false} onChange={(event) => change(index, { tls_verify: event.target.checked })} />{own.tls}</label>
                      {item.tls_verify === false && <p className="problem" role="note">{own.tlsOff}</p>}
                      {item.tls_verify !== false && hlsOverHttps(item.input) && <p className="problem" role="note">{own.tlsHls}</p>}
                    </>
                  )}
                  <button type="button" data-action="remove-source" onClick={() => setDraft(list.filter((_, at) => at !== index))}>{own.remove}</button>
                </fieldset>
              ))}
              <div className="row">
                <button type="button" data-action="add-source" disabled={free === undefined} onClick={() => setDraft([...list, { subchannel: free!, codec: "aac", input: "" }])}>{own.add}</button>
                <button type="button" data-action="apply-sources" disabled={busy || asked || why !== null || draft === null || !complete || view?.can_apply !== true} aria-describedby="sources-apply-why" onClick={() => setAsked(true)}>{own.apply}</button>
              </div>
              {asked && (
                <span className="confirm" role="alertdialog" aria-label={own.apply}>
                  <span>{own.applyConfirm}</span>
                  <button type="button" data-action="sources-confirm" disabled={busy} onClick={() => void run(() => client!.applyDabSources(list.map(tidy)))}>{TEXT[language].confirm}</button>
                  <button type="button" data-action="sources-cancel" onClick={() => setAsked(false)}>{TEXT[language].cancel}</button>
                </span>
              )}
              {!complete && <p className="hint">{own.incomplete}</p>}
            </>
          )}
          <p className="hint" id="sources-apply-why">{why}</p>
          {why === null && view && <p data-testid="sources-state" data-state={view.state ?? "unknown"} role="status">{said.state}: {said[`s_${view.state ?? "unknown"}`]}{view.detail === null ? "" : ` \u00b7 ${view.detail}`}</p>}
          {refused !== null && <p role="alert" className="problem">{said.failed}: {refused}</p>}
          {inUse.length > 0 && (
            <div className="scroll">
              <table data-testid="sources-in-use">
                <caption>{own.inUse}</caption>
                <thead><tr><th>{own.subchannel}</th><th>{own.codec}</th><th>{own.kind}</th><th>{own.input}</th><th>{own.mode}</th><th>{own.audio}</th><th>{own.restarts}</th><th>{own.levels}</th><th>{own.origin}</th></tr></thead>
                <tbody>
                  {inUse.map((item) => {
                    const found = chain?.subchannels.find((entry) => entry.id === item.subchannel);
                    return (
                      <tr key={item.subchannel} data-subchannel={item.subchannel}>
                        <td>{item.subchannel}</td>
                        <td>{item.codec.toUpperCase()}</td>
                        <td>{found?.input_kind ?? MISSING}</td>
                        <td>{item.input ?? own.hidden}</td>
                        <td>{item.channel_mode === null ? MISSING : own[`m_${item.channel_mode}`]}</td>
                        <td data-audio={found?.audio?.state ?? "unknown"}>{found?.audio ? own[`a_${found.audio.state}`] : MISSING}</td>
                        <td>{found?.audio?.restarts ?? MISSING}</td>
                        <td><VuMeter compact simulated levels={levelsOf(found?.audio?.level)} stamp={found?.audio?.level} own={meter} left={`L ${item.subchannel}`} right={`R ${item.subchannel}`} /></td>
                        <td>
                          {item.chosen ? own.fromHere : own.fromFile}
                          {!item.chosen && allowed && item.input !== null && (
                            <button type="button" data-action="take-source" disabled={list.some((row) => row.subchannel === item.subchannel)}
                              onClick={() => setDraft([...list, chosenOf(item)])}>{own.take}</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
