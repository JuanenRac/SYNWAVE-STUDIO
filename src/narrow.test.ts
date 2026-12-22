// =============================================================================
// SYNWAVE - src/narrow.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The test environment has no layout, so the rules that keep the telemetry table inside a narrow screen are read from
// the style sheet: without any one of them the last column can be pushed out of a 390 px wide page.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const CSS = readFileSync(new URL("./themes.css", import.meta.url), "utf-8");
const NARROW = [...CSS.matchAll(/@media \(max-width: 40rem\) \{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map((match) => match[1]).join(" ");

describe("the telemetry table on a narrow screen", () => {
  it("lets the page column shrink below the width of its content", () => {
    expect(NARROW).toMatch(/\.shell \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  });

  it("is no wider than the page", () => {
    expect(NARROW).toMatch(/(^|\s)table \{[^}]*width: 100%/);
  });

  it("breaks long metric names instead of growing, and keeps the age on one line", () => {
    expect(NARROW).toMatch(/td code \{[^}]*overflow-wrap: anywhere/);
    expect(NARROW).toMatch(/td:last-child \{[^}]*white-space: nowrap/);
  });
});
