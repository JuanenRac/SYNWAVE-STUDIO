// =============================================================================
// SYNWAVE - src/views/Marks.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Red is the brand colour, so no state is told by colour alone: every mark is
// a shape of its own, a sign inside it and its words.
import type { Quality, RfCondition, Severity } from "../api/types";
import type { MuteState, OrderState } from "../model";

export type Shape = "circle" | "triangle" | "diamond" | "octagon" | "square" | "dashed";

const OUTLINES: Record<Shape, string> = {
  circle: "M10 2a8 8 0 1 0 0.01 0Z",
  dashed: "M10 2a8 8 0 1 0 0.01 0Z",
  triangle: "M10 2 19 18H1Z",
  diamond: "M10 1 19 10 10 19 1 10Z",
  octagon: "M6 1h8l5 5v8l-5 5H6l-5-5V6Z",
  square: "M3 3h14v14H3Z",
};

export function Mark({ shape, sign, text, tone = "plain" }: { shape: Shape; sign: string; text: string; tone?: "plain" | "attention" | "alarm" }) {
  return (
    <span className={`mark mark-${tone}`} data-shape={shape}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
        <path d={OUTLINES[shape]} strokeDasharray={shape === "dashed" ? "3 2" : undefined} />
        <text x="10" y={shape === "triangle" ? 16 : 14} textAnchor="middle">
          {sign}
        </text>
      </svg>
      <span>{text}</span>
    </span>
  );
}

const SEVERITY: Record<Severity, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  INFO: { shape: "circle", sign: "i", tone: "plain" },
  WARNING: { shape: "triangle", sign: "!", tone: "attention" },
  ERROR: { shape: "diamond", sign: "×", tone: "alarm" },
  CRITICAL: { shape: "octagon", sign: "‼", tone: "alarm" },
};

export function SeverityMark({ severity, text }: { severity: Severity; text: string }) {
  return <Mark {...SEVERITY[severity]} text={text} />;
}

export function QualityMark({ quality, text }: { quality: Quality; text: string }) {
  if (quality === "VALID") return <Mark shape="circle" sign="✓" text={text} />;
  if (quality === "STALE") return <Mark shape="dashed" sign="…" text={text} tone="attention" />;
  if (quality === "SENSOR_FAULT" || quality === "INVALID") return <Mark shape="diamond" sign="×" text={text} tone="alarm" />;
  if (quality === "UNAVAILABLE") return <Mark shape="dashed" sign="?" text={text} tone="attention" />;
  return <Mark shape="triangle" sign="!" text={text} tone="attention" />;
}

const RF: Record<RfCondition, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  MUTED: { shape: "square", sign: "–", tone: "plain" },
  ACTIVE: { shape: "circle", sign: "●", tone: "alarm" },
  "FAULT-MUTED": { shape: "octagon", sign: "×", tone: "alarm" },
  UNKNOWN: { shape: "dashed", sign: "?", tone: "attention" },
};

export function RfMark({ condition, text }: { condition: RfCondition; text: string }) {
  return <Mark {...RF[condition]} text={text} />;
}

// Only a confirmation is a plain mark: without a report nothing is taken for good.
const MUTE: Record<MuteState, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  REQUESTED: { shape: "triangle", sign: "…", tone: "attention" },
  CONFIRMED: { shape: "square", sign: "✓", tone: "plain" },
  UNCONFIRMED: { shape: "octagon", sign: "!", tone: "alarm" },
  NO_REPORT: { shape: "dashed", sign: "–", tone: "attention" },
  UNKNOWN: { shape: "dashed", sign: "?", tone: "attention" },
};

export function MuteMark({ state, text }: { state: MuteState; text: string }) {
  return <Mark {...MUTE[state]} text={text} />;
}

const ORDER: Record<OrderState, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  REQUESTED: { shape: "triangle", sign: "…", tone: "attention" },
  CONFIRMED: { shape: "square", sign: "✓", tone: "plain" },
  UNCONFIRMED: { shape: "octagon", sign: "!", tone: "alarm" },
  REFUSED: { shape: "diamond", sign: "×", tone: "alarm" },
  ENDED: { shape: "dashed", sign: "–", tone: "attention" },
  UNKNOWN: { shape: "dashed", sign: "?", tone: "attention" },
};

export function OrderMark({ state, text }: { state: OrderState; text: string }) {
  return <Mark {...ORDER[state]} text={text} />;
}
