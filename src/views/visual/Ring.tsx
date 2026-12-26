// =============================================================================
// SYNWAVE - src/views/visual/Ring.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A share of a whole as a ring with its figure inside. Without a figure the ring
// stays empty and says a dash: nothing is drawn that was not read.
export function Ring({ share, figure, caption, label, tone = "accent" }: {
  /** From 0 to 1, or nothing to draw. */
  share: number | null;
  figure: string;
  caption?: string;
  label: string;
  tone?: "accent" | "alarm" | "plain";
}) {
  const radius = 26;
  const length = 2 * Math.PI * radius;
  const part = share === null || !Number.isFinite(share) ? 0 : Math.min(1, Math.max(0, share));
  return (
    <figure className="ring" data-tone={tone}>
      <svg viewBox="0 0 64 64" role="img" aria-label={label}>
        <title>{label}</title>
        <circle className="ring-track" cx="32" cy="32" r={radius} />
        {part > 0 && <circle className="ring-part" cx="32" cy="32" r={radius} strokeDasharray={`${part * length} ${length}`} transform="rotate(-90 32 32)" />}
        <text x="32" y="36" textAnchor="middle">{figure}</text>
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
