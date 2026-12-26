// =============================================================================
// SYNWAVE - src/views/Stations.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The DAB/DAB+ multiplex of the server computer: its name and capacity, the
// saved multiplexes, the streaming stations with their level meters, and, with
// the permission to configure, changing all of it. Nothing here leads to
// transmission.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import { STATION_SWITCHES, type Identity, type Leveller, type Station, type StationFields, type StationLevels, type StationSwitches, type StationsView } from "../api/types";
import { codecName, levelName, unitsOf } from "../dabAudio";
import type { Language, Texts } from "../i18n";
import { may } from "../model";
import { EDITOR_TEXT, fill, refusalWords, type EditorTexts } from "../multiplexEditorText";
import { play } from "../stationsAudio";
import { STATION_TEXT, type StationTexts } from "../stationsText";
import { ENCODER_TEXT } from "../encoderText";
import { LEVELLING_TEXT } from "../levellingText";
import { encoderName } from "./stations/EncoderChoice";
import { STATION_EDITOR_TEXT } from "../stationEditorText";
import { CapacityBar } from "./CapacityBar";
import { Ask } from "./stations/Ask";
import { EnsembleForm } from "./stations/EnsembleForm";
import { Logo } from "./stations/Logo";
import { NetworkPanel } from "./stations/NetworkPanel";
import { OutputsPanel } from "./stations/OutputsPanel";
import { SavedPanel } from "./stations/SavedPanel";
import { EMPTY, fieldsOf, StationForm } from "./stations/StationForm";
import { SubchannelTable } from "./stations/SubchannelTable";
import { SwitchesPanel } from "./stations/SwitchesPanel";
import { TestPanel } from "./stations/TestPanel";
import { VuMeter } from "./VuMeter";
import { Intro } from "./visual/Intro";

/** The form opens below the meters of its card: it is brought into view. */
const showForm = (node: HTMLDivElement | null) => node?.scrollIntoView?.({ behavior: "smooth", block: "start" });

const POLL_MS = 500;
const LEVELS_MS = 100;
/** The newest source changes; the service keeps the others. */
const EVENTS_SHOWN = 6;
/** A server without switches has every function on. */
const ALL_ON = Object.fromEntries(STATION_SWITCHES.map((name) => [name, true])) as StationSwitches;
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

export function Stations({ language, text, client, me, onAvailable }: {
  language: Language; text: Texts; client: Client; me: Identity | null;
  /** Told when the server turns out to have streaming stations set up, or not to. */
  onAvailable?: (available: boolean) => void;
}) {
  const own = STATION_TEXT[language];
  const more = EDITOR_TEXT[language];
  const parts = STATION_EDITOR_TEXT[language];
  const [section, setSection] = useState<"services" | "subchannels" | "outputs" | "switches">("services");
  const [moving, setMoving] = useState<number[] | null>(null);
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
  const switches = view?.switches ?? ALL_ON;
  const metering = view?.enabled === true && view.report?.output !== undefined && switches.levels;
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
      setProblem(!(failure instanceof ApiFailure) ? String(failure) : failure.details.reason === "feature_off" ? parts.featureOff : refusalWords(more, failure.details) ?? failure.message);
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
    // A running multiplexer starts again, so a person says so first.
    if (output && editor) setMoving(ids);
    else void send(() => client.orderStations(ids));
  };
  const used = report?.capacity.used ?? 0;
  const form = (station: Station | null) => report && (
    <StationForm own={own} more={more} parts={parts} modes={report.channel_modes ?? null} externals={report.external_inputs ?? null} zmqOff={report.network?.zmq_enabled === false} language={language} text={text} start={station ? fieldsOf(station) : EMPTY} adding={station === null} busy={busy}
      offer={{ installed: report.encoders ?? null, capabilities: report.encoder_capabilities ?? null, general: report.encoder, ...(station?.encoder_in_use ? { inUse: station.encoder_in_use } : {}) }}
      levellers={report.leveller === undefined ? null : report.levellers ?? {}} languages={report.languages} sbr={report.sbr_available === true} tls={report.tls_switch === true} addressOnly={station?.tls === "address_only"} editor={editor} used={used} output={output} problem={problem}
      counted={station && station.enabled ? unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec) : 0}
      onSave={(fields, picture) => void save(fields, picture)} onCancel={() => open(null)}
      {...(station === null ? {} : {
        onLogo: (picture: File) => void sendLogo(station.id, picture),
        onLogoRemove: () => void send(() => client.removeStationLogo(station.id)).then(() => setPictures((count) => count + 1)),
      })} />
  );

  const newMultiplex = () => {
    setSection("services");
    setPanel("saved");
  };
  const tabs: readonly (readonly [typeof section, string])[] = [
    ["services", parts.tabServices], ["subchannels", parts.tabSubchannels], ["outputs", parts.tabOutputs],
    ...(view.switches ? [["switches", parts.tabSwitches] as const] : []),
  ];

  return (
    <section className="stations" data-testid="stations">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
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
            <CapacityBar total={report.capacity.total} label={fill(more.used, { used, total: report.capacity.total })} legend={parts.capacityParts} free={parts.free} over={parts.over}
              parts={report.stations.filter((station) => station.enabled).map((station) => ({ key: String(station.id), label: station.name, units: unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec) }))} />
            <div className="capacity-line">
              <span>{own.capacity}: {used} / {report.capacity.total}</span>
              <span>{fill(more.free, { free: report.capacity.total - used })}</span>
            </div>
            {allowed && editor && (
              <div className="mux-actions">
                {switches.setups && <button type="button" data-action="multiplex-new" onClick={newMultiplex}>{parts.newMultiplex}</button>}
                {switches.ensemble && <button type="button" data-action="ensemble-edit" aria-pressed={panel === "ensemble"} onClick={() => setPanel(panel === "ensemble" ? null : "ensemble")}>{more.ensembleEdit}</button>}
                {switches.setups && <button type="button" data-action="setups-open" aria-pressed={panel === "saved"} onClick={() => setPanel(panel === "saved" ? null : "saved")}>{more.setups}</button>}
                {switches.preview && <button type="button" data-action="test-open" aria-pressed={panel === "test"} onClick={() => setPanel(panel === "test" ? null : "test")}>{more.test}</button>}
                {(output || switches.output) && <button type="button" data-action={output ? "output-stop" : "output-start"} disabled={busy}
                  onClick={() => (output ? setPanel("stop") : void send(() => client.setStationsOutput(true)))}>{output ? more.stopOutput : more.startOutput}</button>}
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
          {allowed && switches.ensemble && panel === "ensemble" && (
            <EnsembleForm more={more} editor={parts} text={text} busy={busy} output={output}
              start={{ label: report.ensemble.label, short_label: report.ensemble.short_label ?? "", id: report.ensemble.id, ecc: report.ensemble.ecc ?? "" }}
              onCancel={() => setPanel(null)} onSave={(ensemble) => void send(() => client.setEnsemble(ensemble)).then((done) => {
                // Only its own panel: another one may have been opened while this was being saved.
                if (done) setPanel((shown) => (shown === "ensemble" ? null : shown));
              })} />
          )}
          {allowed && switches.setups && panel === "saved" && <SavedPanel more={more} text={text} client={client} report={report} busy={busy} send={send} />}
          {allowed && switches.preview && panel === "test" && <TestPanel tls={report.tls_switch === true} own={own} more={more} client={client} preview={preview} busy={busy} send={send} listening={listening === 0} listen={switches.listen ? () => listen(0) : null} meters={switches.levels} />}
          <div className="sections" role="group" aria-label={parts.sections}>
            {tabs.map(([id, words]) => <button key={id} type="button" data-action={`section-${id}`} aria-pressed={section === id} onClick={() => setSection(id)}>{words}</button>)}
          </div>
          {section === "subchannels" && <SubchannelTable language={language} parts={parts} stations={report.stations} />}
          {section === "outputs" && <OutputsPanel language={language} text={text} parts={parts} report={report} restartWords={more.restartsMux} allowed={allowed} switchedOn={switches.output !== false} busy={busy}
            onFiles={(files) => void send(() => client.setStationsFiles(files))} />}
          {section === "outputs" && report.network && (
            <NetworkPanel language={language} parts={parts} text={text} inUse={report.network} switchedOn={switches.network !== false} allowed={allowed} busy={busy}
              onApply={(network) => void send(() => client.setStationsNetwork(network))} />
          )}
          {section === "switches" && view.switches && <SwitchesPanel parts={parts} switches={switches} allowed={allowed} busy={busy}
            onChange={(name, on) => void send(() => client.setStationSwitches({ [name]: on }))} />}
          {/* Stays mounted, so that a form being written is not lost by looking at another section. */}
          <div hidden={section !== "services"}>
          {!allowed ? <p className="hint">{own.noRole}</p> : editing === null && switches.edit && (
            <button type="button" className="primary" data-action="station-add" onClick={() => open("new")}>+ {own.add}</button>
          )}
          {editing === "new" && switches.edit && <div ref={showForm}>{form(null)}</div>}
          {moving !== null && <Ask words={parts.confirmOrder} action="station-order" busy={busy} text={text} onNo={() => setMoving(null)}
            onYes={() => { const ids = moving; setMoving(null); void send(() => client.orderStations(ids)); }} />}
          {report.leveller !== undefined && (
            <div className="row" data-testid="general-leveller">
              <label>{LEVELLING_TEXT[language].leveller}
                <select name="general-leveller" value={report.leveller} disabled={!allowed || !switches.edit || busy}
                  onChange={(event) => { const chosen = event.target.value as Leveller | ""; void send(() => client.setStationsLeveller(chosen)); }}>
                  <option value="">{LEVELLING_TEXT[language].ofService}</option>
                  {(["synwave", "loudnorm"] as const).map((one) => (
                    <option key={one} value={one} disabled={report.levellers?.[one] === false}>{LEVELLING_TEXT[language][one]}{report.levellers?.[one] === false ? ` (${LEVELLING_TEXT[language].missing})` : ""}</option>
                  ))}
                </select>
              </label>
              {report.loudness_target && <span className="hint">{fill(LEVELLING_TEXT[language].target, { lufs: report.loudness_target.lufs, peak: report.loudness_target.true_peak_dbtp })}</span>}
            </div>
          )}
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
                  {allowed && editor && switches.order && (
                    <span className="order">
                      <button type="button" data-action="station-up" aria-label={`${more.up}: ${station.name}`} title={more.up} disabled={busy || at === 0} onClick={() => move(at, -1)}>▲</button>
                      <button type="button" data-action="station-down" aria-label={`${more.down}: ${station.name}`} title={more.down} disabled={busy || at === report.stations.length - 1} onClick={() => move(at, 1)}>▼</button>
                    </span>
                  )}
                </div>
                {(station.tls === "off" || station.tls === "address_only") && <p className="hint" data-testid="certificate-note">{station.tls === "off" ? own.tlsStationOff : own.tlsHls}</p>}
                {switches.levels && <VuMeter levels={levelsOf(station)} own={more} left={own.left} right={own.right} />}
                <span className="station-now">{own.title_now}: {station.title || "—"}</span>
                <span className="station-now">{own.onReceiver}: {station.label_on_air || "—"}</span>
                <span className="hint">{station.label} · {station.sid} · {codecName(station.codec)}{station.channel_mode === undefined ? "" : ` · ${parts[`cm_${station.channel_mode}`]}`} · {station.bitrate_kbps} kbit/s{station.sbr === true ? " · HE-AAC" : ""}{station.external_encoder ? ` · ${station.external_encoder}` : ""}{editor ? ` · ${levelName(station.protection ?? 3, station.codec ?? "dab+")} · ${unitsOf(station.bitrate_kbps, station.protection ?? 3, station.codec)} CU` : ""}</span>
                {station.encoder_in_use && <span className="station-now" data-testid="encoder-in-use">{ENCODER_TEXT[language].encoderInUse}: <strong>{encoderName(station.encoder_in_use, ENCODER_TEXT[language])}</strong></span>}
                {station.leveller_in_use && <span className="station-now" data-testid="leveller-in-use">{LEVELLING_TEXT[language].inUse}: <strong>{(LEVELLING_TEXT[language] as Record<string, string>)[station.leveller_in_use] ?? station.leveller_in_use}</strong></span>}
                <div className="row">
                  {switches.listen && (
                    <button type="button" data-action="station-listen" aria-pressed={listening === station.id} disabled={station.on_air === "off" || station.on_air === "external"} onClick={() => listen(station.id)}>
                      {listening === station.id ? own.stopListen : own.listen}
                    </button>
                  )}
                  {allowed && (switches.monitor || report.monitor === station.id) && (
                    <button type="button" data-action="station-monitor" aria-pressed={report.monitor === station.id} disabled={busy || station.on_air === "off" || station.on_air === "external"}
                      onClick={() => void send(() => client.monitorStation(report.monitor === station.id ? null : station.id))}>
                      {report.monitor === station.id ? own.stopMonitor : own.monitor}
                    </button>
                  )}
                  {allowed && switches.edit && removing !== station.id && (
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
                {editing === station.id && switches.edit && <div ref={showForm}>{form(station)}</div>}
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
          </div>
        </>
      )}
    </section>
  );
}
