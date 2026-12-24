// =============================================================================
// SYNWAVE - src/views/Stations.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The DAB+ streaming stations of the server computer: what each one is doing,
// its level, listening to it, and changing the list with the permission to
// configure. Nothing here leads to transmission.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, Station, StationFields, StationsView } from "../api/types";
import type { Language, Texts } from "../i18n";
import { may } from "../model";
import { play } from "../stationsAudio";
import { STATION_TEXT, type StationTexts } from "../stationsText";

const POLL_MS = 500;
const FLOOR_DB = -60;
/** ETSI codes of the languages offered; the names come from the browser. */
const LANGUAGES: readonly [number, string][] = [[10, "es"], [3, "ca"], [13, "eu"], [19, "gl"], [9, "en"], [15, "fr"], [8, "de"], [21, "it"], [33, "pt"]];
const BITRATES = Array.from({ length: 21 }, (_, index) => 32 + index * 8);

const EMPTY: StationFields = {
  name: "", label: "", short_label: "", url: "", backup_url: "", fallback_file: "", text: "", genre: 0, language: 10, sid: "",
  bitrate_kbps: 96, loudness: true, enabled: true, logo_from_stream: true,
};
const fieldsOf = (station: Station) =>
  ({
    ...Object.fromEntries((Object.keys(EMPTY) as (keyof StationFields)[]).map((key) => [key, station[key]])), sbr: station.sbr === true,
  }) as unknown as StationFields;

function languageName(code: string, shown: Language): string {
  try {
    return new Intl.DisplayNames([shown], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function Level({ name, peak, rms, none }: { name: string; peak: number | null; rms: number | null; none: string }) {
  const shown = peak === null ? "—" : `${peak.toFixed(0)} dBFS`;
  return (
    <span className="row">
      <span>{name}</span>
      <meter min={FLOOR_DB} max={0} low={-18} high={-6} optimum={-30} value={Math.max(FLOOR_DB, rms ?? FLOOR_DB)}
        aria-label={`${name}: ${peak === null ? none : shown}`} />
      <span>{shown}</span>
    </span>
  );
}

function StationForm({ own, language, text, start, busy, sbr, onSave, onCancel }: {
  own: StationTexts; language: Language; text: Texts; start: StationFields; busy: boolean; sbr: boolean;
  onSave: (fields: StationFields) => void; onCancel: () => void;
}) {
  const [fields, setFields] = useState(start);
  const input = (key: "name" | "label" | "short_label" | "url" | "backup_url" | "fallback_file" | "text" | "sid", title: string, max: number, type = "text") => (
    <label>{title}
      <input name={key} type={type} maxLength={max} value={fields[key]} required={key === "name"}
        onChange={(event) => setFields({ ...fields, [key]: event.target.value })} />
    </label>
  );
  const check = (key: "loudness" | "enabled" | "logo_from_stream", title: string) => (
    <label><input name={key} type="checkbox" checked={fields[key]} onChange={(event) => setFields({ ...fields, [key]: event.target.checked })} /> {title}</label>
  );
  const listed = LANGUAGES.some(([code]) => code === fields.language);
  return (
    <form data-testid="station-form" onSubmit={(event: FormEvent) => {
      event.preventDefault();
      // A service without the choice refuses the field, so it is only sent where it is offered.
      const { sbr: chosen, ...rest } = fields;
      onSave(sbr ? { ...rest, sbr: chosen === true } : rest);
    }}>
      <fieldset>
        <legend>{fields.name || own.add}</legend>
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
        <label>{own.bitrate}
          <select name="bitrate_kbps" value={fields.bitrate_kbps} onChange={(event) => setFields({ ...fields, bitrate_kbps: Number(event.target.value) })}>
            {BITRATES.map((rate) => <option key={rate} value={rate}>{rate}</option>)}
          </select>
        </label>
        {check("loudness", own.loudness)}
        {check("enabled", own.enabled)}
        {check("logo_from_stream", own.streamLogo)}
        <label><input name="sbr" type="checkbox" checked={sbr && fields.sbr === true} disabled={!sbr} aria-describedby="station-sbr-help"
          onChange={(event) => setFields({ ...fields, sbr: event.target.checked })} /> {own.sbr}</label>
        <p className="hint" id="station-sbr-help">{own.sbrHelp}{sbr ? "" : ` ${own.sbrMissing}`}</p>
        <p className="hint">{own.defaults}</p>
        <div className="row">
          <button type="submit" data-action="station-save" disabled={busy}>{own.save}</button>
          <button type="button" data-action="station-cancel" onClick={onCancel}>{text.cancel}</button>
        </div>
      </fieldset>
    </form>
  );
}

/** The picture as a data address: the pages of Studio take no other kind. */
function Logo({ client, station, own }: { client: Client; station: Station; own: StationTexts }) {
  const [source, setSource] = useState<string | null>(null);
  useEffect(() => {
    setSource(null);
    if (!station.logo) return;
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

export function Stations({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = STATION_TEXT[language];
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
      setProblem(failure instanceof ApiFailure ? failure.message : String(failure));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (fields: StationFields) => {
    const target = editing;
    if (await send(() => (target === "new" || target === null ? client.addStation(fields) : client.changeStation(target, fields)))) setEditing(null);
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

  return (
    <section className="stations" data-testid="stations">
      <h2>{own.title}</h2>
      <p className="hint">{own.intro}</p>
      {!view.enabled || report === null ? <p data-testid="stations-off">{own.off}</p> : (
        <>
          {stale && <p role="alert" className="problem">{own.noAnswer}</p>}
          <dl className="facts">
            <dt>{own.ensemble}</dt><dd>{report.ensemble.label} ({report.ensemble.id})</dd>
            <dt>{own.channel}</dt><dd>{report.channel} — {own.notAir}</dd>
            <dt>{own.encoder}</dt><dd>{report.encoder}</dd>
            <dt>{own.capacity}</dt><dd>{report.capacity.used} / {report.capacity.total}</dd>
            <dt>{own.chain}</dt><dd>{report.chain.state ?? "—"}; {own.frames}: {report.chain.frames ?? "—"}</dd>
          </dl>
          {report.alarms.length > 0 && (
            <ul className="alarms" data-testid="station-alarms">
              {report.alarms.map((item) => {
                const where = report.stations.find((station) => station.id === item.station)?.name;
                return <li key={`${item.code}-${item.station}`} data-severity={item.severity.toUpperCase()}>{where ? `${where}: ` : ""}{alarm(item.code)}</li>;
              })}
            </ul>
          )}
          {problem !== null && <p role="alert" className="problem">{own.failed}: {problem}</p>}
          {!allowed ? <p className="hint">{own.noRole}</p> : editing === null && (
            <button type="button" data-action="station-add" onClick={() => setEditing("new")}>{own.add}</button>
          )}
          {editing === "new" && <StationForm own={own} language={language} text={text} start={EMPTY} busy={busy} sbr={report.sbr_available === true} onSave={(fields) => void save(fields)} onCancel={() => setEditing(null)} />}
          {report.stations.length === 0 && <p>{own.none}</p>}
          <div className="status-cards">
            {report.stations.map((station) => (
              <article key={station.id} className="card" data-station={station.id}>
                <h3>{station.name}</h3>
                <Logo key={pictures} client={client} station={station} own={own} />
                <span data-testid="on-air" data-source={station.on_air}>{source(station.on_air)}</span>
                <Level name={own.left} none={own.noLevel} peak={station.levels?.peak_l ?? null} rms={station.levels?.rms_l ?? null} />
                <Level name={own.right} none={own.noLevel} peak={station.levels?.peak_r ?? null} rms={station.levels?.rms_r ?? null} />
                <span>{own.title_now}: {station.title || "—"}</span>
                <span>{own.onReceiver}: {station.label_on_air || "—"}</span>
                <span className="hint">{station.label} · {station.sid} · {station.bitrate_kbps} kbit/s{station.sbr === true ? " · HE-AAC" : ""}</span>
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
                </div>
                {allowed && (removing === station.id ? (
                  <span className="confirm" role="alertdialog" aria-label={own.remove}>
                    <span>{own.removeConfirm}</span>
                    <button type="button" data-action="station-remove-confirm" disabled={busy} onClick={() => { setRemoving(null); void send(() => client.removeStation(station.id)); }}>{text.confirm}</button>
                    <button type="button" data-action="station-remove-cancel" onClick={() => setRemoving(null)}>{text.cancel}</button>
                  </span>
                ) : (
                  <div className="row">
                    <button type="button" data-action="station-edit" onClick={() => setEditing(station.id)}>{own.edit}</button>
                    <button type="button" data-action="station-remove" onClick={() => setRemoving(station.id)}>{own.remove}</button>
                  </div>
                ))}
                {editing === station.id && (
                  <>
                    <label>{own.uploadLogo}
                      <input name="logo" type="file" accept="image/png,image/jpeg,image/gif,image/webp" disabled={busy} onChange={(event) => {
                        const picture = event.target.files?.[0];
                        if (picture) void send(() => client.uploadStationLogo(station.id, picture)).then(() => setPictures((count) => count + 1));
                      }} />
                    </label>
                    <button type="button" data-action="station-logo-remove" disabled={busy}
                      onClick={() => void send(() => client.removeStationLogo(station.id)).then(() => setPictures((count) => count + 1))}>{own.removeLogo}</button>
                    <StationForm own={own} language={language} text={text} start={fieldsOf(station)} busy={busy} sbr={report.sbr_available === true} onSave={(fields) => void save(fields)} onCancel={() => setEditing(null)} />
                  </>
                )}
              </article>
            ))}
          </div>
          {report.events.length > 0 && (
            <>
              <h3>{own.events}</h3>
              <ul className="events">
                {[...report.events].reverse().map((item, index) => (
                  <li key={`${item.time}-${item.station}-${index}`}><time>{item.time}</time> {item.name}: {source(item.on_air)}</li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
