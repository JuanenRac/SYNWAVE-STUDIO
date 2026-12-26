// =============================================================================
// SYNWAVE - src/views/Analyzer.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the RF analyzer received, as the server passes it on: the link, the live
// spectrum and waterfall (LiveSpectrum), the channel, the signals found,
// the FM and DAB figures and mask graphs, the DAB constellation, impulse response
// and transmitters, and the limits that raise alarms (AnalyzerLimits). Levels are relative and uncalibrated. The one thing it changes is where
// the receiver listens (AnalyzerTuner): reception only.
import { useEffect, useState } from "react";
import { ANALYZER_LIMITS_TEXT, type AnalyzerLimitsTexts } from "../analyzerLimitsText";
import { ANALYZER_TEXT, type AnalyzerTexts } from "../analyzerText";
import { ApiFailure, type Client } from "../api/client";
import type { AnalyzerAnswer, AnalyzerDocument, AnalyzerMask, AnalyzerSummary, Identity } from "../api/types";
import type { Language, Texts } from "../i18n";
import { may, STATE_STALE_MS } from "../model";
import { useProfile } from "../profile";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { AnalyzerCampaigns } from "./AnalyzerCampaigns";
import { SessionTrend, SignalBars } from "./AnalyzerCharts";
import { Panel } from "./visual/Panel";
import { Meter, Meters } from "./visual/Meter";
import { AnalyzerCompare } from "./AnalyzerCompare";
import { AnalyzerHistory } from "./AnalyzerHistory";
import { AnalyzerLimits } from "./AnalyzerLimits";
import { dabLimits, fmLimits, MaskPlot, traceOf, Transmitters } from "./AnalyzerPlots";
import { AnalyzerTuner } from "./AnalyzerTuner";
import { LiveSpectrum } from "./LiveSpectrum";
import { Mark } from "./Marks";
import { Facts, MISSING } from "./snapshotParts";
import { Intro } from "./visual/Intro";
import { Simulated } from "./Simulated";

/** How often the server is asked: the spectrum is shown as soon as the server has a new one. */
export const LIVE_POLL_MS = 500;
/** The top of the decibel figures: what is above or below the floor of a plot stays at the edge. */
const CEILING = 0;
/** The composite is drawn in dB against this deviation, down to the floor below. */
const FULL_DEVIATION_HZ = 75_000;
const COMPOSITE_FLOOR = -80;
/** The impulse response is given against its strongest path, down to this. */
const IMPULSE_FLOOR = -60;
/** The constellation is scaled to a mean size of one: points further out than this stay at the edge. */
const CONSTELLATION_EDGE = 1.6;
/** Most points of a line; more bins are folded, keeping the strongest. */
const POINTS = 600;

interface Parts {
  spectrum: AnalyzerAnswer;
  waterfall: AnalyzerAnswer;
  fm: AnalyzerAnswer;
  dab: AnalyzerAnswer;
}

interface Seen {
  summary: AnalyzerSummary | null;
  parts: Parts | null;
  at: number;
  now: number;
  problem: "tooOld" | "failed" | null;
}

/** The documents are untyped: whatever is not what it should be is missing. */
const object = (value: unknown): AnalyzerDocument => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as AnalyzerDocument) : {});
const number = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const word = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);
const numbers = (value: unknown): number[] => (Array.isArray(value) && value.every((item) => number(item) !== null) ? (value as number[]) : []);

/** Whether the large documents have to be asked again: something new was measured, or nothing is held. */
function renewed(before: AnalyzerDocument | null | undefined, now: AnalyzerDocument): boolean {
  return !before || before.sequence !== now.sequence || before.state !== now.state || (number(now.age_s) ?? 0) < (number(before.age_s) ?? 0);
}

function useAnalyzer(client: Client): Seen {
  const [seen, setSeen] = useState<Seen>({ summary: null, parts: null, at: 0, now: 0, problem: null });
  useEffect(() => {
    let shown = true;
    let busy = false;
    let held: { summary: AnalyzerDocument; parts: Parts } | null = null;
    const ask = async () => {
      setSeen((old) => ({ ...old, now: Date.now() }));
      if (busy) return;
      busy = true;
      try {
        const summary = (await client.analyzer()).data;
        if (typeof summary.link !== "string" || typeof summary.mask !== "object") throw new ApiFailure("INTERNAL_FAULT");
        let parts: Parts | null = null;
        if (summary.reading !== null) {
          if (held !== null && !renewed(held.summary, summary.reading)) parts = held.parts;
          else {
            const [spectrum, waterfall, fm, dab] = await Promise.all([client.analyzerSpectrum(), client.analyzerWaterfall(), client.analyzerFm(), client.analyzerDab()]);
            parts = { spectrum: spectrum.data, waterfall: waterfall.data, fm: fm.data, dab: dab.data };
          }
        }
        // A part without its reading is asked again on the next turn.
        held = parts !== null && summary.reading !== null && Object.values(parts).every((part) => part.reading !== null) ? { summary: summary.reading, parts } : null;
        if (shown) setSeen({ summary, parts, at: Date.now(), now: Date.now(), problem: null });
      } catch (failure) {
        const problem = failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed";
        if (shown) setSeen((old) => ({ ...old, problem }));
      }
      busy = false;
    };
    void ask();
    const timer = setInterval(() => void ask(), LIVE_POLL_MS);
    return () => {
      shown = false;
      clearInterval(timer);
    };
  }, [client]);
  return seen;
}

function writer(own: AnalyzerTexts) {
  return (value: number | string | boolean | null | undefined, unit = "", decimals?: number) => {
    if (value === null || value === undefined || value === "") return MISSING;
    if (typeof value === "boolean") return value ? own.yes : own.no;
    const shown = typeof value === "number" && decimals !== undefined ? value.toFixed(decimals) : String(value);
    return unit === "" ? shown : `${shown} ${unit}`;
  };
}

/** At most `POINTS` values: each one is the strongest of its stretch. */
export function fold(values: number[], points = POINTS): number[] {
  if (values.length <= points) return values;
  return Array.from({ length: points }, (_, index) => {
    const from = Math.floor((index * values.length) / points);
    const to = Math.floor(((index + 1) * values.length) / points);
    let strongest = values[from]!;
    for (let at = from + 1; at < to; at += 1) strongest = Math.max(strongest, values[at]!);
    return strongest;
  });
}

function Line({ values, floor, name, caption }: { values: number[]; floor: number; name: string; caption: string }) {
  const y = (level: number) => ((CEILING - Math.min(CEILING, Math.max(floor, level))) / (CEILING - floor)) * 40;
  const drawn = fold(values);
  const points = drawn.map((level, index) => `${((index / Math.max(1, drawn.length - 1)) * 100).toFixed(2)},${y(level).toFixed(2)}`).join(" ");
  return (
    <figure className="plot">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={name}>
        <title>{name}</title>
        <polyline points={points} />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** The differential symbols of a DAB frame: four tight clouds are a clean signal. */
function Constellation({ i, q, name, caption }: { i: number[]; q: number[]; name: string; caption: string }) {
  const at = (value: number) => Math.min(CONSTELLATION_EDGE, Math.max(-CONSTELLATION_EDGE, value)).toFixed(3);
  return (
    <figure className="plot constellation">
      <svg viewBox={`${-CONSTELLATION_EDGE} ${-CONSTELLATION_EDGE} ${2 * CONSTELLATION_EDGE} ${2 * CONSTELLATION_EDGE}`} role="img" aria-label={name}>
        <title>{name}</title>
        <line x1={-CONSTELLATION_EDGE} y1="0" x2={CONSTELLATION_EDGE} y2="0" />
        <line x1="0" y1={-CONSTELLATION_EDGE} x2="0" y2={CONSTELLATION_EDGE} />
        {i.map((value, index) => <circle key={index} cx={at(value)} cy={at(-q[index]!)} r="0.025" />)}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Origin({ own, simulated }: { own: AnalyzerTexts; simulated: unknown }) {
  if (simulated === false) return <span data-testid="origin"><Mark shape="circle" sign="✓" text={own.received} /></span>;
  if (simulated === true) return <Simulated />;
  return <span data-testid="origin"><Mark shape="triangle" sign="!" tone="attention" text={own.unknownOrigin} /></span>;
}

function MaskVerdict({ own, mask, language }: { own: AnalyzerTexts; mask: AnalyzerMask; language: Language }) {
  const write = writer(own);
  return (
    <Panel name="mask" title={own.maskAlarm} glyph="shield">
      <p data-testid="mask-verdict" data-exceeded={String(mask.exceeded)}>
        {mask.exceeded === true ? <Mark shape="octagon" sign="×" tone="alarm" text={own.maskExceeded} />
          : mask.exceeded === false ? <Mark shape="circle" sign="✓" text={own.maskWithin} />
            : <Mark shape="dashed" sign="?" tone="attention" text={own.maskUndecided} />}
        {mask.measured_at !== null && <> <Origin own={own} simulated={mask.simulated} /></>}
      </p>
      <Facts name="mask-alarm" rows={[
        [own.maskLimits, mask.limits === "critical_area" ? own.criticalArea : own.otherCases],
        [own.margin, write(number(mask.worst_margin_db), "dB")], [own.atOffset, write(number(mask.worst_offset_hz), "Hz")],
        [own.measuredAt, write(mask.measured_at === null ? null : new Date(mask.measured_at).toLocaleString(language))],
      ]} />
    </Panel>
  );
}

function Channel({ own, reading }: { own: AnalyzerTexts; reading: AnalyzerDocument }) {
  const write = writer(own);
  const channel = object(reading.channel);
  const frequency = number(reading.frequency_hz);
  const clipped = number(reading.clipped_fraction);
  return (
    <Panel name="channel" title={own.channel} glyph="modulator">
      <Meters>
        <Meter name={own.power} value={number(channel.power_dbfs)} min={-90} max={0} unit="dBFS" />
        <Meter name={own.peak} value={number(channel.peak_dbfs)} min={-90} max={0} unit="dBFS" />
        <Meter name={own.snr} value={number(channel.snr_estimate_db)} min={0} max={60} unit="dB" />
      </Meters>
      <Facts name="channel" rows={[
        [own.frequency, write(frequency === null ? null : frequency / 1e6, "MHz", 3)],
        [own.power, write(number(channel.power_dbfs), "dBFS", 1)], [own.peak, write(number(channel.peak_dbfs), "dBFS", 1)],
        [own.peakOffset, write(number(channel.peak_offset_hz), "Hz", 0)], [own.bandwidth, write(number(channel.occupied_bandwidth_hz), "Hz", 0)],
        [own.floor, write(number(channel.floor_dbfs_per_bin), "dBFS", 1)],
        [own.snr, write(number(channel.snr_estimate_db), "dB", 1)],
        [own.clipped, write(clipped === null ? null : clipped * 100, "%", 2)],
        [own.overload, write(typeof reading.overload === "boolean" ? reading.overload : null)],
      ]} />
    </Panel>
  );
}

/** What stands out of the floor. An analyzer that gives no list draws nothing; an empty list says there is nothing. */
function Signals({ language, own, signals }: { language: Language; own: AnalyzerTexts; signals: unknown }) {
  const write = writer(own);
  if (!Array.isArray(signals)) return null;
  const rows = signals.map(object);
  // A recording of unknown tuning only gives the distance from its centre.
  const offsets = rows.some((signal) => number(signal.frequency_hz) === null && number(signal.offset_hz) !== null);
  return (
    <section data-testid="analyzer-signals">
      <Panel name="signals" title={own.signals} glyph="chart" badge={<span className="count">{rows.length}</span>}>
      <SignalBars language={language} signals={rows.map((signal) => {
        const frequency = number(signal.frequency_hz);
        return {
          label: frequency === null ? write(number(signal.offset_hz), "Hz", 0) : write(frequency / 1e6, "MHz", 3),
          power: number(signal.power_dbfs),
          detail: `${write(number(signal.power_dbfs), "dBFS", 1)} · ${write(number(signal.snr_estimate_db), "dB", 1)}`,
        };
      })} />
      {rows.length === 0 ? <p className="hint">{own.noSignals}</p> : (
        <div className="scroll">
          <table>
            <thead><tr><th>{offsets ? own.atOffset : own.frequency}</th><th>{own.width}</th><th>{own.level}</th><th>{own.snr}</th><th>{own.band}</th></tr></thead>
            <tbody>
              {rows.map((signal, index) => {
                const frequency = number(signal.frequency_hz);
                const width = number(signal.width_hz);
                const band = word(signal.band);
                const block = word(signal.dab_block);
                const named = band === null ? MISSING : (own as Record<string, string>)[`band_${band}`] ?? band;
                return (
                  <tr key={index}>
                    <td>{frequency === null ? write(number(signal.offset_hz), "Hz", 0) : write(frequency / 1e6, "MHz", 3)}</td>
                    <td>{write(width === null ? null : width / 1000, "kHz", 0)}{signal.partial === true && <span className="hint"> ({own.partial})</span>}</td>
                    <td>{write(number(signal.power_dbfs), "dBFS", 1)}</td>
                    <td>{write(number(signal.snr_estimate_db), "dB", 1)}</td>
                    <td>{block === null ? named : `${named} · ${block}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      </Panel>
    </section>
  );
}

/** The words for why a report has no figures; an unknown reason is written as it came. */
function why(own: AnalyzerTexts, status: string | null): string {
  if (status === null) return MISSING;
  return (own as Record<string, string>)[`status_${status}`] ?? status;
}

function Fm({ own, limits, reading }: { own: AnalyzerTexts; limits: AnalyzerLimitsTexts; reading: AnalyzerDocument }) {
  const write = writer(own);
  const fm = object(reading.fm);
  const status = word(fm.status);
  const composite = numbers(object(fm.mpx_spectrum).deviation_hz);
  const bin = number(object(fm.mpx_spectrum).bin_hz);
  const rds = object(fm.rds);
  const trace = traceOf(fm.mask);
  return (
    <section data-testid="analyzer-fm">
      <Panel name="analyzer-fm" title={own.fm} glyph="modulator">
      {status !== "ok" ? <p data-testid="fm-status">{why(own, status)}</p> : (
        <>
          <Meters>
            <Meter name={own.deviation} value={number(fm.peak_deviation_hz) === null ? null : number(fm.peak_deviation_hz)! / 1000} min={0} max={100} unit="kHz"
              tone={fm.over_deviation === true ? "alarm" : undefined} />
            <Meter name={own.pilotDeviation} value={number(fm.pilot_deviation_hz) === null ? null : number(fm.pilot_deviation_hz)! / 1000} min={0} max={10} unit="kHz" decimals={2} />
          </Meters>
          <Facts name="analyzer-fm" rows={[
            [own.carrierOffset, write(number(fm.carrier_offset_hz), "Hz", 0)], [own.deviation, write(number(fm.peak_deviation_hz), "Hz", 0)],
            [own.overDeviation, write(typeof fm.over_deviation === "boolean" ? fm.over_deviation : null)],
            [own.pilotDeviation, write(number(fm.pilot_deviation_hz), "Hz", 0)], [own.pilotFrequency, write(number(fm.pilot_frequency_hz), "Hz", 1)],
            [own.stereoBand, write(number(fm.stereo_band_rms_hz), "Hz", 0)], [own.rdsBand, write(number(fm.rds_band_rms_hz), "Hz", 0)],
            [own.mpxPower, write(number(fm.mpx_power_dbr), "dBr", 1)],
            [own.fullWindow, write(typeof fm.bs412_window_complete === "boolean" ? fm.bs412_window_complete : null)],
          ]} />
          {trace !== null && (
            <>
              <h3>{limits.fmGraph}</h3>
              <MaskPlot trace={trace} limits={fmLimits(fm.mask, "47 CFR 73.317")} name={limits.fmGraph} measured={limits.measured} />
            </>
          )}
          <h3>{own.composite}</h3>
          {composite.length > 1 && bin !== null
            ? <Line values={composite.map((hz) => (hz > 0 ? 20 * Math.log10(hz / FULL_DEVIATION_HZ) : COMPOSITE_FLOOR))} floor={COMPOSITE_FLOOR} name={own.composite}
                caption={`0…${((bin * (composite.length - 1)) / 1000).toFixed(0)} kHz · ${COMPOSITE_FLOOR}…${CEILING} dB (0 dB = ${FULL_DEVIATION_HZ / 1000} kHz)`} />
            : <p className="hint">{own.composite}: {MISSING}</p>}
          <h3>RDS</h3>
          <Facts name="analyzer-rds" rows={[
            ["PI", write(word(rds.pi))], ["PS", write(word(rds.ps))], [own.radiotext, write(word(rds.radiotext))], ["PTY", write(number(rds.pty))],
            ["TP", write(typeof rds.tp === "boolean" ? rds.tp : null)], ["TA", write(typeof rds.ta === "boolean" ? rds.ta : null)], [own.groups, write(number(rds.groups))],
          ]} />
        </>
      )}
      </Panel>
    </section>
  );
}

function Dab({ own, limits, reading }: { own: AnalyzerTexts; limits: AnalyzerLimitsTexts; reading: AnalyzerDocument }) {
  const write = writer(own);
  const dab = object(reading.dab);
  const status = word(dab.status);
  const sync = object(dab.sync);
  const occupancy = object(dab.occupancy);
  const masks = object(object(dab.mask).masks);
  const multiplex = object(dab.multiplex);
  const ensemble = object(multiplex.ensemble);
  const capacity = object(multiplex.capacity);
  const fic = object(multiplex.fic);
  const services = Array.isArray(multiplex.services) ? multiplex.services.map(object) : [];
  const used = number(capacity.used_cu);
  const carriers = number(occupancy.active_carriers);
  const points = object(dab.constellation);
  const i = numbers(points.i);
  const q = numbers(points.q);
  const impulse = object(dab.impulse_response);
  const echoes = numbers(impulse.level_db);
  const step = number(impulse.step_us);
  const start = number(impulse.first_us);
  const trace = traceOf(dab.mask);
  return (
    <section data-testid="analyzer-dab">
      <Panel name="analyzer-dab" title={own.dab} glyph="multiplex">
      {status !== "ok" ? <p data-testid="dab-status">{why(own, status)}</p> : (
        <>
          <Meters>
            <Meter name={own.mer} value={number(dab.mer_db)} min={0} max={40} unit="dB" />
            <Meter name={own.snr} value={number(dab.snr_db)} min={0} max={60} unit="dB" />
            {used !== null && number(capacity.total_cu) !== null && <Meter name={own.capacity} value={used} min={0} max={number(capacity.total_cu)!} unit="CU" decimals={0} />}
          </Meters>
          <Facts name="analyzer-dab" rows={[
            [own.mer, write(number(dab.mer_db), "dB", 1)], [own.snr, write(number(dab.snr_db), "dB", 1)], [own.frequencyError, write(number(sync.frequency_offset_hz), "Hz", 0)],
            [own.frames, write(number(sync.frames_analysed))], [own.bandwidth, write(number(occupancy.occupied_bandwidth_hz), "Hz", 0)],
            [own.carriers, carriers === null ? MISSING : `${carriers} / ${write(number(occupancy.carriers))}`],
            [own.nullDepth, write(number(occupancy.null_depth_db), "dB", 1)],
          ]} />
          {i.length > 0 && i.length === q.length && (
            <>
              <h3>{own.constellation}</h3>
              <Constellation i={i} q={q} name={own.constellation} caption={`${i.length} ${own.points}`} />
            </>
          )}
          {echoes.length > 1 && step !== null && start !== null && (
            <>
              <h3>{own.impulse}</h3>
              <Line values={echoes} floor={IMPULSE_FLOOR} name={own.impulse}
                caption={`${start.toFixed(0)}…${(start + step * (echoes.length - 1)).toFixed(0)} µs · ${IMPULSE_FLOOR}…${CEILING} dB (0 dB = ${own.strongest})`} />
            </>
          )}
          <Transmitters own={limits} tii={dab.tii} />
          {trace !== null && (
            <>
              <h3>{limits.dabGraph}</h3>
              <MaskPlot trace={trace} limits={dabLimits(dab.mask, { critical_area: own.criticalArea, other_cases: own.otherCases })} name={limits.dabGraph} measured={limits.measured} />
            </>
          )}
          <h3>{own.masks}</h3>
          <div className="scroll">
            <table data-testid="analyzer-masks">
              <thead><tr><th>{own.maskLimits}</th><th>{own.withinMask}</th><th>{own.margin}</th><th>{own.atOffset}</th></tr></thead>
              <tbody>
                {([["critical_area", own.criticalArea], ["other_cases", own.otherCases]] as const).map(([id, name]) => {
                  const mask = object(masks[id]);
                  return (
                    <tr key={id} data-mask={id}>
                      <td>{name}</td>
                      <td>{write(typeof mask.passed === "boolean" ? mask.passed : null)}</td>
                      <td>{write(number(mask.worst_margin_db), "dB")}</td>
                      <td>{write(number(mask.worst_offset_hz), "Hz", 0)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <h3>{own.multiplex}</h3>
          <Facts name="analyzer-multiplex" rows={[
            [own.ensemble, write(word(ensemble.label))], ["EId", write(word(ensemble.eid))], ["ECC", write(word(ensemble.ecc))],
            [own.capacity, used === null ? MISSING : `${used} / ${write(number(capacity.total_cu))} CU`],
            ["FIB", write(number(fic.fibs))], [own.crcErrors, write(number(fic.crc_errors))],
          ]} />
          {services.length > 0 && (
            <div className="scroll">
              <table data-testid="analyzer-services">
                <thead><tr><th>SId</th><th>{own.name}</th><th>{own.codec}</th></tr></thead>
                <tbody>
                  {services.map((service, index) => (
                    <tr key={index}><td>{write(word(service.sid))}</td><td>{write(word(service.label))}</td><td>{write(word(service.codec))}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      </Panel>
    </section>
  );
}

export function Analyzer({ language, text, client, me = null }: { language: Language; text: Texts; client: Client; me?: Identity | null }) {
  const own = ANALYZER_TEXT[language];
  const limits = ANALYZER_LIMITS_TEXT[language];
  const write = writer(own);
  const extra = EXTRA_TEXT[language];
  const [chosen, setTab] = useState<"measure" | "campaigns" | "history">("measure");
  const has = useProfile();
  // The history is that of the FM figures.
  const tab = chosen === "history" && !has("fm") ? "measure" : chosen;
  const tabs = [["measure", extra.tabMeasure], ["campaigns", extra.tabCampaigns], ["history", extra.tabHistory]] as const;
  const orders = may(me, "configure") || may(me, "administer") || me?.role === "service";
  const { summary, parts, at, now, problem } = useAnalyzer(client);
  const late = summary !== null && (problem !== null || now - at > STATE_STALE_MS);
  const reading = summary?.reading ?? null;
  const old = late || reading?.stale === true;
  const age = number(reading?.age_s);
  return (
    <section className="analyzer" data-testid="analyzer">
      <h1>{text.analyzer}</h1>
      <Intro language={language}>{own.intro}</Intro>
      <div className="tabs" role="group" aria-label={extra.tabs}>
        {tabs.filter(([id]) => id !== "history" || has("fm")).map(([id, words]) => (
          <button key={id} type="button" data-action={`analyzer-tab-${id}`} aria-pressed={tab === id} onClick={() => setTab(id)}>{words}</button>
        ))}
      </div>
      {tab === "campaigns" && <AnalyzerCampaigns language={language} text={text} client={client} allowed={orders} />}
      {tab === "history" && <AnalyzerHistory language={language} text={text} client={client} allowed={orders} />}
      <div hidden={tab !== "measure"}>
      {has("fm") && <AnalyzerCompare language={language} client={client} fm={parts === null ? null : object(parts.fm.reading).fm} />}
      {problem !== null && <p role="alert" className="problem">{own[problem]}</p>}
      {late && <p role="alert" className="problem">{text.notFresh}</p>}
      {summary === null && problem === null && <p>{own.loading}</p>}
      {summary !== null && (
        <>
          <p data-testid="analyzer-link" data-link={summary.link}>
            {own.link}: <Mark shape={summary.link === "ok" && !late ? "circle" : "dashed"} sign={summary.link === "ok" && !late ? "✓" : "…"}
              tone={summary.link === "ok" || summary.link === "off" ? "plain" : "attention"} text={(own as Record<string, string>)[`link_${summary.link}`] ?? summary.link} />
          </p>
          {summary.enabled && has("dab") && <MaskVerdict own={own} mask={summary.mask} language={language} />}
          {summary.enabled && (
            <AnalyzerLimits own={limits} client={client} options={object(summary.reading).options}
              allowed={may(me, "configure") || may(me, "administer") || me?.role === "service"} />
          )}
        </>
      )}
      {reading !== null && (
        <div data-testid="analyzer-reading" data-old={old}>
          <Panel name="receiver" title={own.receiver} glyph="reception">
          <p className="row">
            <Origin own={own} simulated={reading.simulated} />
            {old && <Mark shape="dashed" sign="…" tone="attention" text={own.old} />}
          </p>
          <Facts name="receiver" rows={[
            [own.state, (own as Record<string, string>)[`state_${String(reading.state)}`] ?? write(word(reading.state))],
            [own.age, write(age, "s", 0)],
          ]} />
          </Panel>
          {word(reading.error) !== null && <p role="alert" className="problem">{word(reading.error)}</p>}
          {typeof reading.tuning === "object" && reading.tuning !== null && (
            <AnalyzerTuner language={language} client={client} tuning={object(reading.tuning)} allowed={may(me, "configure") || may(me, "administer") || me?.role === "service"} />
          )}
          {parts !== null && <LiveSpectrum language={language} spectrum={object(parts.spectrum.reading)} waterfall={object(parts.waterfall.reading)} />}
          <Channel own={own} reading={reading} />
          <SessionTrend language={language} sequence={old ? null : reading.sequence} power={number(object(reading.channel).power_dbfs)} snr={number(object(reading.channel).snr_estimate_db)} />
          <Signals language={language} own={own} signals={reading.signals} />
          {parts !== null && (
            <>
              {has("fm") && <Fm own={own} limits={limits} reading={object(parts.fm.reading)} />}
              {has("dab") && <Dab own={own} limits={limits} reading={object(parts.dab.reading)} />}
            </>
          )}
        </div>
      )}
      </div>
    </section>
  );
}
