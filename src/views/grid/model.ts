// =============================================================================
// SYNWAVE - src/views/grid/model.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The grid as it is drawn: the blocks of each column of the week, side by side
// where they overlap, and the column a date takes. The server holds every rule.
import type { GridChanges, GridData, GridSlot } from "../../api/types";
import type { Has } from "../../profile";
import { minutesOf } from "../WeekTimeline";

/** 1 (Monday) to 7 (Sunday), 8 for holidays. */
export const COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const HOLIDAY_COLUMN = 8;

export interface Block {
  slot: GridSlot;
  from: number;
  to: number;
  /** The part after midnight of a slot that started the day before. */
  continued: boolean;
  lane: number;
  lanes: number;
}

/** The blocks of one column. A slot past midnight goes on in the next day of the week; after a holiday, nothing is known. */
export function blocksOf(week: GridSlot[], column: number): Block[] {
  const before = column === HOLIDAY_COLUMN ? null : column === 1 ? 7 : column - 1;
  const parts: Omit<Block, "lane" | "lanes">[] = [];
  for (const slot of week) {
    const from = minutesOf(slot.start);
    const to = minutesOf(slot.end);
    if (from === null || to === null) continue;
    const wraps = to <= from;
    if (slot.days.includes(column)) parts.push({ slot, from, to: wraps ? 1440 : to, continued: false });
    if (wraps && to > 0 && before !== null && slot.days.includes(before)) parts.push({ slot, from: 0, to, continued: true });
  }
  parts.sort((a, b) => a.from - b.from || b.slot.priority - a.slot.priority);
  // Each run of blocks that touch one another shares its own number of lanes.
  const out: Block[] = [];
  let group: Block[] = [];
  let ends: number[] = [];
  const close = () => {
    for (const block of group) block.lanes = ends.length;
    out.push(...group);
    group = [];
    ends = [];
  };
  for (const part of parts) {
    if (ends.length > 0 && ends.every((end) => end <= part.from)) close();
    let lane = ends.findIndex((end) => end <= part.from);
    if (lane < 0) lane = ends.length;
    ends[lane] = part.to;
    group.push({ ...part, lane, lanes: 1 });
  }
  close();
  return out;
}

/** The weekday (1 Monday) of "YYYY-MM-DD". */
export const weekdayOf = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;

/** A date of one year goes before a yearly one. */
export const holidayOn = (grid: GridData, date: string) =>
  grid.holidays.find((item) => item.date === date) ?? grid.holidays.find((item) => item.date === date.slice(5));

export const columnOf = (grid: GridData, date: string): number => holidayOn(grid, date)?.as ?? weekdayOf(date);

export const addDays = (date: string, days: number): string => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export type Kind = "programme" | "rds" | "level" | "mixed";

export function kindOf(changes: GridChanges): Kind {
  const kinds = new Set(Object.keys(changes).map((key) => (key === "level_db" ? "level" : key.startsWith("rds_") ? "rds" : "programme")));
  return kinds.size === 1 ? ([...kinds][0] as Kind) : "mixed";
}

const FIELD_FEATURES: Partial<Record<keyof GridChanges, string>> = { radiotext: "rds", rds_preset: "rds", rds_ps: "rds", rds_radiotext: "rds", dls: "dab" };

/** Whether the profile of the unit shows a field. What is hidden stays in the grid as it was. */
export const shows = (has: Has, field: keyof GridChanges): boolean => has(FIELD_FEATURES[field]);

/** The field with a value, or without it when the value is empty. */
export function withField<K extends keyof GridChanges>(changes: GridChanges, field: K, value: GridChanges[K] | undefined): GridChanges {
  const next = { ...changes };
  if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) delete next[field];
  else next[field] = value;
  return next;
}
