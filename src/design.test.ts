// =============================================================================
// SYNWAVE - src/design.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The shared shapes take every colour from the theme, and the menu offers each area once.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AREAS, LANGUAGE_NAMES, type Language } from "./i18n";
import { GROUP_TEXT, NAV_GROUPS } from "./navGroups";
import { THEMES } from "./theme";

const CSS = readFileSync(new URL("./design.css", import.meta.url), "utf-8");
const TOKENS = Object.keys(THEMES[0]!.tokens);

describe("the rules of the shapes", () => {
  it("name no colour of their own, only tokens of the theme", () => {
    expect(CSS.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
    expect(CSS.match(/\b(?:rgb|rgba|hsl|hsla)\(/g) ?? []).toEqual([]);
    for (const match of CSS.matchAll(/var\(--([a-z-]+)\)/g)) expect(TOKENS, `var(--${match[1]})`).toContain(match[1]);
    expect(CSS).not.toContain("data-theme");
  });
});

describe("the groups of the menu", () => {
  it("hold every area exactly once", () => {
    expect(NAV_GROUPS.flatMap((group) => group.areas).sort()).toEqual([...AREAS].sort());
  });

  it("are named in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const group of NAV_GROUPS) expect(GROUP_TEXT[language][group.id], `${language} ${group.id}`).toBeTruthy();
    }
  });
});
