// =============================================================================
// Broadcast instruments - src/instruments/Gauge.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One measured figure on a scale (deviation, pilot, RDS, power, a temperature):
// a needle dial or a bar of light segments, with its zones and the held highest
// point. Without a reading it is dark; a computed reading is marked.
import { useEffect, useRef, useState } from "react";
import { glideAt, glideRest, glideTo, hold, swing, zoneOf, approach, type Glide, type Held, type Needle, type Zone } from "./ballistics";
import { still, token, useCanvas, type Surface } from "./canvas";
import { dial, segments } from "./paint";
import { STALE_AFTER_MS } from "./LevelMeter";
import { meterWords } from "./words";

export interface GaugeScale {
  min: number;
  max: number;
  /** Zones from the bottom up; each one ends where the next begins. */
  zones: readonly (readonly [from: number, zone: Zone])[];
  ticks: readonly number[];
  /** A value with a right range and not a level: the whole bar takes the colour of its zone. */
  target?: boolean;
}

export interface GaugeProps {
  label: string;
  unit: string;
  value: number | null;
  scale: GaugeScale;
  /** Changes with every new reading, also when the figure repeats. */
  stamp: unknown;
  intervalMs?: number;
  staleAfterMs?: number;
  decimals?: number;
  variant?: "bar" | "dial";
  /** A computed reading, not a measured one. */
  simulated?: boolean;
}

const place = (scale: GaugeScale, value: number): number => Math.min(1, Math.max(0, (value - scale.min) / (scale.max - scale.min)));

export function Gauge({ label, unit, value, scale, stamp, intervalMs, staleAfterMs = STALE_AFTER_MS, decimals = 1, variant = "bar", simulated = false }: GaugeProps) {
  const words = meterWords();
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    setFresh(true);
    const timer = setTimeout(() => setFresh(false), staleAfterMs);
    return () => clearTimeout(timer);
  }, [stamp, staleAfterMs]);
  const now = fresh && value !== null && Number.isFinite(value) ? value : null;
  const moving = useRef<{ glide: Glide; shown: number; held: Held; needle: Needle }>({ glide: glideRest(0), shown: 0, held: { value: 0, at: 0 }, needle: { position: 0, speed: 0 } });
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef({ now, scale, label });
  latest.current = { now, scale, label };

  useEffect(() => {
    moving.current.glide = glideTo(moving.current.glide, now === null ? 0 : place(scale, now), performance.now(), intervalMs);
  }, [stamp, fresh, intervalMs]);

  const canvas = useCanvas(({ context, width, height, changed }: Surface, time, elapsed) => {
    const node = root.current;
    if (!node) return;
    const own = moving.current;
    const { scale: marks, now: reading } = latest.current;
    const snap = still();
    const target = snap ? own.glide.to : glideAt(own.glide, time);
    own.shown = snap ? target : approach(own.shown, target, elapsed, 90);
    own.held = hold(own.held, own.shown, time, elapsed, 0.3);
    const zone = reading === null ? "ok" : zoneOf(marks.zones, reading);
    if (variant === "dial") own.needle = snap ? { position: target, speed: 0 } : swing(own.needle, target, elapsed);
    const drawn = [own.shown.toFixed(3), own.held.value.toFixed(3), own.needle.position.toFixed(3), zone, reading === null, ...["--ins-ok", "--ins-off", "--ins-ink", "--ins-face"].map((name) => token(node, name, ""))];
    if (!changed(drawn.join("|"))) return;
    context.clearRect(0, 0, width, height);
    if (variant === "dial") {
      const red = marks.zones.find(([, name], index) => name === "over" && index > 0);
      const right = marks.zones.findIndex(([, name]) => name === "ok");
      dial(context, {
        x: 0, y: 0, width, height, position: own.needle.position,
        marks: marks.ticks.map((tick) => [place(marks, tick), String(tick)] as const),
        redFrom: red ? place(marks, red[0]) : 1,
        green: marks.target && right >= 0 ? [place(marks, marks.zones[right]![0]), place(marks, marks.zones[right + 1]?.[0] ?? marks.max)] : undefined,
        title: unit, lamp: reading !== null && zone === "over", dead: reading === null,
      }, {
        face: token(node, "--ins-face", "#f4f5f7"), faceLow: token(node, "--ins-face-low", "#c6ccd4"), ink: token(node, "--ins-face-ink", "#17191d"),
        needle: token(node, "--ins-needle", "#111216"), hot: token(node, "--ins-over", "#d90429"), good: token(node, "--ins-ok", "#1d8f4e"), lamp: token(node, "--ins-over", "#ff2a3c"),
      });
      return;
    }
    const colours = {
      ok: token(node, "--ins-ok", "#27c46b"), warn: token(node, "--ins-warn", "#ffb000"), over: token(node, "--ins-over", "#ff2a3c"),
      off: token(node, "--ins-off", "#1a1d23"), ink: token(node, "--ins-ink", "#9aa3ad"), mark: token(node, "--ins-mark", "#e9edf2"),
    };
    const inner = width - 8;
    segments(context, {
      x: 4, y: 0, width: inner, height: 13, level: own.shown, held: own.held.value > 0.005 ? own.held.value : 0,
      zones: marks.zones.map(([from, name]) => [place(marks, from), name] as const), whole: marks.target && reading !== null ? zone : undefined,
    }, colours);
    context.fillStyle = colours.ink;
    context.font = "10px system-ui, sans-serif";
    context.textBaseline = "top";
    marks.ticks.forEach((tick) => {
      const at = place(marks, tick);
      context.textAlign = at >= 0.99 ? "right" : at <= 0.01 ? "left" : "center";
      context.fillRect(4 + inner * at - 0.5, 15, 1, 3);
      context.fillText(String(tick), 4 + inner * at, 19);
    });
  });

  const written = now === null ? "—" : now.toFixed(decimals);
  return (
    <div className="ins-gauge" ref={root} data-variant={variant} data-zone={now === null ? "none" : zoneOf(scale.zones, now)}
      role="meter" aria-label={label} aria-valuemin={scale.min} aria-valuemax={scale.max} aria-valuenow={now ?? scale.min} aria-valuetext={now === null ? words.noData : `${written} ${unit}`}>
      <div className="ins-gauge-head">
        <span className="ins-gauge-label">{label}</span>
        {simulated && <span className="ins-badge" data-kind="sim">{words.simulated}</span>}
        <span className="ins-gauge-value"><span>{written}</span> <small>{now === null ? "" : unit}</small></span>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
