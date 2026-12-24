// =============================================================================
// SYNWAVE - src/views/spectrumCanvas.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Draws the live spectrum and its waterfall on one canvas, so that the picture
// on the screen and the exported PNG are the same. Colours come from the theme.
import { bandsIn, colour, columns, frequencyAt, shareOf, written, type Axis, type Frame, type View } from "../spectrumMath";

export interface Scene {
  axis: Axis;
  view: View;
  /** The top of the level axis in dBFS and the decibels below it that are drawn. */
  top: number;
  range: number;
  /** Oldest first: the last one is the trace, all of them the waterfall. */
  frames: Frame[];
  max: number[] | null;
  mean: number[] | null;
  markers: { name: string; hz: number }[];
  cursor: number | null;
  bands: boolean;
  /** Written across the picture when its data was not received. */
  stamp: string | null;
  title: string;
}

/** Where the two plots lie inside a canvas of this size, in the units of the canvas. */
export function layout(width: number, height: number) {
  const left = 46;
  const plotWidth = Math.max(1, width - left - 8);
  const spectrumTop = 22;
  const spectrumHeight = Math.round((height - spectrumTop - 22) * 0.52);
  const axisY = spectrumTop + spectrumHeight;
  const waterfallTop = axisY + 22;
  return { left, plotWidth, spectrumTop, spectrumHeight, axisY, waterfallTop, waterfallHeight: Math.max(1, height - waterfallTop) };
}

/** A round step giving about `about` marks across `span`. */
function step(span: number, about: number): number {
  const raw = span / about;
  const unit = 10 ** Math.floor(Math.log10(raw));
  return unit * ([1, 2, 5, 10].find((factor) => factor * unit >= raw) ?? 10);
}

export function draw(context: CanvasRenderingContext2D, width: number, height: number, scene: Scene, theme: (token: string) => string): void {
  const { axis, view, top, range } = scene;
  const box = layout(width, height);
  const floor = top - range;
  const x = (share: number) => box.left + share * box.plotWidth;
  const y = (level: number) => box.spectrumTop + ((top - Math.min(top, Math.max(floor, level))) / range) * box.spectrumHeight;
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  };

  context.setLineDash([]);
  context.fillStyle = theme("--bg");
  context.fillRect(0, 0, width, height);
  context.font = "11px system-ui, sans-serif";
  context.textBaseline = "middle";

  const low = frequencyAt(axis, view, 0);
  const high = frequencyAt(axis, view, 1);

  // Band labels behind everything: only when the tuning is known.
  if (scene.bands && axis.absolute) {
    context.textAlign = "center";
    bandsIn(low, high).forEach((band, index) => {
      const from = Math.max(0, shareOf(axis, view, band.from));
      const to = Math.min(1, shareOf(axis, view, band.to));
      context.globalAlpha = index % 2 === 0 ? 0.14 : 0.07;
      context.fillStyle = theme("--strong");
      context.fillRect(x(from), box.spectrumTop, (to - from) * box.plotWidth, box.spectrumHeight);
      context.globalAlpha = 1;
      context.fillStyle = theme("--muted");
      if ((to - from) * box.plotWidth > context.measureText(band.name).width + 4) context.fillText(band.name, x((from + to) / 2), box.spectrumTop + 8);
    });
  }

  context.strokeStyle = theme("--line");
  context.lineWidth = 0.5;
  context.fillStyle = theme("--muted");
  context.textAlign = "right";
  const decibels = step(range, 6);
  for (let level = Math.ceil(floor / decibels) * decibels; level <= top; level += decibels) {
    line(box.left, y(level), box.left + box.plotWidth, y(level));
    context.fillText(String(level), box.left - 4, y(level));
  }
  context.textAlign = "center";
  const hertz = step(high - low, Math.max(2, Math.floor(box.plotWidth / 90)));
  const places = Math.max(0, Math.ceil(-Math.log10(hertz / (axis.absolute ? 1e6 : 1e3))));
  for (let at = Math.ceil(low / hertz) * hertz; at <= high; at += hertz) {
    const share = shareOf(axis, view, at);
    line(x(share), box.spectrumTop, x(share), box.axisY);
    context.fillText((at / (axis.absolute ? 1e6 : 1e3)).toFixed(places), x(share), box.axisY + 11);
  }
  context.textAlign = "left";
  context.fillText(axis.absolute ? "MHz" : "kHz", 4, box.axisY + 11);
  context.fillText("dBFS", 4, 10);
  context.textAlign = "right";
  context.fillText(scene.title, box.left + box.plotWidth, 10);

  const count = Math.max(2, Math.round(box.plotWidth));
  const trace = (levels: number[], token: string, dashes: number[], thickness: number) => {
    context.strokeStyle = theme(token);
    context.lineWidth = thickness;
    context.setLineDash(dashes);
    context.beginPath();
    columns(levels, view, count).forEach((level, index) => {
      const at = x(index / (count - 1));
      if (index === 0) context.moveTo(at, y(level));
      else context.lineTo(at, y(level));
    });
    context.stroke();
    context.setLineDash([]);
  };
  if (scene.max !== null) trace(scene.max, "--strong", [6, 3], 1);
  if (scene.mean !== null) trace(scene.mean, "--muted", [2, 2], 1.5);
  const latest = scene.frames.at(-1);
  if (latest !== undefined) trace(latest.levels, "--accent", [], 1.5);

  // The waterfall, the newest block at the top.
  const rows = Math.max(1, Math.floor(box.waterfallHeight / 6));
  const shown = scene.frames.slice(-rows).reverse();
  const rowHeight = box.waterfallHeight / rows;
  const cells = Math.max(2, Math.min(count, 600));
  const cell = box.plotWidth / cells;
  shown.forEach((frame, row) => {
    columns(frame.levels, view, cells).forEach((level, column) => {
      context.fillStyle = colour(level, floor, top);
      context.fillRect(box.left + column * cell, box.waterfallTop + row * rowHeight, cell + 0.6, rowHeight + 0.6);
    });
  });

  const marked = (hz: number, label: string, token: string, dashes: number[]) => {
    const share = shareOf(axis, view, hz);
    if (share < 0 || share > 1) return;
    context.strokeStyle = theme(token);
    context.lineWidth = 1;
    context.setLineDash(dashes);
    line(x(share), box.spectrumTop, x(share), height);
    context.setLineDash([]);
    if (label === "") return;
    const wide = context.measureText(label).width + 8;
    context.fillStyle = theme("--bg");
    context.fillRect(x(share) - wide / 2, box.spectrumTop + 16, wide, 14);
    context.strokeRect(x(share) - wide / 2, box.spectrumTop + 16, wide, 14);
    context.fillStyle = theme("--strong");
    context.textAlign = "center";
    context.fillText(label, x(share), box.spectrumTop + 23);
  };
  if (scene.cursor !== null) marked(scene.cursor, "", "--muted", [3, 3]);
  for (const marker of scene.markers) marked(marker.hz, `${marker.name} ${written(axis, marker.hz)}`, "--strong", []);

  if (scene.stamp !== null) {
    context.save();
    context.globalAlpha = 0.55;
    context.font = "bold 20px system-ui, sans-serif";
    context.textAlign = "right";
    context.fillStyle = theme("--strong");
    context.fillText(scene.stamp.toUpperCase(), box.left + box.plotWidth - 6, box.axisY - 14);
    context.restore();
  }
}
