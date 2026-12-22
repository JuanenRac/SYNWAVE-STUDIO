// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/themeChoice.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The choice of theme: picked in the header, set on the page, kept in the browser, and following the system on request.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { LANGUAGE_NAMES, TEXT, type Language } from "./i18n";
import { AUTO_THEME, applyTheme, resolveTheme, saveTheme, savedTheme, THEME_KEY, THEMES } from "./theme";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

const picker = () => host.querySelector<HTMLSelectElement>('select[name="theme"]')!;
const choose = (value: string) => act(() => {
  picker().value = value;
  picker().dispatchEvent(new Event("change", { bubbles: true }));
});
const shown = () => document.documentElement.dataset.theme;

/** A system whose light or dark setting the test moves by hand. */
function system(dark: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: dark,
    addEventListener: (_: string, listener: () => void) => void listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => void listeners.delete(listener),
  };
  vi.stubGlobal("matchMedia", () => query);
  return {
    listeners,
    turn(next: boolean) {
      query.matches = next;
      for (const listener of listeners) listener();
    },
  };
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe("the theme picker", () => {
  it("offers every theme of the catalogue and following the system, in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      act(() => root.render(<App key={language} initial={language} />));
      const options = [...picker().options];
      expect(options.map((option) => option.value)).toEqual([AUTO_THEME, ...["dark", "light", "contrast"].flatMap((group) => THEMES.filter((theme) => theme.group === group).map((theme) => theme.id))]);
      expect(options.every((option) => option.text.length > 0 && !option.text.startsWith("theme"))).toBe(true);
      expect(picker().parentElement!.textContent).toContain(TEXT[language].theme);
    }
  });

  it("starts in the main theme, sets the chosen one and keeps it", () => {
    act(() => root.render(<App />));
    expect(shown()).toBe("synwave");
    choose("contrast-light");
    expect(shown()).toBe("contrast-light");
    expect(localStorage.getItem(THEME_KEY)).toBe("contrast-light");
    act(() => root.unmount());
    root = createRoot(host);
    act(() => root.render(<App />));
    expect(picker().value).toBe("contrast-light");
  });

  it("follows the system while asked to, and stops listening when another theme is picked", () => {
    const device = system(false);
    act(() => root.render(<App />));
    choose(AUTO_THEME);
    expect(shown()).toBe("synwave-light");
    act(() => device.turn(true));
    expect(shown()).toBe("synwave");
    choose("ocean");
    expect(device.listeners.size).toBe(0);
    act(() => device.turn(false));
    expect(shown()).toBe("ocean");
  });
});

describe("the stored choice", () => {
  it("falls back to the main theme when it is unknown or the storage fails", () => {
    localStorage.setItem(THEME_KEY, "no-such-theme");
    expect(savedTheme()).toBe("synwave");
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("refused"); }, setItem: () => { throw new Error("refused"); } });
    expect(savedTheme()).toBe("synwave");
    expect(() => saveTheme("ocean")).not.toThrow();
  });

  it("takes a system that says nothing as dark, and an unknown theme as the main one", () => {
    vi.stubGlobal("matchMedia", undefined);
    applyTheme(AUTO_THEME);
    expect(shown()).toBe("synwave");
    expect(resolveTheme("gone", false).id).toBe("synwave");
  });

  it("colours the bar of the browser like the page", () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.append(meta);
    applyTheme("synwave-light");
    expect(meta.content).toBe("#ffffff");
    meta.remove();
  });
});
