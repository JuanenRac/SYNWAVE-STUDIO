// =============================================================================
// SYNWAVE - src/api/processor.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The audio processor of the server: what /api/processor answers and the meters
// of one unit on /ws. The token is the first message and never part of an address.
import { liveUrl, RETRY_MS, type Socket, type SocketFactory } from "./live";

export type Band = "fm" | "dab";
export type Value = number | boolean | string | number[];
export type Names = Record<string, string>;

export interface ProcessorParam {
  key: string;
  type: "number" | "choice";
  min?: number;
  max?: number;
  step?: number;
  choices?: string[];
  unit: string;
  count: number;
  names: Names;
}

export interface ProcessorStage {
  id: string;
  names: Names;
  switch: string | null;
  params: ProcessorParam[];
}

export interface ProcessorUnit {
  id: string;
  band: Band;
  channel: number;
  on: boolean;
  bypass: boolean;
  values: Record<string, Value>;
  config_lines: string[];
}

export interface ProcessorPreset {
  id: string;
  band: Band;
  name: string;
  /** Factory presets only. */
  names?: Names;
}

export interface ProcessorView {
  simulated: boolean;
  catalog: { bands: Record<Band, { names: Names; stages: ProcessorStage[] }>; preset_name_max: number };
  units: ProcessorUnit[];
  presets: ProcessorPreset[];
}

export interface ProcessorFrame {
  unit: string;
  seq: number;
  simulated: boolean;
  on: boolean;
  bypass: boolean;
  active: string[];
  input: { peak_dbfs: number[]; rms_dbfs: number[] };
  output: { peak_dbfs: number[]; rms_dbfs: number[] };
  loudness: { momentary_lufs: number; short_lufs: number; integrated_lufs: number };
  reduction: {
    agc_gain_db: number | null;
    band_reduction_db: number[] | null;
    limiter_reduction_db: number | null;
    leveller_gain_db: number | null;
  };
  spectrum: { bands_hz: number[]; input_db: number[]; output_db: number[] };
  mpx: { deviation_peak_hz: number; limit_hz: number; pilot_hz: number; power_dbr: number } | null;
}

export interface ProcessorChange {
  on?: boolean;
  bypass?: boolean;
  preset?: string;
  values?: Record<string, Value>;
}

const levels = (value: unknown): boolean => {
  const one = value as { peak_dbfs?: unknown; rms_dbfs?: unknown } | null;
  return Array.isArray(one?.peak_dbfs) && Array.isArray(one?.rms_dbfs);
};

/** A frame of another shape is dropped, not drawn. */
function isFrame(value: unknown): value is ProcessorFrame {
  const frame = value as Partial<ProcessorFrame> | null;
  return typeof frame?.unit === "string" && Array.isArray(frame.active) && levels(frame.input) && levels(frame.output)
    && Boolean(frame.loudness) && Boolean(frame.reduction) && Array.isArray(frame.spectrum?.bands_hz);
}

/** The meters of one unit until the returned function is called; null while the channel is down. */
export function watchProcessor(
  token: string,
  unit: string,
  onFrame: (frame: ProcessorFrame | null) => void,
  factory: SocketFactory = (address) => new WebSocket(address) as unknown as Socket,
  url: string = liveUrl(globalThis.location),
): () => void {
  let socket: Socket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let stopped = false;
  const open = () => {
    socket = factory(url);
    socket.onopen = () => socket?.send(JSON.stringify({ type: "auth", token }));
    socket.onmessage = ({ data }) => {
      let message: { type?: unknown; frame?: unknown } | null;
      try {
        message = JSON.parse(String(data)) as typeof message;
      } catch {
        return;
      }
      if (message?.type === "snapshot") {
        attempts = 0;
        socket?.send(JSON.stringify({ type: "meters", unit }));
      } else if (message?.type === "processor" && isFrame(message.frame) && message.frame.unit === unit) onFrame(message.frame);
    };
    socket.onclose = () => {
      if (stopped) return;
      onFrame(null);
      timer = setTimeout(open, RETRY_MS[Math.min(attempts, RETRY_MS.length - 1)]);
      attempts += 1;
    };
  };
  open();
  return () => {
    stopped = true;
    clearTimeout(timer);
    socket?.close();
  };
}
