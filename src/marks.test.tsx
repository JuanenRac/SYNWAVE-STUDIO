// =============================================================================
// SYNWAVE - src/marks.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Every state has a shape of its own, a sign and its words, so that no state is
// told by colour alone; and a few rules of the model that the views rely on.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Quality, RfCondition, Severity } from "./api/types";
import { label, TEXT } from "./i18n";
import { shownReading, TELEMETRY_STALE_MS } from "./model";
import { reading } from "./testServer";
import { QualityMark, RfMark, SeverityMark } from "./views/Marks";

const shapeOf = (html: string) => /data-shape="(\w+)"/.exec(html)?.[1];
const toneOf = (html: string) => /mark-(plain|attention|alarm)/.exec(html)?.[1];

describe("quality marks", () => {
  const expected: Record<Quality, [string, string, string]> = {
    VALID: ["circle", "✓", "plain"],
    STALE: ["dashed", "…", "attention"],
    SENSOR_FAULT: ["diamond", "×", "alarm"],
    INVALID: ["diamond", "×", "alarm"],
    UNAVAILABLE: ["dashed", "?", "attention"],
    OUT_OF_RANGE: ["triangle", "!", "attention"],
    SATURATED: ["triangle", "!", "attention"],
  };

  for (const [quality, [shape, sign, tone]] of Object.entries(expected)) {
    it(`${quality} is a ${shape} with ${sign}`, () => {
      const html = renderToStaticMarkup(<QualityMark quality={quality as Quality} text="words" />);
      expect(shapeOf(html)).toBe(shape);
      expect(html).toContain(`>${sign}</text>`);
      expect(toneOf(html)).toBe(tone);
      expect(html).toContain("<span>words</span>");
    });
  }

  it("a quality the marks do not know falls back to the attention triangle", () => {
    const html = renderToStaticMarkup(<QualityMark quality={"SOMETHING_NEW" as Quality} text="words" />);
    expect(shapeOf(html)).toBe("triangle");
    expect(toneOf(html)).toBe("attention");
  });
});

describe("shape of each state", () => {
  it("gives every severity a different shape, and every RF condition too", () => {
    const severities: Severity[] = ["INFO", "WARNING", "ERROR", "CRITICAL"];
    const shapes = severities.map((severity) => shapeOf(renderToStaticMarkup(<SeverityMark severity={severity} text="x" />)));
    expect(new Set(shapes).size).toBe(4);
    const conditions: RfCondition[] = ["MUTED", "ACTIVE", "FAULT-MUTED", "UNKNOWN"];
    const rf = conditions.map((condition) => shapeOf(renderToStaticMarkup(<RfMark condition={condition} text="x" />)));
    expect(rf).toEqual(["square", "circle", "octagon", "dashed"]);
  });

  it("draws the dashed outline with a dash pattern and the others without", () => {
    expect(renderToStaticMarkup(<RfMark condition="UNKNOWN" text="x" />)).toContain('stroke-dasharray="3 2"');
    expect(renderToStaticMarkup(<RfMark condition="MUTED" text="x" />)).not.toContain("stroke-dasharray");
  });

  it("moves the sign down in the triangle", () => {
    expect(renderToStaticMarkup(<SeverityMark severity="WARNING" text="x" />)).toContain('y="16"');
    expect(renderToStaticMarkup(<SeverityMark severity="INFO" text="x" />)).toContain('y="14"');
  });

  it("hides the drawing from assistive technology but keeps the words", () => {
    const html = renderToStaticMarkup(<SeverityMark severity="CRITICAL" text="Critical" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("<span>Critical</span>");
  });
});

describe("rules of the model used by the views", () => {
  it("takes a reading with no sample period as one that has to arrive within the base limit", () => {
    const bare = { ...reading };
    delete bare.sample_period_ms;
    expect(shownReading(bare, TELEMETRY_STALE_MS).quality).toBe("VALID");
    expect(shownReading(bare, TELEMETRY_STALE_MS + 1).quality).toBe("STALE");
  });

  it("allows three sample periods when that is longer than the base limit", () => {
    const slow = { ...reading, sample_period_ms: 2000 };
    expect(shownReading(slow, 6000).quality).toBe("VALID");
    expect(shownReading(slow, 6001).quality).toBe("STALE");
  });
});

describe("label", () => {
  it("returns the text of a known code and the code itself for an unknown one", () => {
    expect(label(TEXT.en, "q", "SATURATED")).toBe("Saturated");
    expect(label(TEXT.en, "q", "NO_SUCH_CODE")).toBe("NO_SUCH_CODE");
  });
});
