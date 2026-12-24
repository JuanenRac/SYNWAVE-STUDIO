// @vitest-environment node
// =============================================================================
// SYNWAVE - src/multiplex.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The capacity, the rules and the two file forms of the multiplex. When a checkout
// of SYNWAVE-CORE is next to this one, its shared cases are run too.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CAPACITY_CU, emptyMultiplex, fromMuxConfig, isDocument, largestBitrate, problems, readMultiplex, sizeCu, toMuxConfig, UEP_CU, usedCu,
  type MultiplexDocument,
} from "./multiplex";

const good = (): MultiplexDocument => ({
  schema_version: "1.0",
  ensemble: { id: "4FFF", label: "SYNWAVE Lab", short_label: "SYNWAVE", ecc: "E2", lto_half_hours: -3, date_time: true, alarm: false },
  subchannels: [{ id: 1, bitrate_kbps: 64, level: 3 }, { id: 5, bitrate_kbps: 48, protection: "uep", level: 1 }],
  services: [
    { sid: "4001", label: "Radio One", short_label: "One", language: 10, programme_type: 3, clusters: [1, 2], announcements: ["traffic", "news"], slideshow: true, components: [{ subchannel: 1, type: "dab+" }] },
    { sid: "4002", label: "Radio Two", short_label: "Two", components: [{ subchannel: 5, type: "dab" }] },
  ],
});
const codes = (document: MultiplexDocument) => problems(document).map((problem) => problem.code);

describe("capacity", () => {
  it("is the one of EEP profile A", () => {
    expect([1, 2, 3, 4].map((level) => sizeCu(64, level))).toEqual([96, 64, 48, 32]);
    expect([sizeCu(12, 3), sizeCu(0, 3), sizeCu(1736, 3), sizeCu(64, 5)]).toEqual([null, null, null, null]);
    expect(usedCu(good())).toBe(48 + 52);
    expect(CAPACITY_CU).toBe(864);
  });

  it("is the one of set B and of unequal protection too", () => {
    expect([1, 2, 3, 4].map((level) => sizeCu(64, level, "eep-b"))).toEqual([54, 42, 36, 30]);
    expect([sizeCu(128, 3, "uep"), sizeCu(32, 5, "uep"), sizeCu(56, 1, "uep"), sizeCu(40, 3, "uep")]).toEqual([96, 16, null, null]);
    expect([sizeCu(48, 3, "eep-b"), sizeCu(64, 5, "eep-b"), sizeCu(1856, 4, "eep-b")]).toEqual([null, null, null]);
  });

  it("says the largest bit rate that still fits", () => {
    expect(largestBitrate(864, 3)).toBe(1152);
    expect(largestBitrate(11, 1)).toBe(0);
    expect(largestBitrate(13, 1)).toBe(8);
  });

  it("refuses more than the ensemble holds", () => {
    const document = good();
    document.subchannels = [{ id: 0, bitrate_kbps: 1152, level: 3 }];
    document.services[0]!.components = [{ subchannel: 0, type: "dab+" }];
    document.services[1]!.components = [{ subchannel: 0, type: "dab+" }];
    expect(codes(document)).toEqual([]);
    document.subchannels.push({ id: 1, bitrate_kbps: 8, level: 3 });
    expect(codes(document)).toEqual(["capacity"]);
  });
});

describe("rules", () => {
  it("accept a complete document and name what an empty one lacks", () => {
    expect(codes(good())).toEqual([]);
    expect(codes(emptyMultiplex())).toEqual(["label", "no_subchannel", "no_service"]);
  });

  it("find each kind of mistake", () => {
    const cases: [string, (document: MultiplexDocument) => void][] = [
      ["id_hex", (d) => { d.ensemble.id = "4FFG"; }],
      ["id_zero", (d) => { d.services[0]!.sid = "0000"; }],
      ["label_chars", (d) => { d.services[0]!.label = "Radio $"; }],
      ["short_label", (d) => { d.services[0]!.short_label = "enO"; }],
      ["range", (d) => { d.ensemble.lto_half_hours = 25; }],
      ["subchannel_repeated", (d) => { d.subchannels.push({ id: 1, bitrate_kbps: 8, level: 4 }); }],
      ["subchannel_size", (d) => { d.subchannels[0]!.bitrate_kbps = 65; }],
      ["dabplus_uep", (d) => { d.subchannels[0]!.protection = "uep"; }],
      ["dab_needs_uep", (d) => { d.services[1]!.components[0]!.type = "dab"; d.subchannels[1]!.protection = "eep-a"; }],
      ["sid_repeated", (d) => { d.services[1]!.sid = "4001"; }],
      ["no_component", (d) => { d.services[0]!.components = []; }],
      ["missing_subchannel", (d) => { d.services[0]!.components[0]!.subchannel = 9; }],
      ["announcements", (d) => { delete d.services[0]!.clusters; }],
      ["cluster", (d) => { d.services[0]!.clusters = [255]; }],
    ];
    for (const [code, spoil] of cases) {
      const document = good();
      spoil(document);
      expect(codes(document), code).toContain(code);
    }
  });
});

describe("files", () => {
  it("go to multiplex.conf and come back the same", () => {
    const text = toMuxConfig(good());
    expect(text).toContain("[subchannel 5]\nbitrate_kbps = 48\nprotection = uep\nlevel = 1");
    expect(text).toContain("language = 0A");
    expect(text).toContain("component = 5 dab");
    expect(fromMuxConfig(text)).toEqual(good());
    expect(readMultiplex(JSON.stringify(good()))).toEqual(good());
  });

  it("refuse what is not understood instead of dropping it", () => {
    for (const text of ["", "[ensemble]\nid = 4FFF\nsurprise = 1\n", "[ensemble]\nreconfiguration_count = 2\n", "[other]\n", "{\"schema_version\":\"2.0\"}", "{"]) {
      expect(readMultiplex(text), text).toBeNull();
    }
    expect(isDocument({ ...good(), extra: 1 })).toBe(false);
  });
});

const core = process.env.SYNWAVE_CORE_DIR ?? resolve(process.cwd(), "..", "SYNWAVE-CORE");
const shared = resolve(core, "schemas", "conformance", "multiplex-config.json");

describe("the shared cases of SYNWAVE-CORE", () => {
  (existsSync(shared) ? it : it.skip)("pass and fail as they say", () => {
    const cases = JSON.parse(readFileSync(shared, "utf8")) as { valid: unknown[]; invalid: { why: string; document: unknown }[] };
    for (const document of cases.valid) expect(isDocument(document) && problems(document).length === 0).toBe(true);
    for (const { why, document } of cases.invalid) expect(isDocument(document) && problems(document).length === 0, why).toBe(false);
  });
});

const rules = resolve(core, "schemas", "catalog", "multiplex-cases.json");

describe("the multiplex cases of SYNWAVE-CORE", () => {
  (existsSync(rules) ? it : it.skip)("accept, refuse and count as they say, with the same table of unequal protection", () => {
    const shared = JSON.parse(readFileSync(rules, "utf8")) as {
      uep_cu: Record<string, (number | null)[]>;
      cases: { name: string; config: unknown; accepted: boolean; used_cu?: number }[];
    };
    expect(Object.fromEntries(Object.entries(UEP_CU).map(([bitrate, sizes]) => [bitrate, [...sizes]]))).toEqual(shared.uep_cu);
    for (const item of shared.cases) {
      expect(isDocument(item.config) && problems(item.config).length === 0, item.name).toBe(item.accepted);
      if (item.accepted) expect(usedCu(item.config as MultiplexDocument), item.name).toBe(item.used_cu);
    }
  });
});
