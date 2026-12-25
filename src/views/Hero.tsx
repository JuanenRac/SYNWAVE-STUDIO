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
import { isReal } from "../quantities";
import { SHELL_TEXT } from "../shellText";
import type { StudioState } from "../useStudio";
import { AreaIcon } from "./AreaIcon";
import { glanceFigure } from "./Glance";

export function Hero({ language, text, state, fresh, now, onOpen }: {
  language: Language;
  text: Texts;
  state: StudioState;
  fresh: boolean;
  now: number;
  onOpen?: (area: Area) => void;
}) {
  const own = SHELL_TEXT[language];
  const since = state.readingsAt === null || state.offline ? Number.POSITIVE_INFINITY : now - state.readingsAt;
  const active = state.alarms.filter((alarm) => alarm.active).length;
  const transmitter = fresh ? state.system?.transmitter : undefined;
  const reading = (metric: string) => {
    const found = state.readings.find((item) => item.metric_id === metric);
    const value = found ? shownValue(shownReading(found, since)) : null;
    return value === null || !found
      ? { value: "—", note: "" }
      : { value: Object.values(glanceFigure(value, found.unit)).join(" "), note: isReal(found) ? "" : own.simulated };
  };
  const tiles: { area: Area; name: string; value: string; note: string; alarm?: boolean }[] = [
    { area: "alarms", name: text.alarms, value: String(active), note: active === 0 ? own.noAlarms : own.activeNow, alarm: active > 0 },
    { area: "pa", name: own.forward, ...reading("pa.forward_power") },
    { area: "fm", name: own.deviation, ...reading("fm.deviation_peak") },
    { area: "dab", name: own.capacity, ...reading("dab.capacity_used") },
    { area: "pa", name: own.temperature, ...reading("pa.module_temperature") },
    { area: "power", name: own.consumption, ...reading("supply.total_power") },
  ];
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
      <div className="metric-strip">
        {tiles.map((tile, index) => (
          <button key={index} type="button" className="metric" data-alarm={tile.alarm || undefined} onClick={() => onOpen?.(tile.area)}>
            <span className="metric-name"><AreaIcon area={tile.area} />{tile.name}</span>
            <strong>{tile.value}</strong>
            <small>{tile.note}</small>
          </button>
        ))}
      </div>
    </>
  );
}
