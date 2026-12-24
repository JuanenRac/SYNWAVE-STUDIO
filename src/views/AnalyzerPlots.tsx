// =============================================================================
// SYNWAVE - src/views/AnalyzerPlots.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The spectrum of a DAB or FM measurement drawn against the limits of its mask,
// and the transmitters identified in a single frequency network. Levels are
// relative and uncalibrated; a limit is told from the curve by its dashes, not
// by colour alone.
import type { AnalyzerLimitsTexts } from "../analyzerLimitsText";
import type { AnalyzerDocument } from "../api/types";

const WIDTH = 640;
const HEIGHT = 300;
const LEFT = 46;
const RIGHT = 8;
const TOP = 8;
const BOTTOM = 34;

export interface Limit {
  name: string;
  /** Each side of the centre apart, as (offset in Hz, level in dB) rising: the mask says nothing between them. */
  sides: [number, number][][];
}

const object = (value: unknown): AnalyzerDocument => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as AnalyzerDocument) : {});
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const pairs = (value: unknown): [number, number][] =>
  Array.isArray(value) ? value.filter((item): item is [number, number] => Array.isArray(item) && finite(item[0]) && finite(item[1])) : [];

/** The measured curve of a report; null when it carries none. */
export function traceOf(mask: unknown): { offsets: number[]; levels: number[] } | null {
  const trace = object(object(mask).trace);
  const offsets = trace.offset_hz;
  const levels = trace.level_db;
  if (!Array.isArray(offsets) || !Array.isArray(levels) || offsets.length !== levels.length || offsets.length < 2) return null;
  return offsets.every(finite) && levels.every(finite) ? { offsets: offsets as number[], levels: levels as number[] } : null;
}

const bothSides = (side: [number, number][]) => [side.map(([f, level]) => [-f, level] as [number, number]).reverse(), side];

/** The two DAB masks: break points of one side, drawn on both. */
export function dabLimits(mask: unknown, names: Record<string, string>): Limit[] {
  return Object.entries(object(object(mask).limits)).map(([id, value]) => {
    const side = pairs(value);
    const last = side.at(-1);
    const out = last === undefined ? side : [...side, [4_000_000, last[1]] as [number, number]];
    return { name: names[id] ?? id, sides: bothSides(out) };
  });
}

/** The FM mask: a level for each zone [from, to, limit] away from the carrier, on both sides. */
export function fmLimits(mask: unknown, name: string): Limit[] {
  const zones = object(mask).limits;
  if (!Array.isArray(zones)) return [];
  const side: [number, number][] = [];
  for (const zone of zones) {
    if (!Array.isArray(zone) || !finite(zone[0]) || !finite(zone[2])) continue;
    side.push([zone[0], zone[2]], [finite(zone[1]) ? zone[1] : 4_000_000, zone[2]]);
  }
  return side.length === 0 ? [] : [{ name, sides: bothSides(side) }];
}

export function MaskPlot({ trace, limits, name, measured }: { trace: { offsets: number[]; levels: number[] }; limits: Limit[]; name: string; measured: string }) {
  const reach = Math.max(1, ...trace.offsets.map(Math.abs)) * 1.02;
  const floor = Math.max(-140, Math.floor(Math.min(-60, ...trace.levels, ...limits.flatMap((limit) => limit.sides.flat().filter(([f]) => Math.abs(f) <= reach).map(([, l]) => l))) / 20) * 20);
  const top = Math.ceil(Math.max(0, ...trace.levels) / 10) * 10;
  const x = (hz: number) => LEFT + ((hz + reach) / (2 * reach)) * (WIDTH - LEFT - RIGHT);
  const y = (db: number) => TOP + ((top - Math.min(top, Math.max(floor, db))) / (top - floor)) * (HEIGHT - TOP - BOTTOM);
  const line = (points: [number, number][]) => points.map(([f, l]) => `${x(f).toFixed(1)},${y(l).toFixed(1)}`).join(" ");
  const curve = line(trace.offsets.map((f, index) => [f, trace.levels[index]!]));
  const step = reach > 1_200_000 ? 500_000 : reach > 500_000 ? 250_000 : 100_000;
  const across = Array.from({ length: 2 * Math.floor(reach / step) + 1 }, (_, index) => (index - Math.floor(reach / step)) * step);
  const down = Array.from({ length: Math.floor((top - floor) / 20) + 1 }, (_, index) => floor + index * 20);
  return (
    <figure className="maskplot">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={name}>
        <title>{name}</title>
        <defs>
          <clipPath id="maskplot-area"><rect x={LEFT} y={TOP} width={WIDTH - LEFT - RIGHT} height={HEIGHT - TOP - BOTTOM} /></clipPath>
        </defs>
        {down.map((db) => (
          <g key={db} className="grid">
            <line x1={LEFT} y1={y(db)} x2={WIDTH - RIGHT} y2={y(db)} />
            <text x={LEFT - 6} y={y(db) + 4} textAnchor="end">{db}</text>
          </g>
        ))}
        {across.map((hz) => (
          <g key={hz} className="grid">
            <line x1={x(hz)} y1={TOP} x2={x(hz)} y2={HEIGHT - BOTTOM} />
            <text x={x(hz)} y={HEIGHT - BOTTOM + 14} textAnchor="middle">{hz / 1000}</text>
          </g>
        ))}
        <text x={WIDTH - RIGHT} y={HEIGHT - 4} textAnchor="end" className="unit">kHz · dB</text>
        <g clipPath="url(#maskplot-area)">
          <polygon className="area" points={`${x(trace.offsets[0]!).toFixed(1)},${y(floor)} ${curve} ${x(trace.offsets.at(-1)!).toFixed(1)},${y(floor)}`} />
          <polyline className="trace" points={curve} />
          {limits.map((limit, index) => limit.sides.map((side, which) => <polyline key={`${limit.name}${which}`} className={`limit limit-${index}`} points={line(side)} />))}
        </g>
      </svg>
      <figcaption>
        <span className="key trace">{measured}</span>
        {limits.map((limit, index) => <span key={limit.name} className={`key limit limit-${index}`}>{limit.name}</span>)}
      </figcaption>
    </figure>
  );
}

/** Who is heard in the null symbol. null: the block was too short to say. */
export function Transmitters({ own, tii }: { own: AnalyzerLimitsTexts; tii: unknown }) {
  if (tii === null || tii === undefined) return null;
  const list = object(tii).transmitters;
  const rows = Array.isArray(list) ? list.map(object) : null;
  const write = (value: unknown, unit = "") => (finite(value) ? `${value}${unit}` : "—");
  return (
    <section data-testid="analyzer-tii">
      <h3>{own.tii}</h3>
      {rows === null ? <p className="hint">{own.tiiUnknown}</p> : rows.length === 0 ? <p className="hint">{own.tiiNone}</p> : (
        <div className="scroll">
          <table>
            <thead><tr><th>{own.mainId}</th><th>{own.subId}</th><th>{own.relativeLevel}</th><th>{own.delay}</th></tr></thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td>{write(row.main_id)}</td><td>{write(row.sub_id)}</td><td>{write(row.level_db, " dB")}</td><td>{write(row.delay_us, " µs")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
