// =============================================================================
// SYNWAVE - src/views/ViewSwitch.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Input, output or both, chosen with icons.
import type { AudioTexts } from "../audioText";
import { Icon } from "./Icon";

export type Sides = "both" | "input" | "output";

export function ViewSwitch({ value, own, onChange }: { value: Sides; own: AudioTexts; onChange: (value: Sides) => void }) {
  return (
    <span className="proc-view" role="group" aria-label={own.show}>
      {(["input", "output", "both"] as const).map((one) => (
        <button key={one} type="button" className="icon-button" data-view={one} aria-pressed={value === one} aria-label={own[one]} title={own[one]} onClick={() => onChange(one)}>
          <Icon name={one} />
        </button>
      ))}
    </span>
  );
}
