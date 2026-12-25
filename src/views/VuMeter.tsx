// =============================================================================
// SYNWAVE - src/views/VuMeter.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The levels of a stream of the server on the broadcast level meter. It shows
// what was measured and nothing else: without levels it says so.
import type { Levels } from "../api/types";
import { LevelMeter } from "../instruments/LevelMeter";
import type { EditorTexts } from "../multiplexEditorText";

export function VuMeter({ levels, own, left, right, stamp = levels, compact = false, simulated = false }: {
  levels: Levels | null | undefined;
  own: EditorTexts;
  left: string;
  right: string;
  /** Changes with every new reading; the levels object itself unless a caller builds it anew on each drawing. */
  stamp?: unknown;
  compact?: boolean;
  simulated?: boolean;
}) {
  const channel = (name: string, peak: number | null | undefined, rms: number | null | undefined, clip: boolean | undefined) =>
    ({ name, peak: peak ?? null, rms: rms ?? null, clip: clip === true });
  return (
    <LevelMeter stamp={stamp} compact={compact} simulated={simulated} silent={levels?.silent === true}
      words={{ clip: own.clip, noData: own.noData, silence: own.silence, measured: own.measured }}
      channels={[channel(left, levels?.peak_l, levels?.rms_l, levels?.clip_l), channel(right, levels?.peak_r, levels?.rms_r, levels?.clip_r)]} />
  );
}
