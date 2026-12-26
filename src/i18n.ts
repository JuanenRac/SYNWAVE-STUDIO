// =============================================================================
// SYNWAVE - src/i18n.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { de } from "./locales/de";
import { en, type Key, type Texts } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { it } from "./locales/it";
import { ja } from "./locales/ja";
import { pt } from "./locales/pt";
import { zh } from "./locales/zh";

export type { Key, Texts };

export const AREAS = ["dashboard", "outputs", "broadcast", "fm", "dab", "processor", "grid", "programme", "rds", "profiles", "validation", "rf", "analyzer", "pa", "sync", "power", "network", "nodes", "alarms", "continuity", "recorder", "settings", "maintenance", "security", "help", "about"] as const;
export type Area = (typeof AREAS)[number];

export const LANGUAGE_NAMES = {
  en: "English",
  es: "Español",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  ja: "日本語",
  zh: "简体中文",
  pt: "Português",
} as const;

export type Language = keyof typeof LANGUAGE_NAMES;

export const TEXT: Record<Language, Texts> = { en, es, de, fr, it, ja, zh, pt };

const LANGUAGE_KEY = "synwave.studio.language";

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(LANGUAGE_NAMES, value);
}

/** The language of the browser when Studio has it, otherwise English. */
function browserLanguage(): Language {
  const short = globalThis.navigator?.language?.slice(0, 2).toLowerCase();
  return isLanguage(short) ? short : "en";
}

/** The language chosen before; on a first visit, the one of the browser. */
export function savedLanguage(): Language {
  try {
    const stored = globalThis.localStorage?.getItem(LANGUAGE_KEY);
    return isLanguage(stored) ? stored : browserLanguage();
  } catch {
    return browserLanguage();
  }
}

export function saveLanguage(language: Language): void {
  try {
    globalThis.localStorage?.setItem(LANGUAGE_KEY, language);
  } catch {
    // The choice then lasts for this page only.
  }
}

/** The text of a code of the server (state, quality, severity…); the code itself when there is none. */
export function label(texts: object, prefix: string, code: string): string {
  return (texts as Record<string, string>)[`${prefix}_${code}`] ?? code;
}
