// =============================================================================
// SYNWAVE - src/views/visual/Steps.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// An order of steps with the one the unit is at marked. It gives no order: the
// buttons that do are beside it.
import { Glyph, type GlyphName } from "./Glyph";

export function Steps({ label, steps, at }: {
  label: string;
  steps: { id: string; glyph: GlyphName; name: string }[];
  /** The step the unit is at, or nothing when it is not known. */
  at: string | null;
}) {
  return (
    <ol className="steps" aria-label={label}>
      {steps.map((step) => (
        <li key={step.id} data-step-id={step.id} aria-current={at === step.id ? "step" : undefined}>
          <Glyph name={step.glyph} size={24} />
          <span>{step.name}</span>
        </li>
      ))}
    </ol>
  );
}
