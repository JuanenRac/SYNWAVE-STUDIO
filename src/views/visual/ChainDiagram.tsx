// =============================================================================
// SYNWAVE - src/views/visual/ChainDiagram.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Blocks joined by arrows, each with its state told by a sign and a word. A block
// is a button that opens its figures under the drawing.
import { useId, useState } from "react";
import type { Language } from "../../i18n";
import { VISUAL_TEXT } from "../../visualText";
import { Glyph, type GlyphName } from "./Glyph";
import { Simulated } from "../Simulated";

export type NodeState = "ok" | "off" | "warn" | "alarm" | "none";

export interface ChainNode {
  id: string;
  glyph: GlyphName;
  /** A symbol of its own, drawn in place of the glyph. */
  picture?: string;
  name: string;
  /** The one figure written on the block itself. */
  figure: string;
  state: NodeState;
  rows: [string, string][];
}

const SIGN: Record<NodeState, string> = { ok: "✓", off: "–", warn: "!", alarm: "×", none: "?" };

export function ChainDiagram({ language, title, nodes, simulated, note }: {
  language: Language;
  title: string;
  nodes: ChainNode[];
  /** Says that what is drawn does not come from hardware. */
  simulated?: boolean;
  note?: string;
}) {
  const own = VISUAL_TEXT[language];
  const [open, setOpen] = useState<string | null>(null);
  const panel = useId();
  const chosen = nodes.find((node) => node.id === open);
  return (
    <section className="chain" aria-label={title}>
      <header>
        <h3>{title}</h3>
        <Simulated when={simulated === true} />
        {note && <span className="chain-note">{note}</span>}
      </header>
      <ol>
        {nodes.map((node) => (
          <li key={node.id} data-state={node.state}>
            <button type="button" data-block={node.id} aria-expanded={open === node.id} aria-controls={panel} onClick={() => setOpen(open === node.id ? null : node.id)}>
              {node.picture ? <img src={node.picture} alt="" width="26" height="26" /> : <Glyph name={node.glyph} size={26} />}
              <span className="chain-name">{node.name}</span>
              <strong>{node.figure}</strong>
              <span className="chain-state"><i aria-hidden="true">{SIGN[node.state]}</i>{own[node.state]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div id={panel} className="chain-detail">
        {chosen === undefined ? <p className="hint">{own.pick}</p> : (
          <dl className="facts" data-detail={chosen.id}>
            {chosen.rows.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          </dl>
        )}
      </div>
    </section>
  );
}
