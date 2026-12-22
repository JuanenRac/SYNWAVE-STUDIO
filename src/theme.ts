// =============================================================================
// SYNWAVE - src/theme.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The choice of theme. The colours are tokens of src/themes.css, one block per theme of the catalogue (themes.json);
// here the choice is kept in this browser and set on the page. "auto" follows the light or dark setting of the system.
import { useEffect, useState } from "react";
import catalogue from "./themes.json";

export type ThemeGroup = "dark" | "light" | "contrast";
export interface Theme {
  id: string;
  group: ThemeGroup;
  tokens: Record<string, string>;
}

export const THEMES = catalogue.themes as unknown as Theme[];
export const GROUPS: ThemeGroup[] = ["dark", "light", "contrast"];
export const DEFAULT_THEME = catalogue.default;
export const AUTO_THEME = "auto";
export const THEME_KEY = "synwave.studio.theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export function isThemeChoice(value: unknown): value is string {
  return value === AUTO_THEME || THEMES.some((theme) => theme.id === value);
}

export function savedTheme(): string {
  try {
    const stored = globalThis.localStorage?.getItem(THEME_KEY);
    return isThemeChoice(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveTheme(choice: string): void {
  try {
    globalThis.localStorage?.setItem(THEME_KEY, choice);
  } catch {
    // The choice then lasts for this page only.
  }
}

/** The theme to draw for a choice. A system that says nothing is taken as dark, like the main theme. */
export function resolveTheme(choice: string, systemDark: boolean): Theme {
  const id = choice !== AUTO_THEME ? choice : systemDark ? DEFAULT_THEME : `${DEFAULT_THEME}-light`;
  return THEMES.find((theme) => theme.id === id) ?? THEMES.find((theme) => theme.id === DEFAULT_THEME)!;
}

const systemQuery = (): MediaQueryList | undefined => globalThis.matchMedia?.(DARK_QUERY);

export function applyTheme(choice: string, page: Document = document): void {
  const theme = resolveTheme(choice, systemQuery()?.matches ?? true);
  page.documentElement.dataset.theme = theme.id;
  page.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.tokens.bg!);
}

/** The chosen theme, set on the page and kept; while it follows the system, a change there is followed at once. */
export function useTheme(): [string, (choice: string) => void] {
  const [choice, setChoice] = useState(savedTheme);
  useEffect(() => {
    applyTheme(choice);
    if (choice !== AUTO_THEME) return;
    const query = systemQuery();
    const follow = () => applyTheme(choice);
    query?.addEventListener("change", follow);
    return () => query?.removeEventListener("change", follow);
  }, [choice]);
  const choose = (next: string) => {
    setChoice(next);
    saveTheme(next);
  };
  return [choice, choose];
}
