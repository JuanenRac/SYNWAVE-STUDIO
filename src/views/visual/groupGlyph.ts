// =============================================================================
// SYNWAVE - src/views/visual/groupGlyph.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The drawing of a group of settings, from the name the server gives it. A group
// that is not recognised gets the sliders.
import type { GlyphName } from "./Glyph";

const WORDS: readonly [RegExp, GlyphName][] = [
  [/rds/, "rds"], [/dab|multiplex/, "multiplex"], [/^fm|modul/, "modulator"], [/audio|process|level/, "processing"],
  [/alarm|notice|ews/, "bell"], [/network|mqtt/, "network"], [/time|sync|clock|session/, "clock"], [/power|^pa|supply/, "power"],
  [/analy[sz]/, "chart"], [/update/, "download"], [/station/, "stations"], [/transmit|^rf/, "transmitter"], [/secur|account/, "lock"],
  [/system|server/, "server"],
];

export function groupGlyph(id: string): GlyphName {
  return WORDS.find(([pattern]) => pattern.test(id))?.[1] ?? "sliders";
}
