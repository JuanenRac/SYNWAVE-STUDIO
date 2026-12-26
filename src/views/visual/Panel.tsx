// =============================================================================
// SYNWAVE - src/views/visual/Panel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A card with a drawing, a heading that folds it and, at its side, an indicator.
// It starts open unless told otherwise; what is folded stays in the page.
import { useId, useState, type ReactNode } from "react";
import { Glyph, type GlyphName } from "./Glyph";

export function Panel({ title, glyph, badge, name, level = 2, startsOpen = true, forceOpen = false, children }: {
  title: ReactNode;
  glyph: GlyphName;
  badge?: ReactNode;
  name?: string;
  level?: 2 | 3;
  startsOpen?: boolean;
  /** Keeps it open, for instance while a search looks inside. */
  forceOpen?: boolean;
  children: ReactNode;
}) {
  const [asked, setOpen] = useState(startsOpen);
  const open = asked || forceOpen;
  const body = useId();
  const Head = level === 3 ? "h3" : "h2";
  return (
    <section className="panel" data-panel={name} data-open={open}>
      <div className="panel-head">
        <Head>
          <button type="button" className="panel-toggle" aria-expanded={open} aria-controls={body} onClick={() => setOpen(!open)}>
            <span className="panel-icon"><Glyph name={glyph} size={20} /></span>
            <span>{title}</span>
          </button>
        </Head>
        {badge && <span className="panel-badge">{badge}</span>}
      </div>
      <div id={body} className="panel-body" hidden={!open}>{children}</div>
    </section>
  );
}
