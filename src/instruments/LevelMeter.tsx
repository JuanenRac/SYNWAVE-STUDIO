// =============================================================================
// Broadcast instruments - src/instruments/LevelMeter.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A stereo level meter: two VU needles (0 VU = -18 dBFS) over two peak
// programme bars on a dBFS scale with the RMS inside, the held peak and a clip
// lamp. It draws only what was measured: with no readings, or with readings that
// stopped coming, it is dark and says so, and computed readings are marked.
import { useEffect, useRef, useState } from "react";
import { approach, DB_MARKS, DB_ZONES, dbPosition, FLOOR_DB, glideAt, glideRest, glideTo, hold, ppm, RMS_TAU_MS, swing, VU_REFERENCE_DBFS, VU_REFERENCES, vuPosition, type Glide, type Held, type Needle } from "./ballistics";
import { still, token, useCanvas, type Surface } from "./canvas";
import { dial, segments } from "./paint";
import { chooseVuReference, showNeedles, useNeedles, useVuReference } from "./preferences";
import { meterWords, type MeterWords } from "./words";

/** Readings that are not renewed for this long are not shown as current. */
export const STALE_AFTER_MS = 5000;

export interface Channel {
  /** The whole name, for a reader of the screen. */
  name: string;
  /** What is printed beside the bar; the first letter of the name without it. */
  short?: string;
  peak: number | null;
  rms: number | null;
  clip?: boolean;
}

export interface LevelMeterProps {
  channels: readonly Channel[];
  /** Words that differ from the usual ones. */
  words?: Partial<MeterWords>;
  /** Changes with every new reading, also when the figures repeat. */
  stamp: unknown;
  /** The time between two readings of the source, when it says it. */
  intervalMs?: number;
  staleAfterMs?: number;
  silent?: boolean;
  simulated?: boolean;
  /** Only the bars, for a row of a table. */
  compact?: boolean;
  /** Decimals of the written peak. */
  decimals?: number;
}

interface Moving {
  peak: Glide;
  rms: Glide;
  bar: number;
  core: number;
  held: Held;
  needle: Needle;
  lampUntil: number;
}

const rest = (): Moving => ({ peak: glideRest(FLOOR_DB), rms: glideRest(FLOOR_DB), bar: FLOOR_DB, core: FLOOR_DB, held: { value: FLOOR_DB, at: 0 }, needle: { position: 0, speed: 0 }, lampUntil: 0 });

/** False once no new reading came for too long. */
function useFresh(stamp: unknown, after: number): boolean {
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    setFresh(true);
    const timer = setTimeout(() => setFresh(false), after);
    return () => clearTimeout(timer);
  }, [stamp, after]);
  return fresh;
}

const VU_MARKS: readonly (readonly [number, string])[] = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3].map(
  (vu) => [vuPosition(vu + VU_REFERENCE_DBFS), [-20, -10, -5, -3, 0, 3].includes(vu) ? String(Math.abs(vu)) : ""] as const,
);
const RED_FROM = vuPosition(VU_REFERENCE_DBFS);

const BAR = 13;
const BETWEEN = 7;

export function LevelMeter({ channels, words: own, stamp, intervalMs, staleAfterMs = STALE_AFTER_MS, silent = false, simulated = false, compact = false, decimals = 0 }: LevelMeterProps) {
  const words = { ...meterWords(), ...own };
  const needles = useNeedles();
  const reference = useVuReference();
  const zero = useRef(reference);
  zero.current = reference;
  const fresh = useFresh(stamp, staleAfterMs);
  const shown = channels.map((channel) => (fresh ? channel : { ...channel, peak: null, rms: null, clip: false }));
  const measured = shown.some((channel) => channel.peak !== null || channel.rms !== null);
  const state = !measured ? "none" : silent ? "silent" : "audio";

  const moving = useRef<Moving[]>([]);
  const taken = useRef<unknown>(Symbol("none"));
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(shown);
  latest.current = shown;

  useEffect(() => {
    const now = performance.now();
    while (moving.current.length < latest.current.length) moving.current.push(rest());
    const first = taken.current !== stamp;
    taken.current = stamp;
    latest.current.forEach((channel, index) => {
      const own = moving.current[index]!;
      const interval = first ? intervalMs : 100;
      own.peak = glideTo(own.peak, channel.peak ?? FLOOR_DB, now, interval);
      own.rms = glideTo(own.rms, channel.rms ?? FLOOR_DB, now, interval);
      if (channel.clip) own.lampUntil = now + 2000;
    });
  }, [stamp, fresh, intervalMs]);

  /** Moves every channel on to this frame; the bars and the needles draw the same state. */
  const advance = (now: number, elapsed: number) => {
    const snap = still();
    for (const own of moving.current) {
      const peak = snap ? own.peak.to : glideAt(own.peak, now);
      const rms = snap ? own.rms.to : glideAt(own.rms, now);
      own.bar = snap ? peak : ppm(own.bar, Math.max(FLOOR_DB, peak), elapsed);
      own.core = snap ? rms : approach(own.core, Math.max(FLOOR_DB, rms), elapsed, RMS_TAU_MS);
      own.held = hold(own.held, own.bar, now, elapsed);
      own.needle = snap ? { position: vuPosition(rms, zero.current), speed: 0 } : swing(own.needle, rms <= FLOOR_DB ? 0 : vuPosition(rms, zero.current), elapsed);
    }
  };

  const bars = useCanvas(({ context, width, height, changed }: Surface, now, elapsed) => {
    const node = root.current;
    if (!node) return;
    advance(now, elapsed);
    const colours = {
      ok: token(node, "--ins-ok", "#27c46b"), warn: token(node, "--ins-warn", "#ffb000"), over: token(node, "--ins-over", "#ff2a3c"),
      off: token(node, "--ins-off", "#1a1d23"), ink: token(node, "--ins-ink", "#9aa3ad"), mark: token(node, "--ins-mark", "#e9edf2"),
    };
    const drawn = moving.current.slice(0, latest.current.length).map((own) => `${own.bar.toFixed(1)} ${own.core.toFixed(1)} ${own.held.value.toFixed(1)}`);
    if (!changed([...drawn, ...Object.values(colours)].join("|"))) return;
    context.clearRect(0, 0, width, height);
    const zones = DB_ZONES.map(([db, zone]) => [dbPosition(db), zone] as const);
    const inner = width - 8;
    latest.current.forEach((_, index) => {
      const own = moving.current[index];
      if (!own) return;
      segments(context, { x: 4, y: index * (BAR + BETWEEN), width: inner, height: BAR, level: dbPosition(own.bar), core: dbPosition(own.core), held: dbPosition(own.held.value), zones }, colours);
    });
    const top = latest.current.length * (BAR + BETWEEN) - BETWEEN;
    context.fillStyle = colours.ink;
    context.font = "10px system-ui, sans-serif";
    context.textBaseline = "top";
    context.textAlign = "center";
    for (const mark of DB_MARKS) {
      if (mark === -50 && width < 340) continue;
      const x = 4 + inner * dbPosition(mark);
      context.fillRect(x - 0.5, top + 2, 1, 3);
      context.textAlign = mark === 0 ? "right" : mark === FLOOR_DB ? "left" : "center";
      context.fillText(String(mark), x, top + 7);
    }
  });

  const dials = useCanvas(({ context, width, height, changed }: Surface) => {
    const node = root.current;
    if (!node) return;
    const colours = {
      face: token(node, "--ins-face", "#f4f5f7"), faceLow: token(node, "--ins-face-low", "#c6ccd4"), ink: token(node, "--ins-face-ink", "#17191d"),
      needle: token(node, "--ins-needle", "#111216"), hot: token(node, "--ins-over", "#d90429"), good: token(node, "--ins-ok", "#1d8f4e"), lamp: token(node, "--ins-over", "#ff2a3c"),
    };
    const count = latest.current.length;
    const gap = 10;
    const wide = Math.min((width - gap * (count - 1)) / count, height * 2.2);
    const left = (width - (wide * count + gap * (count - 1))) / 2;
    const lit = latest.current.map((channel, index) => performance.now() < (moving.current[index]?.lampUntil ?? 0) || (channel.peak ?? FLOOR_DB) >= -3);
    const drawn = latest.current.map((channel, index) => `${moving.current[index]?.needle.position.toFixed(3)} ${lit[index]} ${channel.rms === null}`);
    if (!changed([...drawn, ...Object.values(colours)].join("|"))) return;
    context.clearRect(0, 0, width, height);
    latest.current.forEach((channel, index) => {
      const own = moving.current[index];
      if (!own) return;
      const lamp = lit[index]!;
      dial(context, { x: left + index * (wide + gap), y: 0, width: wide, height, position: own.needle.position, marks: VU_MARKS, redFrom: RED_FROM, title: `VU ${channel.short ?? Array.from(channel.name)[0]}`, lamp, dead: channel.rms === null }, colours);
    });
  });

  const rows = channels.length;
  const clipped = shown.some((channel) => channel.clip);
  return (
    <div className="ins-meter" ref={root} data-testid="vu" data-state={state} data-compact={compact ? "" : undefined}>
      {!compact && (
        <div className="ins-head">
          <span className="ins-state" data-state={state}>{state === "none" ? words.noData : state === "silent" ? words.silence : words.measured}</span>
          {simulated && <span className="ins-badge" data-kind="sim">{words.simulated}</span>}
          {clipped && <span className="ins-badge" data-kind="clip">{words.clip}</span>}
          {needles && (
            <label className="ins-reference">0 VU =
              <select value={reference} onChange={(event) => chooseVuReference(Number(event.target.value))}>
                {VU_REFERENCES.map((value) => <option key={value} value={value}>{value} dBFS</option>)}
              </select>
            </label>
          )}
          <button type="button" className="ins-switch" aria-pressed={needles} onClick={() => showNeedles(!needles)}>{words.needles}</button>
        </div>
      )}
      {!compact && needles && <canvas className="ins-dials" ref={dials} aria-hidden="true" />}
      <div className="ins-bars">
        <div className="ins-sides" aria-hidden="true">
          {shown.map((channel) => <span key={channel.name} title={channel.name}>{channel.short ?? Array.from(channel.name)[0]}</span>)}
        </div>
        <canvas className="ins-strip" ref={bars} style={{ height: rows * (BAR + BETWEEN) - BETWEEN + 20 }} aria-hidden="true" />
        <div className="ins-values">
          {shown.map((channel) => {
            const figure = channel.peak === null ? "—" : channel.peak.toFixed(decimals);
            const written = channel.peak === null ? figure : `${figure} dBFS`;
            return (
              <span key={channel.name} role="meter" aria-label={channel.name} aria-valuemin={FLOOR_DB} aria-valuemax={0}
                aria-valuenow={Math.round(Math.max(FLOOR_DB, channel.peak ?? FLOOR_DB))} aria-valuetext={channel.peak === null ? words.noData : written}>
                <span className="ins-value"><span>{figure}</span>{channel.peak === null ? "" : " dBFS"}</span>
                <span className="ins-lamp" data-on={channel.clip === true} title={words.clip} />
              </span>
            );
          })}
        </div>
      </div>
      {compact && state !== "audio" && <span className="ins-state" data-state={state}>{state === "none" ? words.noData : words.silence}</span>}
      {compact && simulated && <span className="ins-badge" data-kind="sim">{words.simulated}</span>}
    </div>
  );
}
