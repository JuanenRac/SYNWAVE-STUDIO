// =============================================================================
// SYNWAVE - src/dabLanguages.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The languages of ETSI TS 101 756: every code, named in the eight screen languages and searchable.
import { describe, expect, it } from "vitest";
import { hexCode, LANGUAGE_CODES, languageChoices, languageCodeName } from "./dabLanguages";
import { LANGUAGE_NAMES, type Language } from "./i18n";

const screens = Object.keys(LANGUAGE_NAMES) as Language[];

describe("the language codes", () => {
  it("has the European codes 00 to 2B, the background sound and 45 to 7F, once each", () => {
    const expected = [...Array.from({ length: 0x2c }, (_, at) => at), 0x40, ...Array.from({ length: 0x7f - 0x45 + 1 }, (_, at) => 0x45 + at)];
    expect(LANGUAGE_CODES.map(([code]) => code)).toEqual(expected);
  });

  it("keeps the numbers of the standard", () => {
    const english = new Map(LANGUAGE_CODES.map(([code, , name]) => [code, name]));
    expect([0x08, 0x09, 0x0a, 0x0f, 0x15, 0x21, 0x56, 0x69, 0x75, 0x7f].map((code) => english.get(code)))
      .toEqual(["German", "English", "Spanish", "French", "Italian", "Portuguese", "Russian", "Japanese", "Chinese", "Amharic"]);
  });

  it("names every code in each screen language", () => {
    for (const screen of screens) {
      const list = languageChoices(screen);
      expect(list).toHaveLength(LANGUAGE_CODES.length);
      expect(list[0]!.code).toBe(0);
      expect(list.every((item) => item.name.trim() !== "")).toBe(true);
    }
    expect(languageCodeName(0x41, "en")).toBe("Reserved code");
    expect(hexCode(10)).toBe("0A");
  });

  it("finds by name, with or without accents, by the English name and by the code", () => {
    expect(languageChoices("es", "espanol").map((item) => item.code)).toContain(0x0a);
    expect(languageChoices("es", "spanish").map((item) => item.code)).toContain(0x0a);
    expect(languageChoices("en", "7e").map((item) => item.code)).toEqual([0x7e]);
    expect(languageChoices("en", "no such language")).toEqual([]);
  });
});
