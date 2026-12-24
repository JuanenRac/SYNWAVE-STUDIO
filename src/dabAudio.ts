// =============================================================================
// SYNWAVE - src/dabAudio.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The audio of a service of the live multiplex, without React: the bit rates of
// each coding, its capacity units (ETSI EN 300 401) and the channel modes a
// coding can have at all. Which of them work is for the station service to say.
import type { ChannelMode } from "./api/types";

export const CAPACITY = 864;
export const BITRATES = Array.from({ length: 21 }, (_, index) => 32 + index * 8);
/** DAB (MPEG Layer II). */
export const MP2_BITRATES = [64, 96, 112, 128, 160, 192];
const CU_PER_8K: Record<number, number> = { 1: 12, 2: 8, 3: 6, 4: 4 };
// DAB (MPEG Layer II) takes unequal protection: the capacity units of EN 300 401 at levels 1 to 4; 0 without a profile.
const MP2_CU: Record<number, number[]> = {
  64: [70, 58, 48, 42], 80: [84, 70, 58, 52], 96: [104, 84, 70, 58], 112: [0, 104, 84, 70],
  128: [140, 116, 96, 84], 160: [168, 140, 116, 104], 192: [208, 168, 140, 116],
};
export const unitsOf = (bitrate: number, protection: number, codec: string = "dab+") =>
  codec === "dab" ? (MP2_CU[bitrate]?.[protection - 1] ?? 0) : (bitrate / 8) * (CU_PER_8K[protection] ?? 6);
export const levelName = (protection: number, codec: string) => (codec === "dab" ? String(protection) : `${protection}-A`);
export const codecName = (codec: string | undefined) => (codec === "dab" ? "DAB" : "DAB+");

/** AAC has parametric stereo and no joint or dual mono; MPEG Layer II the other way round. */
export const CHANNEL_MODES: Record<"dab" | "dab+", readonly ChannelMode[]> = {
  "dab+": ["stereo", "mono", "parametric_stereo"],
  dab: ["stereo", "joint_stereo", "dual_mono", "mono"],
};

/** The highest sample of an encoder (0 to 32767) in dBFS; null without one. */
export const dbfsOfSample = (sample: number | null | undefined): number | null =>
  sample === null || sample === undefined ? null : sample <= 0 ? -90 : Math.round(200 * Math.log10(sample / 32768)) / 10 + 0;
