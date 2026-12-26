// =============================================================================
// SYNWAVE - src/views/visual/Meter.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A figure drawn as a bar between two ends. Without a figure the bar stays empty
// and says a dash: nothing is drawn that was not read.
export function Meter({ name, value, min, max, unit = "", decimals = 1, tone }: {
  name: string;
  value: number | null;
  min: number;
  max: number;
  unit?: string;
  decimals?: number;
  tone?: "alarm" | "warn";
}) {
  const read = value !== null && Number.isFinite(value);
  const share = read ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  const figure = read ? `${Number(value.toFixed(decimals))}${unit === "" ? "" : ` ${unit}`}` : "—";
  return (
    <div className="meter-bar" data-tone={tone}>
      <span className="meter-name">{name}</span>
      <strong>{figure}</strong>
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" role="img" aria-label={`${name}: ${figure}`}>
        <rect className="meter-track" x="0" y="0" width="100" height="8" rx="3" />
        {share > 0 && <rect className="meter-part" x="0" y="0" width={share * 100} height="8" rx="3" />}
      </svg>
      <small aria-hidden="true">{min} … {max} {unit}</small>
    </div>
  );
}

export function Meters({ children }: { children: React.ReactNode }) {
  return <div className="meter-bars">{children}</div>;
}
