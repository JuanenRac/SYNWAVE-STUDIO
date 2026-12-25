// =============================================================================
// SYNWAVE - src/secrets.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// No field hides what is typed without an eye: only SecretInput makes one.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL(".", import.meta.url);
const sources = readdirSync(root, { recursive: true, encoding: "utf-8" })
  .map((name) => name.replaceAll("\\", "/"))
  .filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) && name !== "views/SecretInput.tsx");

/** An input type, written as an attribute or as a property, that hides what is typed. */
const HIDDEN = /\btype\s*(?:=(?!=)|:)\s*\{?[^\n;,}>]*["']password["']/;

describe("secret fields", () => {
  it("finds the sources it reads", () => {
    expect(sources.length).toBeGreaterThan(50);
    expect(HIDDEN.test('<input type="password" />')).toBe(true);
    expect(HIDDEN.test('<input type={seen ? "text" : "password"} />')).toBe(true);
  });

  it("are all made by SecretInput, with its eye", () => {
    const found = sources.filter((name) => HIDDEN.test(readFileSync(new URL(name, root), "utf-8")));
    expect(found).toEqual([]);
  });
});
