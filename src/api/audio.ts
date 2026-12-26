// =============================================================================
// SYNWAVE - src/api/audio.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The points of the audio path: what /api/audio and /api/audio/meters answer.

export type AudioPointId = "stream" | "encoder_in" | "encoder_out" | "processor_in" | "processor_out";

export interface AudioSource {
  id: string;
  kind: "station" | "processor";
  name: string;
  points: { point: AudioPointId; simulated: boolean }[];
}

export interface AudioView {
  listen: boolean;
  sources: AudioSource[];
}

export interface AudioLevels {
  point: AudioPointId;
  simulated: boolean;
  peak_dbfs: (number | null)[] | null;
  rms_dbfs: (number | null)[] | null;
}

export interface AudioMeters {
  source: string;
  points: AudioLevels[];
}

export const isOutput = (point: AudioPointId) => point === "encoder_out" || point === "processor_out";
