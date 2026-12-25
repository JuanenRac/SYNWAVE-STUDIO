// =============================================================================
// SYNWAVE - src/api/levels.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The level stream of the server (GET /api/levels/stream, docs/API.md of
// SYNWAVE-SERVER). It is read with fetch because the token travels in a header.
// What a message carries is looked at: a part of another shape is dropped.
import type { Client } from "./client";

export const METER_KINDS = ["station", "chain", "fm_audio", "mpx"] as const;

export interface Meter {
  id: string;
  kind: (typeof METER_KINDS)[number];
  label: string | null;
  simulated: boolean;
  source_interval_ms: number;
  peak_dbfs: (number | null)[];
  rms_dbfs: (number | null)[];
  clip: boolean[];
  silent: boolean;
  deviation_peak_hz: number | null;
  deviation_limit_hz: number;
  power_dbr: number | null;
}

export interface LevelFrame {
  seq: number;
  meters: Meter[];
}

const number = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const pair = (value: unknown): (number | null)[] => (Array.isArray(value) ? [number(value[0]), number(value[1])] : [null, null]);

function meter(value: unknown): Meter | null {
  if (typeof value !== "object" || value === null) return null;
  const item = value as Record<string, unknown>;
  const kind = METER_KINDS.find((known) => known === item.kind);
  if (typeof item.id !== "string" || kind === undefined) return null;
  return {
    id: item.id,
    kind,
    label: typeof item.label === "string" ? item.label : null,
    // Only a source that says it measured is shown as measured.
    simulated: item.simulated !== false,
    source_interval_ms: number(item.source_interval_ms) ?? 100,
    peak_dbfs: pair(item.peak_dbfs),
    rms_dbfs: pair(item.rms_dbfs),
    clip: Array.isArray(item.clip) ? [item.clip[0] === true, item.clip[1] === true] : [false, false],
    silent: item.silent === true,
    deviation_peak_hz: number(item.deviation_peak_hz),
    deviation_limit_hz: number(item.deviation_limit_hz) ?? 75_000,
    power_dbr: number(item.power_dbr),
  };
}

export function parseFrame(data: string): LevelFrame | null {
  try {
    const parsed = JSON.parse(data) as { seq?: unknown; meters?: unknown };
    if (typeof parsed !== "object" || parsed === null || !Array.isArray(parsed.meters)) return null;
    return { seq: number(parsed.seq) ?? 0, meters: parsed.meters.map(meter).filter((item): item is Meter => item !== null) };
  } catch {
    return null;
  }
}

/** Cuts the text of a stream into its events; returns the frames and what is left of an unfinished one. */
export function readEvents(buffer: string): { frames: LevelFrame[]; rest: string } {
  const blocks = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = blocks.pop() ?? "";
  const frames: LevelFrame[] = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    if (!lines.includes("event: levels")) continue;
    const frame = parseFrame(lines.filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n"));
    if (frame) frames.push(frame);
  }
  return { frames, rest };
}

export const RETRY_MS = 2000;

/** Keeps the stream open and hands over every frame; `null` when it is gone. Returns the function that stops it. */
export function connectLevels(client: Client, onFrame: (frame: LevelFrame | null) => void): () => void {
  const stop = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = async () => {
    try {
      const reader = (await client.levelStream(stop.signal)).getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done || stop.signal.aborted) break;
        const read = readEvents(buffer + decoder.decode(value, { stream: true }));
        buffer = read.rest.length > 100_000 ? "" : read.rest;
        const last = read.frames.at(-1);
        if (last) onFrame(last);
      }
    } catch {
      // A server without the stream, or a link that broke: asked again later.
    }
    if (stop.signal.aborted) return;
    onFrame(null);
    timer = setTimeout(() => void run(), RETRY_MS * 3);
  };
  void run();
  return () => {
    stop.abort();
    clearTimeout(timer);
  };
}
