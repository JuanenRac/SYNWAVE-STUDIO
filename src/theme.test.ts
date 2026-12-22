// =============================================================================
// SYNWAVE - src/theme.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The colours of SYNWAVE are white, silver, red and black. The tokens of src/themes.css are checked for the palette
// and for contrast (WCAG 2.x), reading the file itself so a change of colour cannot slip past.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const CSS = readFileSync(new URL("./themes.css", import.meta.url), "utf-8");
const ROOT_BLOCK = /:root\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? "";
const TOKENS = Object.fromEntries(
  [...ROOT_BLOCK.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((match) => [match[1], match[2]!.toLowerCase()]),
) as Record<string, string>;

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const unit = value / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

function hue(hex: string): { hue: number; saturation: number; chroma: number } {
  const [r, g, b] = channels(hex).map((value) => value / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return { hue: 0, saturation: 0, chroma: 0 };
  let angle = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  angle = (angle * 60 + 360) % 360;
  return { hue: angle, saturation: delta / (1 - Math.abs(max + min - 1)), chroma: delta };
}

describe("the contrast helper", () => {
  it("gives the reference values of WCAG", () => {
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21, 5);
    expect(contrast("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });
});

describe("the colour tokens", () => {
  it("are the eight of the palette and nothing else", () => {
    expect(Object.keys(TOKENS).sort()).toEqual(["black", "red", "red-bright", "silver", "silver-dark", "silver-light", "surface", "white"]);
  });

  it("are white, silver, red and black: neutral greys, or red", () => {
    for (const [name, value] of Object.entries(TOKENS)) {
      const { hue: angle, saturation, chroma } = hue(value);
      const red = saturation > 0.5 && (angle <= 355 && angle >= 340 || angle <= 10);
      // Silver is a cool grey: a little blue is allowed, but never a colour of its own.
      const neutral = chroma < 0.1;
      expect(red || neutral, `${name} ${value} is neither a grey nor a red`).toBe(true);
    }
    expect(TOKENS.red).toBeDefined();
    expect(hue(TOKENS.red!).saturation).toBeGreaterThan(0.5);
    expect(hue(TOKENS["red-bright"]!).saturation).toBeGreaterThan(0.5);
  });

  it("order the greys from black to white", () => {
    const order = ["black", "surface", "silver-dark", "silver", "silver-light", "white"].map((name) => luminance(TOKENS[name]!));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(new Set(order).size).toBe(order.length);
  });

  it("keep every colour of the style sheet inside the tokens", () => {
    const outside = CSS.replace(ROOT_BLOCK, "");
    expect(outside.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
    expect(outside.match(/\b(?:rgb|rgba|hsl|hsla)\(/g) ?? []).toEqual([]);
    const used = new Set([...outside.matchAll(/var\(--([a-z-]+)\)/g)].map((match) => match[1]));
    for (const name of used) expect(Object.keys(TOKENS), `var(--${name}) is not a token`).toContain(name);
  });

  it("read as text on the black page and on the cards (4.5:1)", () => {
    for (const ground of ["black", "surface"]) {
      for (const ink of ["white", "silver-light", "silver", "red-bright"]) {
        expect(contrast(TOKENS[ink]!, TOKENS[ground]!), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("show the lines and the alarm shape against their ground (3:1)", () => {
    for (const ground of ["black", "surface"]) {
      expect(contrast(TOKENS["silver-dark"]!, TOKENS[ground]!), `silver-dark on ${ground}`).toBeGreaterThanOrEqual(3);
      expect(contrast(TOKENS["red-bright"]!, TOKENS[ground]!), `red-bright on ${ground}`).toBeGreaterThanOrEqual(3);
    }
    // The alarm mark is red with a white outline: the outline carries the shape.
    expect(contrast(TOKENS.white!, TOKENS.red!)).toBeGreaterThanOrEqual(3);
  });

  it("tell the brand red from the red of an alarm without relying on colour alone", () => {
    expect(contrast(TOKENS["red-bright"]!, TOKENS.red!)).toBeGreaterThan(1.2);
    // Alarms and the RF condition always carry a shape or words: the style sheet has a pattern for them.
    expect(CSS).toMatch(/\.mark-alarm[^{]*\{[^}]*font-weight:\s*700/);
    expect(CSS).toMatch(/\.card\[data-old="true"\][^{]*\{[^}]*dashed/);
  });

  it("keep a visible focus ring and a disabled style that is not only a colour", () => {
    expect(CSS).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--white\)/);
    expect(CSS).toMatch(/button:disabled\s*\{[^}]*dashed/);
  });
});
