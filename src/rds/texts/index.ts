// =============================================================================
// SYNWAVE - src/rds/texts/index.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the RDS editor by area, in the eight languages of Studio. A row
// with a missing language is a type error.
import type { Language } from "../../i18n";
import { EDITOR } from "./editor";
import { SOURCES } from "./sources";
import { TIMETABLE } from "./timetable";

export const ORDER = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"] as const;
export type Row = [string, string, string, string, string, string, string, string];

export const ROWS = { ...EDITOR, ...TIMETABLE, ...SOURCES };
export type EditorKey = keyof typeof ROWS;
export type EditorTexts = Record<EditorKey, string>;

export function editorTexts(language: Language): EditorTexts {
  const column = ORDER.indexOf(language);
  return Object.fromEntries(Object.entries(ROWS).map(([key, row]) => [key, (row as Row)[column]])) as EditorTexts;
}
