// =============================================================================
// SYNWAVE - src/views/visual/visual.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The drawn parts of the screens: a block opens its figures, a ring invents no
// figure, an explanation starts folded and a table cell knows its column.
// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { LANGUAGE_NAMES, type Language } from "../../i18n";
import { VISUAL_TEXT } from "../../visualText";
import { ChainDiagram, type ChainNode } from "./ChainDiagram";
import { Intro } from "./Intro";
import { labelCells } from "./labelTables";
import { Ring } from "./Ring";
import { Steps } from "./Steps";
import { SimulationScope } from "../Simulated";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  host?.remove();
});

async function draw(node: ReactNode): Promise<HTMLElement> {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}

const nodes: ChainNode[] = [
  { id: "source", glyph: "processing", name: "Source", figure: "tone", state: "ok", rows: [["Level", "-12 dBFS"]] },
  { id: "rds", glyph: "rds", name: "RDS", figure: "—", state: "off", rows: [["Name", "—"]] },
];

describe("chain diagram", () => {
  it("opens the figures of a block and closes them again", async () => {
    const page = await draw(<SimulationScope language="en"><ChainDiagram language="en" title="Chain" nodes={nodes} simulated /></SimulationScope>);
    const block = page.querySelector<HTMLButtonElement>('[data-block="source"]')!;
    expect(block.getAttribute("aria-expanded")).toBe("false");
    expect(page.querySelector("[data-detail]")).toBeNull();
    await act(async () => block.click());
    expect(block.getAttribute("aria-expanded")).toBe("true");
    expect(page.querySelector('[data-detail="source"]')!.textContent).toContain("-12 dBFS");
    await act(async () => block.click());
    expect(page.querySelector("[data-detail]")).toBeNull();
    expect(page.querySelectorAll('[data-testid="simulation-notice"]')).toHaveLength(1);
  });

  it("tells the state of a block with a word and not only a colour", async () => {
    const page = await draw(<ChainDiagram language="en" title="Chain" nodes={nodes} />);
    expect(page.querySelector('[data-block="source"]')!.textContent).toContain(VISUAL_TEXT.en.ok);
    expect(page.querySelector('[data-block="rds"]')!.textContent).toContain(VISUAL_TEXT.en.off);
  });
});

describe("ring, steps and intro", () => {
  it("draws no arc for a figure that was not read", async () => {
    const page = await draw(<Ring share={null} figure="—" label="Memory" />);
    expect(page.querySelector(".ring-part")).toBeNull();
    expect(page.querySelector("svg")!.getAttribute("aria-label")).toBe("Memory");
  });

  it("marks only the step the unit is at", async () => {
    const steps = [{ id: "a", glyph: "info" as const, name: "A" }, { id: "b", glyph: "info" as const, name: "B" }];
    const page = await draw(<Steps label="Order" steps={steps} at="b" />);
    expect([...page.querySelectorAll('[aria-current="step"]')].map((step) => step.getAttribute("data-step-id"))).toEqual(["b"]);
  });

  it("keeps an explanation folded, in the language of the page", async () => {
    const page = await draw(<Intro language="es">Explicacion</Intro>);
    const fold = page.querySelector("details")!;
    expect(fold.open).toBe(false);
    expect(fold.querySelector("summary")!.textContent).toContain(VISUAL_TEXT.es.about);
    expect(fold.textContent).toContain("Explicacion");
  });
});

describe("tables as cards", () => {
  it("writes the head of its column on every cell", () => {
    const table = document.createElement("div");
    table.innerHTML = "<table><thead><tr><th>Key</th><th>Value</th></tr></thead><tbody><tr><td>a</td><td>1</td></tr></tbody></table>";
    labelCells(table);
    expect([...table.querySelectorAll("td")].map((cell) => cell.getAttribute("data-label"))).toEqual(["Key", "Value"]);
  });
});

describe("words of the drawings", () => {
  it("has every word in the eight languages", () => {
    const languages = Object.keys(LANGUAGE_NAMES) as Language[];
    expect(languages).toHaveLength(8);
    const keys = Object.keys(VISUAL_TEXT.en).sort();
    for (const language of languages) {
      expect(Object.keys(VISUAL_TEXT[language]).sort(), language).toEqual(keys);
      for (const word of Object.values(VISUAL_TEXT[language])) expect(String(word).length, language).toBeGreaterThan(0);
    }
  });
});
