// =============================================================================
// SYNWAVE - src/views/VuMeter.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A broadcast level meter of two channels on a dBFS scale: the peak bar through
// green, amber and red zones, the RMS inside it, the held peak, a full scale
// lamp and a mark for dead air. It shows what was measured and nothing else:
// without levels it says so.
import type { Levels } from "../api/types";
import type { EditorTexts } from "../multiplexEditorText";
import "../meters.css";

export const FLOOR_DB = -60;
const SCALE = [-60, -40, -30, -20, -12, -6, 0];

/** Where a level stands on the meter, from 0 (the floor or no level) to 100 (full scale). */
export const meterPosition = (level: number | null | undefined): number =>
  level === null || level === undefined ? 0 : ((Math.max(FLOOR_DB, Math.min(0, level)) - FLOOR_DB) / -FLOOR_DB) * 100;

function Channel({ name, peak, rms, hold, clip, clipWord, none }: {
  name: string; peak: number | null; rms: number | null; hold: number | null; clip: boolean; clipWord: string; none: string;
}) {
  const shown = peak === null ? "—" : `${peak.toFixed(0)} dBFS`;
  return (
    <div className="vu-channel">
      <span className="vu-side" title={name}>{Array.from(name)[0]}</span>
      <div className="vu-track" role="meter" aria-label={name} aria-valuemin={FLOOR_DB} aria-valuemax={0}
        aria-valuenow={Math.round(Math.max(FLOOR_DB, peak ?? FLOOR_DB))} aria-valuetext={peak === null ? none : shown}>
        <div className="vu-cover" style={{ width: `${100 - meterPosition(peak)}%` }} />
        {rms !== null && <div className="vu-rms" style={{ width: `${meterPosition(rms)}%` }} />}
        {hold !== null && meterPosition(hold) > 0 && <div className="vu-hold" style={{ left: `${meterPosition(hold)}%` }} />}
      </div>
      <span className="vu-clip" data-on={clip} title={clipWord}>{clip ? clipWord : ""}</span>
      <span className="vu-value">{shown}</span>
    </div>
  );
}

export function VuMeter({ levels, own, left, right }: { levels: Levels | null | undefined; own: EditorTexts; left: string; right: string }) {
  const value = (number: number | null | undefined) => number ?? null;
  const state = !levels ? "none" : levels.silent ? "silent" : "audio";
  return (
    <div className="vu" data-testid="vu" data-state={state}>
      <Channel name={left} peak={value(levels?.peak_l)} rms={value(levels?.rms_l)} hold={value(levels?.hold_l)} clip={levels?.clip_l === true} clipWord={own.clip} none={own.noData} />
      <Channel name={right} peak={value(levels?.peak_r)} rms={value(levels?.rms_r)} hold={value(levels?.hold_r)} clip={levels?.clip_r === true} clipWord={own.clip} none={own.noData} />
      <div className="vu-scale" aria-hidden="true">
        {SCALE.map((mark) => <span key={mark} style={{ left: `${meterPosition(mark)}%` }}>{mark}</span>)}
      </div>
      <span className="vu-state">{state === "none" ? own.noData : state === "silent" ? own.silence : own.measured}</span>
    </div>
  );
}
