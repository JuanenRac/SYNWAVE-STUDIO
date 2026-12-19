// =============================================================================
// SYNWAVE - src/App.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { AREAS, LANGUAGE_NAMES, TEXT, type Language } from "./i18n";

describe("Studio shell", () => {
  it("has the thirteen areas in every language", () => {
    expect(AREAS).toHaveLength(13);
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(TEXT[language])).toEqual(Object.keys(TEXT.en));
      expect(Object.values(TEXT[language]).every((value) => value.length > 0)).toBe(true);
    }
  });

  it("says that it is not connected", () => {
    const markup = renderToStaticMarkup(<App initial="es" />);
    expect(markup).toContain(TEXT.es.offline);
    expect(markup).toContain(TEXT.es.dashboard);
  });
});
