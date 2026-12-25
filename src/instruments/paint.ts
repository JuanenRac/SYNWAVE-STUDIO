// =============================================================================
// Broadcast instruments - src/instruments/paint.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the instruments look like: a row of light segments behind glass, and a
// needle over a printed face. Only drawing: what to draw is decided elsewhere.
import type { Zone } from "./ballistics";

export interface Colours {
  ok: string;
  warn: string;
  over: string;
  off: string;
  ink: string;
  mark: string;
}

const SEGMENT = 4;
const GAP = 1.5;

export interface BarShape {
  x: number;
  y: number;
  width: number;
  height: number;
  /** From 0 to 1; a part of the bar that is lit. */
  level: number;
  /** A shorter, brighter core inside the bar (the RMS of a level meter). */
  core?: number | null;
  /** The held highest point; 0 draws none. */
  held: number;
  /** The zones from the start of the bar, each one from a part of its length on. */
  zones: readonly (readonly [from: number, zone: Zone])[];
  /** The whole lit part takes the colour of this zone (a value with a right range). */
  whole?: Zone;
}

export function segments(context: CanvasRenderingContext2D, bar: BarShape, colours: Colours): void {
  const count = Math.max(8, Math.floor((bar.width + GAP) / (SEGMENT + GAP)));
  const step = (bar.width + GAP) / count;
  const wide = step - GAP;
  const held = bar.held > 0 ? Math.min(count - 1, Math.ceil(bar.held * count) - 1) : -1;
  for (let index = 0; index < count; index += 1) {
    const start = index / count;
    const zone = [...bar.zones].reverse().find(([from]) => start + 0.5 / count >= from)?.[1] ?? "ok";
    const colour = colours[bar.whole ?? zone];
    const x = bar.x + index * step;
    const lit = (index + 0.5) / count <= bar.level;
    context.globalAlpha = 1;
    context.fillStyle = colours.off;
    context.fillRect(x, bar.y, wide, bar.height);
    // An unlit segment keeps a trace of its colour, as a real lamp does.
    context.globalAlpha = lit ? 1 : index === held ? 0.95 : 0.14;
    context.fillStyle = colour;
    context.fillRect(x, bar.y, wide, bar.height);
    if (bar.core !== undefined && bar.core !== null && (index + 0.5) / count <= bar.core) {
      context.globalAlpha = 0.62;
      context.fillStyle = "#ffffff";
      context.fillRect(x, bar.y + bar.height * 0.36, wide, bar.height * 0.28);
    }
  }
  // The glass over the lamps.
  context.globalAlpha = 1;
  const glass = context.createLinearGradient(0, bar.y, 0, bar.y + bar.height);
  glass.addColorStop(0, "rgba(255,255,255,0.20)");
  glass.addColorStop(0.45, "rgba(255,255,255,0.02)");
  glass.addColorStop(1, "rgba(0,0,0,0.28)");
  context.fillStyle = glass;
  context.fillRect(bar.x, bar.y, bar.width, bar.height);
}

export interface DialShape {
  x: number;
  y: number;
  width: number;
  height: number;
  /** The needle, 0 left and 1 right. */
  position: number;
  /** Printed marks: place from 0 to 1 and what is written there ("" for a plain tick). */
  marks: readonly (readonly [place: number, text: string])[];
  /** From this place on the arc is red. */
  redFrom: number;
  /** A second coloured stretch of the arc, the range that is right. */
  green?: readonly [from: number, to: number];
  title: string;
  lamp: boolean;
  dead: boolean;
}

export interface DialColours {
  face: string;
  faceLow: string;
  ink: string;
  needle: string;
  hot: string;
  good: string;
  lamp: string;
}

const SWEEP = (46 * Math.PI) / 180;

export function dial(context: CanvasRenderingContext2D, shape: DialShape, colours: DialColours): void {
  const { x, y, width, height } = shape;
  context.save();
  context.beginPath();
  context.roundRect(x, y, width, height, 7);
  context.clip();
  const face = context.createLinearGradient(0, y, 0, y + height);
  face.addColorStop(0, colours.face);
  face.addColorStop(1, colours.faceLow);
  context.fillStyle = face;
  context.fillRect(x, y, width, height);

  const radius = Math.min(height * 0.98, width * 0.62);
  const cx = x + width / 2;
  const cy = y + height * 0.2 + radius;
  const angle = (place: number) => -Math.PI / 2 + (place * 2 - 1) * SWEEP;
  const arc = (from: number, to: number, colour: string, thick: number, at = radius) => {
    context.beginPath();
    context.arc(cx, cy, at, angle(from), angle(to));
    context.strokeStyle = colour;
    context.lineWidth = thick;
    context.stroke();
  };
  arc(0, shape.redFrom, colours.ink, 1.5);
  arc(shape.redFrom, 1, colours.hot, 4.5, radius + 1.5);
  if (shape.green) arc(shape.green[0], shape.green[1], colours.good, 4.5, radius + 1.5);

  const size = Math.max(8, Math.min(12, height * 0.105));
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `700 ${size}px system-ui, sans-serif`;
  for (const [place, text] of shape.marks) {
    const turn = angle(place);
    const hot = place >= shape.redFrom - 0.001;
    context.strokeStyle = hot ? colours.hot : colours.ink;
    context.lineWidth = text ? 1.6 : 0.8;
    context.beginPath();
    context.moveTo(cx + Math.cos(turn) * radius, cy + Math.sin(turn) * radius);
    context.lineTo(cx + Math.cos(turn) * (radius + (text ? 8 : 5)), cy + Math.sin(turn) * (radius + (text ? 8 : 5)));
    context.stroke();
    if (text) {
      context.fillStyle = hot ? colours.hot : colours.ink;
      context.fillText(text, cx + Math.cos(turn) * (radius + 8 + size * 0.75), cy + Math.sin(turn) * (radius + 8 + size * 0.75));
    }
  }
  context.fillStyle = colours.ink;
  context.font = `800 ${size * 1.35}px system-ui, sans-serif`;
  context.fillText(shape.title, cx, y + height * 0.66);

  // The lamp of the peaks, top right.
  context.beginPath();
  context.arc(x + width - 12, y + 12, 4, 0, Math.PI * 2);
  context.fillStyle = shape.lamp ? colours.lamp : "rgba(0,0,0,0.22)";
  context.shadowColor = colours.lamp;
  context.shadowBlur = shape.lamp ? 9 : 0;
  context.fill();
  context.shadowBlur = 0;

  const turn = angle(Math.min(1.03, Math.max(-0.02, shape.position)));
  context.strokeStyle = colours.needle;
  context.globalAlpha = shape.dead ? 0.3 : 1;
  context.shadowColor = "rgba(0,0,0,0.35)";
  context.shadowBlur = 3;
  context.shadowOffsetX = 2;
  context.shadowOffsetY = 2;
  context.lineWidth = 1.8;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(cx, cy);
  context.lineTo(cx + Math.cos(turn) * (radius + 9), cy + Math.sin(turn) * (radius + 9));
  context.stroke();
  context.restore();

  // The cover of the pivot and the frame.
  context.save();
  const cover = context.createLinearGradient(0, y + height * 0.82, 0, y + height);
  cover.addColorStop(0, "#3a3e45");
  cover.addColorStop(1, "#121316");
  context.fillStyle = cover;
  context.beginPath();
  context.roundRect(x + width * 0.3, y + height * 0.84, width * 0.4, height * 0.16, [9, 9, 0, 0]);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.55)";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(x + 1, y + 1, width - 2, height - 2, 7);
  context.stroke();
  context.restore();
}
