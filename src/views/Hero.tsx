// =============================================================================
// SYNWAVE - src/views/Hero.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The head of the dashboard: what the console is watching and the figures that
// matter as tiles that open their area. It only reads.
import type { Area, Language, Texts } from "../i18n";
import { label } from "../i18n";
import { shownReading, shownValue } from "../model";
import { areaFeature, useProfile } from "../profile";
import { isReal } from "../quantities";
import { SHELL_TEXT } from "../shellText";
import type { StudioState } from "../useStudio";
import { AreaIcon } from "./AreaIcon";
import { glanceFigure } from "./Glance";
import { useTrend } from "../useTrend";
import { readingKey } from "../quantities";
import { VISUAL_TEXT } from "../visualText";
import { Simulated } from "./Simulated";

/** The figures received while the page is open, as a line; fewer than two draw nothing. */
function Spark({ points, label: name }: { points: number[]; label: string }) {
  if (points.length < 2) return null;
  const low = Math.min(...points);
  const span = Math.max(...points) - low || 1;
  return (
    <svg className="spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <title>{name}</title>
      <polyline points={points.map((point, at) => `${((at / (points.length - 1)) * 100).toFixed(1)},${(22 - ((point - low) / span) * 20).toFixed(1)}`).join(" ")} />
    </svg>
  );
}

export function Hero({ language, text, state, fresh, now, onOpen }: {
  language: Language;
  text: Texts;
  state: StudioState;
  fresh: boolean;
  now: number;
  onOpen?: (area: Area) => void;
}) {
  const own = SHELL_TEXT[language];
  const has = useProfile();
  const since = state.readingsAt === null || state.offline ? Number.POSITIVE_INFINITY : now - state.readingsAt;
  const active = state.alarms.filter((alarm) => alarm.active).length;
  const transmitter = fresh ? state.system?.transmitter : undefined;
  const reading = (metric: string) => {
    const found = state.readings.find((item) => item.metric_id === metric);
    const value = found ? shownValue(shownReading(found, since)) : null;
    return value === null || !found
      ? { value: "—", note: "", simulated: false }
      : { value: Object.values(glanceFigure(value, found.unit)).join(" "), note: "", simulated: !isReal(found) };
  };
  const trend = useTrend(state.readings, state.readingsAt);
  const history = (metric: string) => {
    const found = state.readings.find((item) => item.metric_id === metric);
    return found ? (trend.get(readingKey(found)) ?? []).filter((point): point is number => point !== null) : [];
  };
  const all: { area: Area; name: string; value: string; note: string; simulated?: boolean; alarm?: boolean; metric?: string }[] = [
    { area: "alarms", name: text.alarms, value: String(active), note: active === 0 ? own.noAlarms : own.activeNow, alarm: active > 0 },
    { area: "pa", name: own.forward, metric: "pa.forward_power", ...reading("pa.forward_power") },
    { area: "fm", name: own.deviation, metric: "fm.deviation_peak", ...reading("fm.deviation_peak") },
    { area: "dab", name: own.capacity, metric: "dab.capacity_used", ...reading("dab.capacity_used") },
    { area: "pa", name: own.temperature, metric: "pa.module_temperature", ...reading("pa.module_temperature") },
    { area: "power", name: own.consumption, metric: "supply.total_power", ...reading("supply.total_power") },
  ];
  const tiles = all.filter((tile) => has(areaFeature(tile.area)));
  return (
    <>
      <section className="hero">
        <span className="hero-mark"><AreaIcon area="broadcast" /></span>
        <div>
          <p className="hero-title">{own.heroTitle}</p>
          <p className="hero-text">{own.heroText}</p>
        </div>
        <div className="hero-state" data-state={transmitter?.state ?? "UNKNOWN"}>
          <span>{text.transmitterState}</span>
          <strong>{transmitter ? label(text, "tx", transmitter.state) : "—"}</strong>
        </div>
      </section>
      <Simulated when={tiles.some((tile) => tile.simulated)} />
      <div className="metric-strip">
        {tiles.map((tile, index) => (
          <button key={index} type="button" className="metric" data-alarm={tile.alarm || undefined} onClick={() => onOpen?.(tile.area)}>
            <span className="metric-name"><AreaIcon area={tile.area} />{tile.name}</span>
            <strong>{tile.value}</strong>
            <small>{tile.note}</small>
            {tile.metric && <Spark points={history(tile.metric)} label={VISUAL_TEXT[language].trend} />}
          </button>
        ))}
      </div>
    </>
  );
}
