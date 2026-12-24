// =============================================================================
// SYNWAVE - src/settingsForm.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the settings area makes of the catalog, without React: keys, the search
// and the values of a change. The server checks every change again.
import type { Settings, SettingSpec, SettingsCatalog, SettingsView } from "./api/types";

/** Most settings one change may carry. */
export const CHANGES_MAX = 64;

/** What was typed, by key, only for what differs from the value in force. */
export type Draft = Record<string, string>;

export const keyOf = (spec: SettingSpec, channel: number) => (spec.instance === null ? spec.id : spec.id.replace(`{${spec.instance.dimension}}`, String(channel)));

export const alarmKey = (quantity: string, field: string) => `alarm.${quantity}.${field}`;

/** The value in force as it stands in a field; empty when none is written. */
export const writtenValue = (view: SettingsView, key: string) => (view.values[key] === undefined ? "" : String(view.values[key]));

export function edit(draft: Draft, view: SettingsView, key: string, value: string): Draft {
  const next = { ...draft };
  if (value === writtenValue(view, key)) delete next[key];
  else next[key] = value;
  return next;
}

/** The settings that match every word of the search, in any of their names, their key or their group. */
export function searchSettings(catalog: SettingsCatalog, search: string, language: string): SettingSpec[] {
  const words = search.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return catalog.settings.filter((spec) => {
    const group = catalog.groups[spec.group];
    const found = [spec.id, spec.names[language], spec.names.en, group?.[language], group?.en].join(" ").toLocaleLowerCase();
    return words.every((word) => found.includes(word));
  });
}

/** The draft with the types of the catalog; null when a number is not one. An alarm limit is a number. */
export function changesOf(catalog: SettingsCatalog, draft: Draft): Settings | null {
  const specs = new Map(catalog.settings.flatMap((spec) =>
    Array.from({ length: spec.instance?.max ?? 1 }, (_item, index) => [keyOf(spec, index + 1), spec] as const)));
  const changes: Settings = {};
  for (const [key, text] of Object.entries(draft)) {
    const spec = specs.get(key);
    const type = spec?.type ?? "number";
    if (type === "string") changes[key] = text;
    else if (type === "boolean") changes[key] = text === "true";
    else if (type === "enum") changes[key] = spec!.values!.find((value) => String(value) === text) ?? text;
    else {
      const number = Number(text.trim().replace(",", "."));
      if (text.trim() === "" || !Number.isFinite(number)) return null;
      changes[key] = number;
    }
  }
  return changes;
}
