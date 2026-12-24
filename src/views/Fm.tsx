// =============================================================================
// SYNWAVE - src/views/Fm.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The FM signal of each channel: audio levels, processing, the spectrum of the
// multiplex, pilot, deviation and the RDS data. It only reads.
import { useCallback } from "react";
import type { Client } from "../api/client";
import type { FmSnapshot } from "../api/types";
import { BROADCAST_TEXT, type BroadcastTexts } from "../broadcastText";
import type { Language, Texts } from "../i18n";
import { Facts, Level, MISSING, Problem, SnapshotHead, writer } from "./snapshotParts";
import { hasFigures, shownQuality, useSnapshots } from "./useSnapshots";

const fill = (template: string, value: string | number) => template.replace("{0}", String(value));
/** The levels drawn, in dB: what is below or above stays at the edge. */
const FLOOR = -80;
const CEILING = 0;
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

function Channel({ own, text, snapshot, old }: { own: BroadcastTexts; text: Texts; snapshot: FmSnapshot; old: boolean }) {
  const quality = shownQuality(snapshot.quality, old);
  const believed = hasFigures(quality);
  const write = writer(own, believed);
  const { input, processing, mpx, rds } = snapshot;
  const mhz = snapshot.frequency_hz === null ? null : (snapshot.frequency_hz / 1e6).toFixed(2);
  return (
    <article className="channel" data-channel={snapshot.channel} data-quality={quality}>
      <SnapshotHead text={text} title={fill(own.channel, snapshot.channel)} quality={quality} origin={snapshot.origin} />
      <Facts name="carrier" rows={[[own.frequency, write(mhz, "MHz")], [own.onAir, write(snapshot.on_air)]]} />
      <h3>{own.audio}</h3>
      <Level name={own.left} value={input.level_left_dbfs} written={write(input.level_left_dbfs, "dBFS")} />
      <Level name={own.right} value={input.level_right_dbfs} written={write(input.level_right_dbfs, "dBFS")} />
      <Facts name="input" rows={[
        [own.peakLeft, write(input.peak_left_dbfs, "dBFS")], [own.peakRight, write(input.peak_right_dbfs, "dBFS")],
        [own.source, write(input.source)], [own.silence, write(input.silence)],
        [own.preemphasis, write(processing.preemphasis_us, "µs")], [own.stereo, write(processing.stereo)], [own.limiter, write(processing.limiter)],
      ]} />
      <h3>{own.mpx}</h3>
      {believed && mpx.spectrum !== null && mpx.spectrum.level_db.length > 1
        ? <Spectrum spectrum={mpx.spectrum} name={own.spectrum} /> : <p className="hint">{own.spectrum}: {MISSING}</p>}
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

export function Fm({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = BROADCAST_TEXT[language];
  const { channels, old, problem } = useSnapshots<FmSnapshot>(useCallback(() => client.fm(), [client]));
  return (
    <section className="broadcast" data-testid="fm">
      <h1>{text.fm}</h1>
      <p className="hint">{own.fmIntro}</p>
      <Problem own={own} problem={problem} old={old} text={text} />
      {channels === null && problem === null && <p>{own.loading}</p>}
      {channels?.length === 0 && <p>{own.none}</p>}
      <div className="channels">{channels?.map((snapshot) => <Channel key={snapshot.channel} own={own} text={text} snapshot={snapshot} old={old} />)}</div>
    </section>
  );
}
