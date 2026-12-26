// =============================================================================
// SYNWAVE - src/views/LevelsConsole.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The on-air levels on the dashboard: one level meter for each source of the
// level stream of the server, and the deviation and power of each multiplex.
// It can be hidden. A server without the stream shows nothing here.
import { useEffect, useState } from "react";
import type { Client } from "../api/client";
import { connectLevels, type LevelFrame, type Meter } from "../api/levels";
import { Gauge, type GaugeScale } from "../instruments/Gauge";
import { LevelMeter } from "../instruments/LevelMeter";
import { LEVELS_TEXT } from "../levelsText";
import type { Language } from "../i18n";
import { useProfile } from "../profile";
import "../meters.css";

export const CONSOLE_KEY = "synwave.studio.levels";

/** Peak deviation in kHz: 75 is the limit of the broadcast. */
export const DEVIATION_SCALE: GaugeScale = { min: 0, max: 100, zones: [[0, "ok"], [70, "warn"], [75, "over"]], ticks: [0, 25, 50, 75, 100] };
/** Multiplex power in dBr: 0 is the most that is allowed (ITU-R BS.412). */
export const POWER_SCALE: GaugeScale = { min: -12, max: 6, zones: [[-12, "ok"], [-1, "warn"], [0, "over"]], ticks: [-12, -9, -6, -3, 0, 3, 6] };

const shown = (): boolean => {
  try {
    return globalThis.localStorage?.getItem(CONSOLE_KEY) !== "off";
  } catch {
    return true;
  }
};

function Card({ meter, mpx, language, seq }: { meter: Meter | null; mpx: Meter | null; language: Language; seq: number }) {
  const own = LEVELS_TEXT[language];
  const source = meter ?? mpx!;
  const name = source.label ?? source.id;
  return (
    <article className="levels-card" data-source={source.kind} data-meter={source.id}>
      <h3><span>{name}</span><small>{own[`kind_${source.kind}`]}</small></h3>
      {meter && (
        <LevelMeter stamp={seq} simulated={meter.simulated} silent={meter.silent} intervalMs={Math.max(40, meter.source_interval_ms)}
          channels={[0, 1].map((side) => ({ name: `${name} ${side === 0 ? own.left : own.right}`, short: side === 0 ? "L" : "R", peak: meter.peak_dbfs[side] ?? null, rms: meter.rms_dbfs[side] ?? null, clip: meter.clip[side] === true }))} />
      )}
      {mpx && (
        <div className="levels-mpx">
          <Gauge label={own.deviation} unit="kHz" stamp={seq} simulated={mpx.simulated} scale={{ ...DEVIATION_SCALE, zones: [[0, "ok"], [mpx.deviation_limit_hz / 1000 - 5, "warn"], [mpx.deviation_limit_hz / 1000, "over"]] }}
            value={mpx.deviation_peak_hz === null ? null : mpx.deviation_peak_hz / 1000} />
          <Gauge label={own.power} unit="dBr" stamp={seq} simulated={mpx.simulated} scale={POWER_SCALE} value={mpx.power_dbr} />
        </div>
      )}
    </article>
  );
}

export function LevelsConsole({ language, client }: { language: Language; client: Client }) {
  const own = LEVELS_TEXT[language];
  const has = useProfile();
  const [open, setOpen] = useState(shown);
  const [frame, setFrame] = useState<LevelFrame | null>(null);
  // Once a frame has come the console stays, also while the link is down.
  const [seen, setSeen] = useState<Meter[]>([]);

  useEffect(() => {
    if (!open) return;
    return connectLevels(client, (next) => {
      setFrame(next);
      if (next && next.meters.length > 0) setSeen(next.meters);
    });
  }, [client, open]);

  const toggle = () => {
    try {
      globalThis.localStorage?.setItem(CONSOLE_KEY, open ? "off" : "on");
    } catch {
      // The choice then lasts for this page only.
    }
    setOpen(!open);
    setFrame(null);
  };

  if (seen.length === 0 && open) return null;
  const all = frame?.meters ?? seen.map((meter) => ({ ...meter, peak_dbfs: [null, null], rms_dbfs: [null, null], clip: [false, false], silent: false, deviation_peak_hz: null, power_dbr: null }));
  // Only the meters of a band the equipment profile gives.
  const meters = all.filter((meter) => has(meter.kind === "fm_audio" || meter.kind === "mpx" ? "fm" : "dab"));
  if (open && meters.length === 0) return null;
  const multiplex = (meter: Meter) => meters.find((other) => other.kind === "mpx" && meter.kind === "fm_audio" && other.id === meter.id.replace(/:audio$/, ":mpx")) ?? null;
  const paired = new Set(meters.map((meter) => multiplex(meter)?.id).filter(Boolean));
  return (
    <section className="levels-console" data-testid="levels-console">
      <header>
        <h2>{own.title}</h2>
        <button type="button" aria-pressed={open} onClick={toggle}>{open ? own.hide : own.show}</button>
      </header>
      {open && (
        <div className="levels-grid">
          {meters.filter((meter) => !paired.has(meter.id)).map((meter) => (
            <Card key={meter.id} language={language} seq={frame?.seq ?? 0} meter={meter.kind === "mpx" ? null : meter} mpx={meter.kind === "mpx" ? meter : multiplex(meter)} />
          ))}
        </div>
      )}
    </section>
  );
}
