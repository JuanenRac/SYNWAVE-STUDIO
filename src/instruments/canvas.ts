// =============================================================================
// Broadcast instruments - src/instruments/canvas.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One animation loop for every instrument on the page, and a canvas that keeps
// its pixels sharp. Where there is no canvas (a test page) nothing is drawn and
// the figures written beside the instruments still say the readings.
import { useEffect, useRef, useState, type RefCallback } from "react";

type Draw = (now: number, elapsedMs: number) => void;

const drawers = new Set<Draw>();
let frame = 0;
let before = 0;

function loop(now: number): void {
  const elapsed = Math.min(100, Math.max(0, now - before));
  before = now;
  for (const draw of drawers) draw(now, elapsed);
  frame = drawers.size > 0 ? requestAnimationFrame(loop) : 0;
}

function subscribe(draw: Draw): () => void {
  drawers.add(draw);
  if (frame === 0) {
    before = performance.now();
    frame = requestAnimationFrame(loop);
  }
  return () => {
    drawers.delete(draw);
    if (drawers.size === 0 && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

export const drawable = (): boolean => typeof window !== "undefined" && typeof window.CanvasRenderingContext2D === "function" && typeof requestAnimationFrame === "function";

/** A reader that asks for reduced motion gets the readings without glide or ballistics. */
export const still = (): boolean => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

export interface Surface {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** False when the picture would be the one already on the canvas: nothing has to be drawn then. */
  changed: (key: string) => boolean;
}

/** Runs `paint` on every frame on a canvas; the newest `paint` is always the one that runs. The reference follows the canvas,
 *  also one that is taken away and put back. */
export function useCanvas(paint: (surface: Surface, now: number, elapsedMs: number) => void): RefCallback<HTMLCanvasElement> {
  const [node, setNode] = useState<HTMLCanvasElement | null>(null);
  const latest = useRef(paint);
  latest.current = paint;
  useEffect(() => {
    if (!node || !drawable()) return;
    const context = node.getContext("2d");
    if (!context) return;
    let size = "";
    let drawn: string | null = null;
    const changed = (key: string) => {
      if (key === drawn) return false;
      drawn = key;
      return true;
    };
    return subscribe((now, elapsed) => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (width === 0 || height === 0) return;
      const ratio = window.devicePixelRatio || 1;
      const next = `${width}x${height}x${ratio}`;
      if (next !== size) {
        size = next;
        drawn = null;
        node.width = Math.round(width * ratio);
        node.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      latest.current({ context, width, height, changed }, now, elapsed);
    });
  }, [node]);
  return setNode;
}

const styles = new WeakMap<Element, { at: number; values: Map<string, string> }>();

/** A colour of the stylesheet, read from the element that carries it, and kept for half a second. */
export function token(node: Element, name: string, fallback: string): string {
  const now = performance.now();
  let kept = styles.get(node);
  if (!kept || now - kept.at > 500) styles.set(node, (kept = { at: now, values: new Map() }));
  let value = kept.values.get(name);
  if (value === undefined) kept.values.set(name, (value = getComputedStyle(node).getPropertyValue(name).trim() || fallback));
  return value;
}
