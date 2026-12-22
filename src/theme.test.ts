// =============================================================================
// SYNWAVE - src/theme.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The colours of SYNWAVE are white, silver, red and black, and the main theme is made of them. There are more themes,
// each one a block of tokens of src/themes.css. Every block is checked for contrast (WCAG 2.x), reading the files
// themselves so a change of colour cannot slip past, and no theme may change anything but colour.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, GROUPS, THEMES } from "./theme";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf-8").replace(/\r\n/g, "\n");
const CSS = read("./themes.css");
const BANNER = read("../images/SYNWAVE_BANNER.svg").toLowerCase();

const BLOCK = /^:root(?:\[data-theme="([a-z-]+)"\])? \{([^}]*)\}$/gm;
const BLOCKS = [...CSS.matchAll(BLOCK)].map((match) => {
  const body = match[2]!;
  return {
    id: match[1] ?? DEFAULT_THEME,
    body,
    scheme: /color-scheme: (light|dark);/.exec(body)?.[1],
    tokens: Object.fromEntries([...body.matchAll(/--([a-z-]+): (#[0-9a-f]{6});/g)].map((token) => [token[1]!, token[2]!])) as Record<string, string>,
  };
});
const RULES = CSS.replace(BLOCK, "");

const NAMES = ["accent", "alarm", "alarm-fill", "bg", "line", "muted", "on-accent", "on-alarm", "strong", "surface", "text"];
/** The themes made of the brand colours only. */
const BRAND = ["synwave", "synwave-light", "silver", "silver-light", "crimson", "crimson-light"];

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

function hue(hex: string): { hue: number; chroma: number } {
  const [r, g, b] = channels(hex).map((value) => value / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta === 0) return { hue: 0, chroma: 0 };
  const angle = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { hue: (angle * 60 + 360) % 360, chroma: delta };
}

const isRed = (hex: string) => {
  const { hue: angle, chroma } = hue(hex);
  return chroma > 0.3 && (angle >= 335 || angle <= 15);
};

describe("the contrast helper", () => {
  it("gives the reference values of WCAG", () => {
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21, 5);
    expect(contrast("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });
});

describe("the catalogue of themes", () => {
  it("has one block of the style sheet for each theme, with the same colours", () => {
    expect(BLOCKS.map((block) => block.id)).toEqual(THEMES.map((theme) => theme.id));
    for (const theme of THEMES) expect(BLOCKS.find((block) => block.id === theme.id)!.tokens, theme.id).toEqual(theme.tokens);
  });

  it("has many themes: dark ones, light ones and high contrast, without repeats", () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(16);
    expect(new Set(THEMES.map((theme) => theme.id)).size).toBe(THEMES.length);
    expect(new Set(THEMES.map((theme) => JSON.stringify(theme.tokens))).size).toBe(THEMES.length);
    for (const group of GROUPS) expect(THEMES.filter((theme) => theme.group === group).length, group).toBeGreaterThanOrEqual(2);
    expect(DEFAULT_THEME).toBe("synwave");
  });

  it("keeps the main theme on the colours of the banner", () => {
    const main = BLOCKS[0]!.tokens;
    expect(main).toEqual({
      bg: "#0b0b0d", surface: "#16171a", line: "#5e656e", muted: "#9ba1a8", text: "#d8dde4", strong: "#ffffff",
      accent: "#d90429", "on-accent": "#ffffff", alarm: "#ff2a3c", "alarm-fill": "#d90429", "on-alarm": "#ffffff",
    });
    for (const [name, value] of Object.entries(main)) expect(BANNER, `${name} ${value} is not in the banner`).toContain(value);
  });

  it("keeps the brand themes to greys and reds", () => {
    for (const id of BRAND) {
      for (const [name, value] of Object.entries(BLOCKS.find((block) => block.id === id)!.tokens)) {
        const { hue: angle, chroma } = hue(value);
        // Silver is a cool grey: a little blue is allowed, but never a colour of its own.
        expect(chroma < 0.1 || angle >= 335 || angle <= 15, `${id} ${name} ${value} is neither a grey nor a red`).toBe(true);
      }
    }
  });

  it("keeps the alarm red in every theme", () => {
    for (const block of BLOCKS) {
      expect(isRed(block.tokens.alarm!), `${block.id} alarm`).toBe(true);
      expect(isRed(block.tokens["alarm-fill"]!), `${block.id} alarm-fill`).toBe(true);
    }
  });
});

describe("each theme", () => {
  for (const { id, body, scheme, tokens } of BLOCKS) {
    describe(id, () => {
      it("sets all the tokens and nothing else", () => {
        expect(Object.keys(tokens).sort()).toEqual(NAMES);
        expect(body.replace(/--[a-z-]+: #[0-9a-f]{6};|color-scheme: (light|dark);/g, "").trim()).toBe("");
        expect(scheme).toBe(luminance(tokens.bg!) > 0.5 ? "light" : "dark");
      });

      it("reads as text on the page and on the cards (4.5:1)", () => {
        for (const ground of ["bg", "surface"]) {
          for (const ink of ["strong", "text", "muted", "alarm"]) {
            expect(contrast(tokens[ink]!, tokens[ground]!), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
          }
        }
        expect(contrast(tokens["on-accent"]!, tokens.accent!), "on-accent").toBeGreaterThanOrEqual(4.5);
        expect(contrast(tokens["on-alarm"]!, tokens["alarm-fill"]!), "the sign inside the alarm mark").toBeGreaterThanOrEqual(4.5);
      });

      it("shows the lines and the alarm shape against their ground (3:1)", () => {
        for (const ground of ["bg", "surface"]) {
          for (const line of ["line", "accent", "alarm"]) {
            expect(contrast(tokens[line]!, tokens[ground]!), `${line} on ${ground}`).toBeGreaterThanOrEqual(3);
          }
        }
        // The alarm mark is red with an outline: on a dark page the outline carries the shape, on a light one the red does.
        const edge = scheme === "dark" ? tokens.strong! : tokens.bg!;
        expect(contrast(edge, tokens["alarm-fill"]!)).toBeGreaterThanOrEqual(3);
      });

      it("steps from the page to the strongest text", () => {
        const order = ["bg", "surface", "line", "muted", "text", "strong"].map((name) => luminance(tokens[name]!));
        expect([...order].sort((a, b) => (scheme === "dark" ? a - b : b - a))).toEqual(order);
        expect(new Set(order).size).toBe(order.length);
      });
    });
  }
});

describe("the rules shared by every theme", () => {
  it("keep every colour inside the tokens", () => {
    expect(RULES.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
    expect(RULES.match(/\b(?:rgb|rgba|hsl|hsla)\(/g) ?? []).toEqual([]);
    for (const match of RULES.matchAll(/var\(--([a-z-]+)\)/g)) expect(NAMES, `var(--${match[1]}) is not a token`).toContain(match[1]);
  });

  it("do not depend on the theme, so states look the same in all of them", () => {
    expect(RULES).not.toContain("data-theme");
  });

  it("tell alarms and old data by weight and pattern, not by colour alone", () => {
    expect(RULES).toMatch(/\.mark-alarm \{[^}]*font-weight: 700/);
    expect(RULES).toMatch(/\.card\[data-old="true"\][^{]*\{[^}]*dashed/);
    expect(RULES).toMatch(/\.card\[data-condition="ACTIVE"\][^{]*\{[^}]*border: 2px/);
  });

  it("keep a visible focus ring and a disabled style that is not only a colour", () => {
    expect(RULES).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--strong\)/);
    expect(RULES).toMatch(/button:disabled\s*\{[^}]*dashed/);
  });
});
