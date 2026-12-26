// =============================================================================
// SYNWAVE - src/views/snapshotParts.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the FM and DAB panels share. A figure that is missing is a dash, never a
// zero, and whatever does not say it comes from hardware is marked as simulated.
import type { ReactNode } from "react";
import type { BroadcastTexts } from "../broadcastText";
import type { Quality } from "../api/types";
import { label, type Texts } from "../i18n";
import { Mark, QualityMark } from "./Marks";

export const MISSING = "—";

/** The writer of the figures of one snapshot: without figures to believe, every one is missing. */
export function writer(own: BroadcastTexts, believed: boolean) {
  return (value: number | string | boolean | null | undefined, unit = "") => {
    if (!believed || value === null || value === undefined || value === "") return MISSING;
    if (typeof value === "boolean") return value ? own.yes : own.no;
    return unit === "" ? String(value) : `${value} ${unit}`;
  };
}

export function Facts({ rows, name }: { rows: [string, ReactNode][]; name: string }) {
  return (
    <dl className="facts" data-facts={name}>
      {rows.map(([term, value], index) => (
        <div key={index} data-missing={value === MISSING || undefined}><dt>{term}</dt><dd data-field={index}>{value}</dd></div>
      ))}
    </dl>
  );
}

export function SnapshotHead({ text, title, quality, origin }: { text: Texts; title: string; quality: Quality; origin: string | undefined }) {
  return (
    <p className="row">
      <strong>{title}</strong>
      <QualityMark quality={quality} text={label(text, "q", quality)} />
      {origin !== "HARDWARE" && <span data-testid="simulated"><Mark shape="triangle" sign="!" tone="attention" text={text.simulatedReading} /></span>}
    </p>
  );
}

/** A level in dBFS as a meter and its figure; no meter without a figure. */
export function Level({ name, value, written }: { name: string; value: number | null; written: string }) {
  return (
    <div className="level">
      <span>{name}</span>
      {value !== null && written !== MISSING && <meter min={-60} max={0} value={value} aria-label={name} />}
      <span data-testid="level-value">{written}</span>
    </div>
  );
}

export function Problem({ own, problem, old, text }: { own: BroadcastTexts; problem: "tooOld" | "failed" | null; old: boolean; text: Texts }) {
  return (
    <>
      {problem !== null && <p role="alert" className="problem">{own[problem]}</p>}
      {old && <p role="alert" className="problem">{text.notFresh}</p>}
    </>
  );
}
