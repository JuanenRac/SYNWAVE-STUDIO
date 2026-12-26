// =============================================================================
// SYNWAVE - src/views/visual/Tile.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One figure with its drawing. A figure that was not read is a dash.
import type { ReactNode } from "react";
import { Glyph, type GlyphName } from "./Glyph";

export function Tiles({ name, children }: { name?: string; children: ReactNode }) {
  return <ul className="glyph-tiles" data-tiles={name}>{children}</ul>;
}

export function Tile({ glyph, name, value, tone }: { glyph: GlyphName; name: string; value: ReactNode; tone?: "alarm" | "warn" }) {
  return (
    <li data-tone={tone} data-missing={value === "—" || undefined}>
      <Glyph name={glyph} size={24} />
      <span className="glyph-tile-name">{name}</span>
      <strong>{value}</strong>
    </li>
  );
}
