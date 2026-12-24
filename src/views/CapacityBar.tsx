// =============================================================================
// SYNWAVE - src/views/CapacityBar.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The capacity of a multiplex as one bar, a part for each sub-channel, with its
// legend. A multiplex that is too full says so and by how much.
import "../meters.css";

export interface CapacityPart {
  key: string;
  label: string;
  units: number;
}

export function CapacityBar({ parts, total, label, legend, free, over }: {
  parts: CapacityPart[]; total: number; label: string;
  /** The names of the list of parts, of what is left and the words of a multiplex that is too full. */
  legend: string; free: string; over: string;
}) {
  const used = parts.reduce((sum, part) => sum + part.units, 0);
  // Too full, the parts share the whole bar, so that none of them falls outside it.
  const whole = Math.max(total, used);
  return (
    <div className="capacity" data-over={used > total}>
      <div className="capacity-bar" role="img" aria-label={label}>
        {parts.map((part) => <span key={part.key} title={`${part.label}: ${part.units} CU`} style={{ width: `${(part.units / whole) * 100}%` }} />)}
      </div>
      {parts.length > 0 && (
        <ul className="capacity-legend" aria-label={legend}>
          {parts.map((part) => <li key={part.key}><i aria-hidden="true" />{part.label} <b>{part.units} CU</b></li>)}
          <li className="capacity-free">{free} <b>{Math.max(0, total - used)} CU</b></li>
        </ul>
      )}
      {used > total && <p role="alert" className="problem">{over.replace("{over}", String(used - total))}</p>}
    </div>
  );
}
