// =============================================================================
// SYNWAVE - src/views/Stations.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The DAB/DAB+ multiplex of the server computer: its name and capacity, the
// saved multiplexes, the streaming stations with their level meters, and, with
// the permission to configure, changing all of it. Nothing here leads to
// transmission.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Ensemble, Identity, Station, StationFields, StationLevels, StationsReport, StationsView } from "../api/types";
import type { Language, Texts } from "../i18n";
import { may } from "../model";
import { EDITOR_TEXT, fill, refusalWords, type EditorTexts } from "../multiplexEditorText";
import { play } from "../stationsAudio";
import { STATION_TEXT, type StationTexts } from "../stationsText";
import { VuMeter } from "./VuMeter";

const POLL_MS = 500;
const LEVELS_MS = 100;
/** The newest source changes; the service keeps the others. */
const EVENTS_SHOWN = 6;
/** ETSI codes of the languages offered; the names come from the browser. */
const LANGUAGES: readonly [number, string][] = [[10, "es"], [3, "ca"], [13, "eu"], [19, "gl"], [9, "en"], [15, "fr"], [8, "de"], [21, "it"], [33, "pt"]];
const BITRATES = Array.from({ length: 21 }, (_, index) => 32 + index * 8);
/** DAB (MPEG Layer II, stereo). */
const MP2_BITRATES = [64, 96, 112, 128, 160, 192];
const CU_PER_8K: Record<number, number> = { 1: 12, 2: 8, 3: 6, 4: 4 };
const CAPACITY = 864;
// DAB (MPEG Layer II) takes unequal protection: the capacity units of EN 300 401 at levels 1 to 4; 0 without a profile.
const MP2_CU: Record<number, number[]> = {
  64: [70, 58, 48, 42], 80: [84, 70, 58, 52], 96: [104, 84, 70, 58], 112: [0, 104, 84, 70],
  128: [140, 116, 96, 84], 160: [168, 140, 116, 104], 192: [208, 168, 140, 116],
};
export const unitsOf = (bitrate: number, protection: number, codec: string = "dab+") =>
  codec === "dab" ? (MP2_CU[bitrate]?.[protection - 1] ?? 0) : (bitrate / 8) * (CU_PER_8K[protection] ?? 6);
const levelName = (protection: number, codec: string) => (codec === "dab" ? String(protection) : `${protection}-A`);
/** What a change of these restarts the multiplexer; the rest only restarts the audio of the station. */
const MUX_FIELDS = ["label", "short_label", "genre", "language", "sid", "bitrate_kbps", "codec", "protection", "enabled", "name"] as const;

const EMPTY: StationFields = {
  name: "", label: "", short_label: "", url: "", backup_url: "", fallback_file: "", text: "", genre: 0, language: 10, sid: "",
  bitrate_kbps: 96, loudness: true, enabled: true, logo_from_stream: true, codec: "dab+", protection: 3,
};
const fieldsOf = (station: Station) =>
  ({
    ...Object.fromEntries((Object.keys(EMPTY) as (keyof StationFields)[]).map((key) => [key, station[key] ?? EMPTY[key]])), sbr: station.sbr === true,
  }) as unknown as StationFields;

/** The time of day of an event, as the browser of the person writes it. */
function clock(time: string, language: Language): string {
  const at = new Date(time);
  return Number.isNaN(at.getTime()) ? time : at.toLocaleTimeString(language);
}

/** The state of the multiplexer in words; one this Studio does not know is shown as it comes. */
function chainWords(more: EditorTexts, state: string | null): string {
  if (state === null) return more.cs_none;
  return (more as Record<string, string>)[`cs_${state}`] ?? state;
}

function languageName(code: string, shown: Language): string {
  try {
    return new Intl.DisplayNames([shown], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function StationForm({ own, more, language, text, start, adding, busy, sbr, editor, used, counted, output, problem, onSave, onCancel, onLogo, onLogoRemove }: {
  own: StationTexts; more: EditorTexts; language: Language; text: Texts; start: StationFields; adding: boolean; busy: boolean; sbr: boolean;
  editor: boolean; used: number; counted: number; output: boolean; problem: string | null;
  onSave: (fields: StationFields, picture: File | null) => void; onCancel: () => void;
  onLogo?: (picture: File) => void; onLogoRemove?: () => void;
}) {
  const [fields, setFields] = useState(start);
  // A new station has no number yet: its picture waits here until it is added.
  const [picture, setPicture] = useState<File | null>(null);
  const box = useRef<HTMLFormElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
    box.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  const input = (key: "name" | "label" | "short_label" | "url" | "backup_url" | "fallback_file" | "text" | "sid", title: string, max: number, type = "text") => (
    <label>{title}
      <input name={key} type={type} maxLength={max} value={fields[key]} required={key === "name"}
        onChange={(event) => setFields({ ...fields, [key]: event.target.value })} />
    </label>
  );
  const check = (key: "loudness" | "enabled" | "logo_from_stream", title: string) => (
    <label className="check"><input name={key} type="checkbox" checked={fields[key]} onChange={(event) => setFields({ ...fields, [key]: event.target.checked })} /> {title}</label>
  );
  const listed = LANGUAGES.some(([code]) => code === fields.language);
  const codec = fields.codec ?? "dab+";
  const protection = fields.protection ?? 3;
  const rates = codec === "dab" ? MP2_BITRATES : BITRATES;
  const units = unitsOf(fields.bitrate_kbps, protection, codec);
  const total = used - counted + (fields.enabled ? units : 0);
  const restarts = adding || MUX_FIELDS.some((key) => (fields[key] ?? "") !== (start[key] ?? ""));
  return (
    <form ref={box} className="station-form" data-testid="station-form" onSubmit={(event: FormEvent) => {
      event.preventDefault();
      // A service without a choice refuses the field, so it is only sent where it is offered.
      const { sbr: chosen, codec: coding, protection: level, ...rest } = fields;
      onSave({ ...rest, ...(sbr ? { sbr: codec === "dab+" && chosen === true } : {}), ...(editor ? { codec: coding ?? "dab+", protection: level ?? 3 } : {}) }, picture);
    }}>
      <fieldset>
        <legend>{fields.name || own.add}</legend>
        <div className="form-grid">
          {input("name", own.name, 64)}
          {input("url", own.url, 500, "url")}
          {input("backup_url", own.backup, 500, "url")}
          {input("fallback_file", own.file, 128)}
          {input("label", own.label, 16)}
          {input("short_label", own.short, 8)}
          {input("sid", own.sid, 4)}
          {input("text", own.text, 128)}
          <label>{own.genre}
            <input name="genre" type="number" min={0} max={31} value={fields.genre} onChange={(event) => setFields({ ...fields, genre: Number(event.target.value) })} />
          </label>
          <label>{own.language}
            <select name="language" value={fields.language} onChange={(event) => setFields({ ...fields, language: Number(event.target.value) })}>
              {LANGUAGES.map(([code, iso]) => <option key={code} value={code}>{languageName(iso, language)}</option>)}
              {!listed && <option value={fields.language}>{fields.language.toString(16).toUpperCase()}</option>}
            </select>
          </label>
          {editor && (
            <label>{more.codec}
              <select name="codec" value={codec} onChange={(event) => {
                const next = event.target.value === "dab" ? "dab" : "dab+";
                setFields({ ...fields, codec: next, bitrate_kbps: next === "dab" && !MP2_BITRATES.includes(fields.bitrate_kbps) ? 128 : fields.bitrate_kbps });
              }}>
                <option value="dab+">{more.dabPlus}</option>
                <option value="dab">{more.dabClassic}</option>
              </select>
            </label>
          )}
          <label>{own.bitrate}
            <select name="bitrate_kbps" value={fields.bitrate_kbps} onChange={(event) => setFields({ ...fields, bitrate_kbps: Number(event.target.value) })}>
              {rates.map((rate) => <option key={rate} value={rate}>{rate}</option>)}
            </select>
          </label>
          {editor && (
            <label>{more.protection}
              <select name="protection" value={protection} onChange={(event) => setFields({ ...fields, protection: Number(event.target.value) })}>
                {[1, 2, 3, 4].map((level) => <option key={level} value={level}>{levelName(level, codec)}</option>)}
              </select>
              <span className="hint">{more.protectionHint}</span>
            </label>
          )}
          {check("loudness", own.loudness)}
          {check("enabled", own.enabled)}
          {check("logo_from_stream", own.streamLogo)}
          <label className="check"><input name="sbr" type="checkbox" checked={sbr && codec === "dab+" && fields.sbr === true} disabled={!sbr || codec === "dab"} aria-describedby="station-sbr-help"
            onChange={(event) => setFields({ ...fields, sbr: event.target.checked })} /> {own.sbr}</label>
        </div>
        <p className="hint" id="station-sbr-help">{own.sbrHelp}{sbr ? "" : ` ${own.sbrMissing}`}</p>
        <p className="hint">{own.defaults}</p>
        <div className="logo-field">
          <label>{own.uploadLogo}
            <input name="logo" type="file" accept="image/png,image/jpeg,image/gif,image/webp" disabled={busy} onChange={(event) => {
              const chosen = event.target.files?.[0] ?? null;
              if (onLogo) { if (chosen) onLogo(chosen); } else setPicture(chosen);
            }} />
          </label>
          {onLogoRemove && <button type="button" data-action="station-logo-remove" disabled={busy} onClick={onLogoRemove}>{own.removeLogo}</button>}
        </div>
        {problem !== null && <p role="alert" className="problem">{own.failed}: {problem}</p>}
        {editor && <p data-testid="capacity-preview" className={total > CAPACITY ? "problem" : "hint"}>{fill(more.willUse, { units, total })}{total > CAPACITY ? ` ${more.tooFull}` : ""}</p>}
        {editor && output && <p className="interrupt" data-testid="interrupts">{restarts ? more.restartsMux : more.restartsStation}</p>}
        <div className="row">
          <button type="submit" data-action="station-save" disabled={busy || (editor && total > CAPACITY)}>{own.save}</button>
          <button type="button" data-action="station-cancel" onClick={onCancel}>{text.cancel}</button>
        </div>
      </fieldset>
    </form>
  );
}

/** A question before something that interrupts or takes away. */
function Ask({ words, action, busy, text, onYes, onNo }: { words: string; action: string; busy: boolean; text: Texts; onYes: () => void; onNo: () => void }) {
  return (
    <span className="confirm" role="alertdialog" aria-label={words}>
      <span>{words}</span>
      <button type="button" data-action={`${action}-confirm`} disabled={busy} onClick={onYes}>{text.confirm}</button>
      <button type="button" data-action={`${action}-cancel`} onClick={onNo}>{text.cancel}</button>
    </span>
  );
}

function EnsembleForm({ more, text, start, busy, output, onSave, onCancel }: {
  more: EditorTexts; text: Texts; start: Ensemble; busy: boolean; output: boolean; onSave: (ensemble: Ensemble) => void; onCancel: () => void;
}) {
  const [fields, setFields] = useState(start);
  const input = (key: keyof Ensemble, title: string, max: number) => (
    <label>{title}
      <input name={`ensemble-${key}`} maxLength={max} value={fields[key]} required={key !== "short_label"}
        onChange={(event) => setFields({ ...fields, [key]: event.target.value })} />
    </label>
  );
  return (
    <form className="mux-panel" data-testid="ensemble-form" onSubmit={(event) => { event.preventDefault(); onSave(fields); }}>
      <div className="form-grid">
        {input("label", more.ensembleLabel, 16)}
        {input("short_label", more.ensembleShort, 8)}
        {input("id", more.eid, 4)}
        {input("ecc", more.ecc, 2)}
      </div>
      {output && <p className="interrupt">{more.restartsMux}</p>}
      <div className="mux-actions">
        <button type="submit" data-action="ensemble-save" disabled={busy}>{text.confirm}</button>
        <button type="button" data-action="ensemble-cancel" onClick={onCancel}>{text.cancel}</button>
      </div>
    </form>
  );
}

type Send = (order: () => Promise<unknown>) => Promise<boolean>;

/** Save, load, duplicate, delete and empty whole multiplexes. */
function SavedPanel({ more, text, client, report, busy, send }: { more: EditorTexts; text: Texts; client: Client; report: StationsReport; busy: boolean; send: Send }) {
  const [name, setName] = useState(report.setup?.name ?? "");
  const [asking, setAsking] = useState<string | null>(null);
  const saved = report.setups ?? [];
  const exists = saved.some((item) => item.name.toLowerCase() === name.trim().toLowerCase());
  const save = () => void send(() => client.savedMultiplex({ action: "save", name: name.trim(), overwrite: exists }));
  return (
    <div className="mux-panel" data-testid="saved-multiplexes">
      <h3>{more.setups}</h3>
      <div className="setup-row">
        <label>{more.setupName} <input name="setup-name" maxLength={32} value={name} onChange={(event) => setName(event.target.value)} /></label>
        <button type="button" data-action="setup-save" disabled={busy || name.trim() === ""}
          onClick={() => (exists && name.trim() !== report.setup?.name ? setAsking("overwrite") : save())}>{more.saveAs}</button>
        <button type="button" data-action="setup-new" disabled={busy} onClick={() => setAsking("new")}>{more.newEmpty}</button>
      </div>
      {asking === "overwrite" && <Ask words={more.overwrite} action="setup-overwrite" busy={busy} text={text} onNo={() => setAsking(null)} onYes={() => { setAsking(null); save(); }} />}
      {asking === "new" && <Ask words={more.newConfirm} action="setup-new" busy={busy} text={text} onNo={() => setAsking(null)}
        onYes={() => { setAsking(null); void send(() => client.savedMultiplex({ action: "new" })); }} />}
      {saved.length === 0 ? <p className="hint">{more.noSetups}</p> : (
        <ul className="setup-list">
          {saved.map((item) => (
            <li key={item.name} data-setup={item.name}>
              <strong>{item.name}</strong>
              <span className="hint">{item.stations} {more.stations} · {item.used_cu}/{CAPACITY} CU{item.name === report.setup?.name ? ` · ${more.inUse}` : ""}</span>
              <button type="button" data-action="setup-load" disabled={busy} onClick={() => setAsking(`load ${item.name}`)}>{more.load}</button>
              <button type="button" data-action="setup-duplicate" disabled={busy}
                onClick={() => void send(() => client.savedMultiplex({ action: "duplicate", name: item.name, to: `${item.name.slice(0, 24)} ${more.copyOf}`.replace(/[^A-Za-z0-9 _.-]/g, "2") }))}>{more.duplicate}</button>
              <button type="button" data-action="setup-delete" disabled={busy} onClick={() => setAsking(`delete ${item.name}`)}>{more.delete}</button>
              {asking === `load ${item.name}` && <Ask words={more.loadConfirm} action="setup-load" busy={busy} text={text} onNo={() => setAsking(null)}
                onYes={() => { setAsking(null); setName(item.name); void send(() => client.savedMultiplex({ action: "load", name: item.name })); }} />}
              {asking === `delete ${item.name}` && <Ask words={more.deleteConfirm} action="setup-delete" busy={busy} text={text} onNo={() => setAsking(null)}
                onYes={() => { setAsking(null); void send(() => client.savedMultiplex({ action: "delete", name: item.name })); }} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A stream listened to and measured before it is part of the multiplex. */
function TestPanel({ own, more, client, preview, busy, send, listening, listen }: {
  own: StationTexts; more: EditorTexts; client: Client; preview: StationLevels["preview"]; busy: boolean; send: Send;
  listening: boolean; listen: () => void;
}) {
  const [url, setUrl] = useState("");
  return (
    <form className="mux-panel" data-testid="stream-test" onSubmit={(event) => { event.preventDefault(); void send(() => client.previewStream({ url: url.trim() })); }}>
      <h3>{more.test}</h3>
      <div className="setup-row">
        <label>{more.testAddress} <input name="preview-url" type="url" maxLength={500} required value={url} onChange={(event) => setUrl(event.target.value)} /></label>
        <button type="submit" data-action="preview-start" disabled={busy}>{more.testStart}</button>
        {preview && <button type="button" data-action="preview-stop" disabled={busy} onClick={() => void send(() => client.previewStream({}))}>{more.testStop}</button>}
        {preview && preview.on_air !== "silence" && <button type="button" data-action="preview-listen" aria-pressed={listening} onClick={listen}>{listening ? own.stopListen : own.listen}</button>}
      </div>
      <p className="hint">{more.testNote}</p>
      {preview && (
        <>
          <p data-testid="preview-state">{preview.on_air === "silence" ? (preview.failed ? more.testFailed : `${more.testConnecting}…`) : preview.title || preview.url}</p>
          <VuMeter levels={preview.levels} own={more} left={own.left} right={own.right} />
        </>
      )}
    </form>
  );
}

/** The picture as a data address: the pages of Studio take no other kind. */
function Logo({ client, station, own }: { client: Client; station: Station; own: StationTexts }) {
  const [source, setSource] = useState<string | null>(null);
  useEffect(() => {
    setSource(null);
    // The station service says "none" for a station without a picture.
    if (!station.logo || station.logo === "none") return;
    let gone = false;
    client.stationLogo(station.id).then((picture) => {
      const reader = new FileReader();
      reader.onload = () => { if (!gone) setSource(String(reader.result)); };
      reader.readAsDataURL(picture);
    }).catch(() => undefined);
    return () => { gone = true; };
  }, [client, station.id, station.logo]);
  if (source === null) return <span className="hint">{own.noLogo}</span>;
  return <img src={source} alt={`${own.logo}: ${station.name}`} width={80} height={60} style={{ objectFit: "contain" }} />;
}

export function Stations({ language, text, client, me, onAvailable }: {
  language: Language; text: Texts; client: Client; me: Identity | null;
  /** Told when the server turns out to have streaming stations set up, or not to. */
  onAvailable?: (available: boolean) => void;
}) {
  const own = STATION_TEXT[language];
  const more = EDITOR_TEXT[language];
  // undefined: not asked yet; null: the server has no such route.
  const [view, setView] = useState<StationsView | null | undefined>(undefined);
  const [stale, setStale] = useState(false);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [listening, setListening] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // A new number after a logo is sent or removed, so that it is read again.
  const [pictures, setPictures] = useState(0);
  const player = useRef<AbortController | null>(null);
  const [live, setLive] = useState<StationLevels | null>(null);
  const [panel, setPanel] = useState<"ensemble" | "saved" | "test" | "stop" | null>(null);

  const read = useCallback(async () => {
    try {
      setView((await client.stations()).data);
      setStale(false);
    } catch (failure) {
      if (failure instanceof ApiFailure && failure.code === "NOT_FOUND") setView(null);
      else setStale(true);
    }
  }, [client]);
  useEffect(() => {
    let gone = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // One request at a time: the next one is asked after the answer to the last.
    const turn = async () => {
      await read();
      if (!gone) timer = setTimeout(() => void turn(), POLL_MS);
    };
    void turn();
    return () => {
      gone = true;
      clearTimeout(timer);
      player.current?.abort();
    };
  }, [read]);

  const available = view?.enabled === true && view.report !== null;
  useEffect(() => onAvailable?.(available), [available, onAvailable]);

  // The meters are fed apart and much faster than the rest, one request at a time.
  const metering = view?.enabled === true && view.report?.output !== undefined;
  useEffect(() => {
    if (!metering) return;
    let gone = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const turn = async () => {
      let wait = LEVELS_MS;
      try {
        const { report: found } = (await client.stationLevels()).data;
        if (!gone) setLive(found);
      } catch {
        // Old figures are not left standing as if they were measured now.
        if (!gone) setLive(null);
        wait = 2000;
      }
      if (!gone) timer = setTimeout(() => void turn(), wait);
    };
    void turn();
    return () => {
      gone = true;
      clearTimeout(timer);
      setLive(null);
    };
  }, [client, metering]);

  if (view === null || view === undefined) return null;
  const report = view.report;
  const allowed = may(me, "configure") || may(me, "administer");

  const send = async (order: () => Promise<unknown>) => {
    setBusy(true);
    setProblem(null);
    try {
      await order();
      await read();
      return true;
    } catch (failure) {
      setProblem(failure instanceof ApiFailure ? refusalWords(more, failure.details) ?? failure.message : String(failure));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const sendLogo = (id: number, picture: Blob) => send(() => client.uploadStationLogo(id, picture)).then(() => setPictures((count) => count + 1));

  const save = async (fields: StationFields, picture: File | null) => {
    const target = editing;
    if (target !== "new" && target !== null) {
      if (await send(() => client.changeStation(target, fields))) setEditing(null);
      return;
    }
    let added: number | undefined;
    if (!await send(async () => { added = ((await client.addStation(fields)).data as { id?: number }).id; })) return;
    setEditing(null);
    if (picture && added !== undefined) await sendLogo(added, picture);
  };

  const open = (target: number | "new" | null) => {
    setProblem(null);
    setEditing(target);
  };

  const listen = (id: number) => {
    player.current?.abort();
    if (listening === id) {
      setListening(null);
      return;
    }
    const stop = new AbortController();
    player.current = stop;
    setListening(id);
    setProblem(null);
    void play((signal) => client.stationAudio(id, signal), stop.signal)
      .catch(() => { if (!stop.signal.aborted) setProblem(own.listenFailed); })
      .finally(() => { if (player.current === stop) setListening(null); });
  };

  const alarm = (code: string) => (own as Record<string, string>)[`a_${code}`] ?? code;
  const source = (code: string) => (own as Record<string, string>)[`o_${code}`] ?? code;
  const editor = report?.output !== undefined;
  const output = report?.output !== false;
  const preview = live?.preview ?? report?.preview ?? null;
  const levelsOf = (station: Station) => {
    const found = live?.stations.find((item) => item.id === station.id);
    return found ? found.levels : station.levels;
  };
  const move = (at: number, by: number) => {
    const ids = (report?.stations ?? []).map((station) => station.id);
    [ids[at], ids[at + by]] = [ids[at + by]!, ids[at]!];
    void send(() => client.orderStations(ids));
  };
  const used = report?.capacity.used ?? 0;
  const form = (station: Station | null) => report && (
    <StationForm own={own} more={more} language={language} text={text} start={station ? fieldsOf(station) : EMPTY} adding={station === null} busy={busy}
      sbr={report.sbr_available === true} editor={editor} used={used} output={output} problem={problem}
      counted={station && station.enabled ? unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec) : 0}
      onSave={(fields, picture) => void save(fields, picture)} onCancel={() => open(null)}
      {...(station === null ? {} : {
        onLogo: (picture: File) => void sendLogo(station.id, picture),
        onLogoRemove: () => void send(() => client.removeStationLogo(station.id)).then(() => setPictures((count) => count + 1)),
      })} />
  );

  return (
    <section className="stations" data-testid="stations">
      <h2>{own.title}</h2>
      <p className="hint">{own.intro}</p>
      {!view.enabled || report === null ? <p data-testid="stations-off">{own.off}</p> : (
        <>
          {stale && <p role="alert" className="problem">{own.noAnswer}</p>}
          <div className="mux-head" data-testid="multiplex">
            <div className="mux-title">
              <h3>{report.ensemble.label}</h3>
              <span>EId {report.ensemble.id}{report.ensemble.ecc ? ` · ECC ${report.ensemble.ecc}` : ""}{editor ? ` · ${more.mode}` : ""}</span>
              <span>{own.channel} {report.channel} — {own.notAir}</span>
            </div>
            <div className="mux-chips">
              {editor && <span data-testid="output-state" data-tone={output ? "live" : "warn"}>{output ? more.outputOn : more.outputOff}</span>}
              <span data-testid="chain-state" data-state={report.chain.state ?? "none"} data-tone={report.chain.state === "degraded" ? "warn" : undefined}>
                {own.chain}: {chainWords(more, report.chain.state)}{report.chain.frames === null ? "" : ` · ${own.frames}: ${report.chain.frames}`}
              </span>
              <span>{own.encoder}: {report.encoder}</span>
              {report.setup && (
                <span data-testid="saved-state" data-tone={report.setup.name === null || report.setup.modified ? "warn" : undefined}>
                  {report.setup.name === null ? more.notSaved : `${report.setup.name}: ${report.setup.modified ? more.unsaved : more.saved}`}
                </span>
              )}
            </div>
            <div className="capacity-bar" role="img" aria-label={fill(more.used, { used, total: report.capacity.total })}>
              {report.stations.filter((station) => station.enabled).map((station) => (
                <span key={station.id} title={`${station.name}: ${unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec)} CU`}
                  style={{ width: `${(unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec) / report.capacity.total) * 100}%` }} />
              ))}
            </div>
            <div className="capacity-line">
              <span>{own.capacity}: {used} / {report.capacity.total}</span>
              <span>{fill(more.free, { free: report.capacity.total - used })}</span>
            </div>
            {allowed && editor && (
              <div className="mux-actions">
                <button type="button" data-action="ensemble-edit" aria-pressed={panel === "ensemble"} onClick={() => setPanel(panel === "ensemble" ? null : "ensemble")}>{more.ensembleEdit}</button>
                <button type="button" data-action="setups-open" aria-pressed={panel === "saved"} onClick={() => setPanel(panel === "saved" ? null : "saved")}>{more.setups}</button>
                <button type="button" data-action="test-open" aria-pressed={panel === "test"} onClick={() => setPanel(panel === "test" ? null : "test")}>{more.test}</button>
                <button type="button" data-action={output ? "output-stop" : "output-start"} disabled={busy}
                  onClick={() => (output ? setPanel("stop") : void send(() => client.setStationsOutput(true)))}>{output ? more.stopOutput : more.startOutput}</button>
                <span className="hint">{more.softwareOutput}. {more.appliesAtOnce}</span>
              </div>
            )}
            {panel === "stop" && <Ask words={more.stopConfirm} action="output-stop" busy={busy} text={text} onNo={() => setPanel(null)}
              onYes={() => { setPanel(null); void send(() => client.setStationsOutput(false)); }} />}
          </div>
          {report.alarms.length > 0 && (
            <ul className="alarms" data-testid="station-alarms">
              {report.alarms.map((item) => {
                const where = report.stations.find((station) => station.id === item.station)?.name;
                return <li key={`${item.code}-${item.station}`} data-severity={item.severity.toUpperCase()}>{where ? `${where}: ` : ""}{alarm(item.code)}</li>;
              })}
            </ul>
          )}
          {problem !== null && editing === null && <p role="alert" className="problem">{own.failed}: {problem}</p>}
          {allowed && panel === "ensemble" && (
            <EnsembleForm more={more} text={text} busy={busy} output={output}
              start={{ label: report.ensemble.label, short_label: report.ensemble.short_label ?? "", id: report.ensemble.id, ecc: report.ensemble.ecc ?? "" }}
              onCancel={() => setPanel(null)} onSave={(ensemble) => void send(() => client.setEnsemble(ensemble)).then((done) => {
                // Only its own panel: another one may have been opened while this was being saved.
                if (done) setPanel((shown) => (shown === "ensemble" ? null : shown));
              })} />
          )}
          {allowed && panel === "saved" && <SavedPanel more={more} text={text} client={client} report={report} busy={busy} send={send} />}
          {allowed && panel === "test" && <TestPanel own={own} more={more} client={client} preview={preview} busy={busy} send={send} listening={listening === 0} listen={() => listen(0)} />}
          {!allowed ? <p className="hint">{own.noRole}</p> : editing === null && (
            <button type="button" className="primary" data-action="station-add" onClick={() => open("new")}>+ {own.add}</button>
          )}
          {editing === "new" && form(null)}
          {report.stations.length === 0 && editing === null && <p className="empty">{own.none}</p>}
          <div className="station-cards">
            {report.stations.map((station, at) => (
              <article key={station.id} className="station-card" data-station={station.id} data-source={station.on_air} data-editing={editing === station.id || undefined}>
                <div className="station-top">
                  <span className="station-art"><Logo key={pictures} client={client} station={station} own={own} /></span>
                  <div>
                    <h3>{station.name}</h3>
                    <span className="source-badge" data-testid="on-air" data-source={station.on_air}>{source(station.on_air)}</span>
                  </div>
                  {allowed && editor && (
                    <span className="order">
                      <button type="button" data-action="station-up" aria-label={`${more.up}: ${station.name}`} title={more.up} disabled={busy || at === 0} onClick={() => move(at, -1)}>▲</button>
                      <button type="button" data-action="station-down" aria-label={`${more.down}: ${station.name}`} title={more.down} disabled={busy || at === report.stations.length - 1} onClick={() => move(at, 1)}>▼</button>
                    </span>
                  )}
                </div>
                <VuMeter levels={levelsOf(station)} own={more} left={own.left} right={own.right} />
                <span className="station-now">{own.title_now}: {station.title || "—"}</span>
                <span className="station-now">{own.onReceiver}: {station.label_on_air || "—"}</span>
                <span className="hint">{station.label} · {station.sid} · {station.codec === "dab" ? "DAB" : "DAB+"} · {station.bitrate_kbps} kbit/s{station.sbr === true ? " · HE-AAC" : ""}{editor ? ` · ${levelName(station.protection ?? 3, station.codec ?? "dab+")} · ${unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec)} CU` : ""}</span>
                <div className="row">
                  <button type="button" data-action="station-listen" aria-pressed={listening === station.id} disabled={station.on_air === "off"} onClick={() => listen(station.id)}>
                    {listening === station.id ? own.stopListen : own.listen}
                  </button>
                  {allowed && (
                    <button type="button" data-action="station-monitor" aria-pressed={report.monitor === station.id} disabled={busy || station.on_air === "off"}
                      onClick={() => void send(() => client.monitorStation(report.monitor === station.id ? null : station.id))}>
                      {report.monitor === station.id ? own.stopMonitor : own.monitor}
                    </button>
                  )}
                  {allowed && removing !== station.id && (
                    <>
                      <button type="button" data-action="station-edit" onClick={() => open(station.id)}>{own.edit}</button>
                      <button type="button" data-action="station-remove" onClick={() => setRemoving(station.id)}>{own.remove}</button>
                    </>
                  )}
                </div>
                {allowed && removing === station.id && (
                  <Ask words={output && editor ? `${own.removeConfirm} ${more.restartsMux}` : own.removeConfirm} action="station-remove" busy={busy} text={text}
                    onNo={() => setRemoving(null)} onYes={() => { setRemoving(null); void send(() => client.removeStation(station.id)); }} />
                )}
                {editing === station.id && form(station)}
              </article>
            ))}
          </div>
          {report.events.length > 0 && (
            <>
              <h3>{own.events}</h3>
              <ul className="events">
                {report.events.slice(-EVENTS_SHOWN).reverse().map((item, index) => (
                  <li key={`${item.time}-${item.station}-${index}`}><time dateTime={item.time}>{clock(item.time, language)}</time> {item.name}: {source(item.on_air)}</li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
