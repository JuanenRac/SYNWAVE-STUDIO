// =============================================================================
// SYNWAVE - src/views/Fm.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The FM signal of each channel: audio levels, processing, the spectrum of the
// multiplex, pilot, deviation and the RDS data. It only reads.
import { useCallback } from "react";
import type { Client } from "../api/client";
import type { FmSnapshot, Transmitter } from "../api/types";
import { BROADCAST_TEXT, type BroadcastTexts } from "../broadcastText";
import type { Language, Texts } from "../i18n";
import { Gauge, type GaugeScale } from "../instruments/Gauge";
import { LevelMeter } from "../instruments/LevelMeter";
import { DEVIATION_SCALE, POWER_SCALE } from "./LevelsConsole";
import { Facts, MISSING, Problem, SnapshotHead, writer } from "./snapshotParts";
import { Supervision } from "./Supervision";
import { hasFigures, shownQuality, useSnapshots } from "./useSnapshots";
import { Intro } from "./visual/Intro";
import { FmChainDiagram } from "./visual/SignalChains";

const fill = (template: string, value: string | number) => template.replace("{0}", String(value));
/** The levels drawn, in dB: what is below or above stays at the edge. */
const FLOOR = -80;
const CEILING = 0;
/** The pilot is 8 to 10 % of 75 kHz. */
const PILOT_SCALE: GaugeScale = { min: 0, max: 10, zones: [[0, "warn"], [6, "ok"], [7.5, "over"]], ticks: [0, 2, 4, 6, 8, 10], target: true };
/** Pilot, stereo subcarrier and RDS, in kHz. */
const MARKS = [19, 38, 57];

function Spectrum({ spectrum, name }: { spectrum: NonNullable<FmSnapshot["mpx"]["spectrum"]>; name: string }) {
  const { start_hz: start, step_hz: step, level_db: levels } = spectrum;
  const end = start + step * Math.max(1, levels.length - 1);
  const x = (hz: number) => ((hz - start) / (end - start)) * 100;
  const y = (level: number) => ((CEILING - Math.min(CEILING, Math.max(FLOOR, level))) / (CEILING - FLOOR)) * 40;
  return (
    <figure className="spectrum">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={name}>
        <title>{name}</title>
        {MARKS.filter((khz) => khz * 1000 > start && khz * 1000 < end).map((khz) => (
          <line key={khz} x1={x(khz * 1000)} x2={x(khz * 1000)} y1="0" y2="40" />
        ))}
        <polyline points={levels.map((level, index) => `${x(start + index * step).toFixed(2)},${y(level).toFixed(2)}`).join(" ")} />
      </svg>
      <figcaption>{`${start / 1000}–${end / 1000} kHz · ${FLOOR}…${CEILING} dB · ${MARKS.join(" / ")} kHz`}</figcaption>
    </figure>
  );
}

function Channel({ language, own, text, snapshot, old, transmitter }: { language: Language; own: BroadcastTexts; text: Texts; snapshot: FmSnapshot; old: boolean; transmitter: Transmitter | undefined }) {
  const quality = shownQuality(snapshot.quality, old);
  const believed = hasFigures(quality);
  const write = writer(own, believed);
  const { input, processing, mpx, rds } = snapshot;
  const simulated = snapshot.origin !== "HARDWARE";
  // Without figures to believe the instruments stay dark, the same as the written values.
  const figure = (value: number | null, per: number) => (believed && value !== null ? value / per : null);
  const channel = (name: string, level: number | null, peak: number | null) => ({ name, rms: figure(level, 1), peak: figure(peak, 1) ?? figure(level, 1) });
  const mhz = snapshot.frequency_hz === null ? null : (snapshot.frequency_hz / 1e6).toFixed(2);
  return (
    <article className="channel" data-channel={snapshot.channel} data-quality={quality}>
      <SnapshotHead text={text} title={fill(own.channel, snapshot.channel)} quality={quality} origin={snapshot.origin} />
      <FmChainDiagram language={language} text={text} snapshot={snapshot} old={old} transmitter={transmitter} />
      <Facts name="carrier" rows={[[own.frequency, write(mhz, "MHz")], [own.onAir, write(snapshot.on_air)]]} />
      <h3>{own.audio}</h3>
      <LevelMeter stamp={snapshot} simulated={simulated} silent={believed && input.silence === true} channels={[
        channel(own.left, input.level_left_dbfs, input.peak_left_dbfs),
        channel(own.right, input.level_right_dbfs, input.peak_right_dbfs),
      ]} />
      <p className="row level-figures">
        {own.left}: <span data-testid="level-value">{write(input.level_left_dbfs, "dBFS")}</span>
        {own.right}: <span data-testid="level-value">{write(input.level_right_dbfs, "dBFS")}</span>
      </p>
      <Facts name="input" rows={[
        [own.peakLeft, write(input.peak_left_dbfs, "dBFS")], [own.peakRight, write(input.peak_right_dbfs, "dBFS")],
        [own.source, write(input.source)], [own.silence, write(input.silence)],
        [own.preemphasis, write(processing.preemphasis_us, "µs")], [own.stereo, write(processing.stereo)], [own.limiter, write(processing.limiter)],
      ]} />
      <h3>{own.mpx}</h3>
      {believed && mpx.spectrum !== null && mpx.spectrum.level_db.length > 1
        ? <Spectrum spectrum={mpx.spectrum} name={own.spectrum} /> : <p className="hint">{own.spectrum}: {MISSING}</p>}
      <div className="fm-gauges">
        <Gauge label={own.deviation} unit="kHz" stamp={snapshot} simulated={simulated} scale={DEVIATION_SCALE} value={figure(mpx.deviation_peak_hz, 1000)} />
        <Gauge label={own.pilotDeviation} unit="kHz" decimals={2} stamp={snapshot} simulated={simulated} scale={PILOT_SCALE} value={figure(mpx.pilot_deviation_hz, 1000)} />
        <Gauge label={own.mpxPower} unit="dBr" stamp={snapshot} simulated={simulated} scale={POWER_SCALE} value={figure(mpx.power_dbr, 1)} />
      </div>
      <Facts name="mpx" rows={[
        [own.deviation, write(mpx.deviation_peak_hz, "Hz")], [own.mpxPower, write(mpx.power_dbr, "dBr")],
        [own.pilotDeviation, write(mpx.pilot_deviation_hz, "Hz")], [own.pilotFrequency, write(mpx.pilot_frequency_hz, "Hz")],
        [own.rdsDeviation, write(mpx.rds_deviation_hz, "Hz")],
      ]} />
      <h3>RDS</h3>
      <Facts name="rds" rows={[
        [own.enabled, write(rds.enabled)], ["PI", write(rds.pi)], ["PS", write(rds.ps)], [own.radiotext, write(rds.rt)], ["PTY", write(rds.pty)],
        ["TP", write(rds.tp)], ["TA", write(rds.ta)], [own.music, write(rds.ms)], [own.clockTime, write(rds.ct)],
        [own.alternatives, write(rds.af_hz.map((hz) => (hz / 1e6).toFixed(1)).join(", "), "MHz")],
        [own.groups, write(rds.groups_per_second)], [own.blockErrors, write(rds.block_error_rate)],
      ]} />
    </article>
  );
}

export function Fm({ language, text, client, transmitter }: { language: Language; text: Texts; client: Client; transmitter?: Transmitter }) {
  const own = BROADCAST_TEXT[language];
  const { channels, old, problem } = useSnapshots<FmSnapshot>(useCallback(() => client.fm(), [client]));
  return (
    <section className="broadcast" data-testid="fm">
      <h1>{text.fm}</h1>
      <Intro language={language}>{own.fmIntro}</Intro>
      <Problem own={own} problem={problem} old={old} text={text} />
      {channels === null && problem === null && <p>{own.loading}</p>}
      {channels?.length === 0 && <p>{own.none}</p>}
      <div className="channels">{channels?.map((snapshot) => <Channel key={snapshot.channel} language={language} transmitter={transmitter} own={own} text={text} snapshot={snapshot} old={old} />)}</div>
      <Supervision language={language} client={client} />
    </section>
  );
}
