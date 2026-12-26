// =============================================================================
// SYNWAVE - src/views/visual/Intro.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// An explanation kept folded until asked for, so that the screen shows figures first.
import type { ReactNode } from "react";
import { isLanguage } from "../../i18n";
import { VISUAL_TEXT } from "../../visualText";
import { Glyph } from "./Glyph";

/** Without a language of its own it takes the one the page says it is written in. */
export function Intro({ language, children }: { language?: string; children: ReactNode }) {
  const said = language ?? globalThis.document?.documentElement.lang;
  return (
    <details className="intro">
      <summary><Glyph name="info" size={16} />{VISUAL_TEXT[isLanguage(said) ? said : "en"].about}</summary>
      <p className="hint">{children}</p>
    </details>
  );
}
