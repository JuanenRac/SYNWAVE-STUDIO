// =============================================================================
// SYNWAVE - src/views/AuditChart.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The entries of the audit that were read, counted and drawn over the time they
// span: accepted ones below, the others on top with a pattern of their own.
import type { AuditEntry } from "../api/types";
import type { Language } from "../i18n";
import { SCREENS_TEXT } from "../screensText";
import { Tile, Tiles } from "./visual/Tile";

const BARS = 24;

export function auditBars(entries: AuditEntry[], bars = BARS): { from: number; to: number; counts: { accepted: number; other: number }[] } | null {
  const stamped = entries.flatMap((entry) => {
    const at = Date.parse(entry.timestamp_utc);
    return Number.isFinite(at) ? [{ at, accepted: entry.outcome === "ACCEPTED" }] : [];
  });
  if (stamped.length === 0) return null;
  const from = Math.min(...stamped.map((item) => item.at));
  const to = Math.max(...stamped.map((item) => item.at));
  const counts = Array.from({ length: bars }, () => ({ accepted: 0, other: 0 }));
  for (const item of stamped) {
    const slot = to === from ? bars - 1 : Math.min(bars - 1, Math.floor(((item.at - from) / (to - from)) * bars));
    counts[slot]![item.accepted ? "accepted" : "other"] += 1;
  }
  return { from, to, counts };
}

export function AuditChart({ language, entries }: { language: Language; entries: AuditEntry[] }) {
  const own = SCREENS_TEXT[language];
  const accepted = entries.filter((entry) => entry.outcome === "ACCEPTED").length;
  const drawn = auditBars(entries);
  const top = drawn === null ? 1 : Math.max(1, ...drawn.counts.map((bar) => bar.accepted + bar.other));
  const when = (at: number) => new Date(at).toLocaleString(language);
  return (
    <>
      <Tiles name="audit">
        <Tile glyph="list" name={own.entries} value={String(entries.length)} />
        <Tile glyph="check" name={own.accepted} value={String(accepted)} />
        <Tile glyph="shield" name={own.other} value={String(entries.length - accepted)} tone={entries.length > accepted ? "warn" : undefined} />
      </Tiles>
      {drawn !== null && (
        <figure className="bars">
          <svg viewBox={`0 0 ${BARS * 4} 40`} preserveAspectRatio="none" role="img" aria-label={own.auditTimeline}>
            <title>{own.auditTimeline}</title>
            {drawn.counts.map((bar, index) => {
              const low = (bar.accepted / top) * 38;
              const high = (bar.other / top) * 38;
              return (
                <g key={index}>
                  {low > 0 && <rect className="bar-ok" x={index * 4 + 0.5} width="3" y={40 - low} height={low} />}
                  {high > 0 && <rect className="bar-other" x={index * 4 + 0.5} width="3" y={40 - low - high} height={high} />}
                </g>
              );
            })}
          </svg>
          <figcaption><span>{when(drawn.from)}</span><span>{when(drawn.to)}</span></figcaption>
        </figure>
      )}
    </>
  );
}
