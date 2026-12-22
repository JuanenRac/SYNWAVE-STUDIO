// =============================================================================
// SYNWAVE - src/limits.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Exact limits and failures of the rules of the views and of the language choice.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ServerEvent } from "./api/types";
import { isLanguage, label, LANGUAGE_NAMES, savedLanguage, saveLanguage, TEXT } from "./i18n";
import { EVENTS_SHOWN, isFresh, may, mergeEvents, SETTINGS_MAX, settingsFrom, shownReading, shownValue, sortAlarms, STATE_STALE_MS, summarizeReadings, TELEMETRY_STALE_MS } from "./model";
import { alarm, reading } from "./testServer";

const row = (value: string, type: "number" | "text" | "boolean" = "number", name = "a") => ({ name, type, value });

describe("settings: exact limits and loose input", () => {
  it("accepts exactly 64 rows and refuses 65", () => {
    const rows = (count: number) => Array.from({ length: count }, (_, index) => row("1", "number", `s${index}`));
    expect(settingsFrom(rows(SETTINGS_MAX))).not.toBeNull();
    expect(settingsFrom(rows(SETTINGS_MAX + 1))).toBeNull();
  });

  it("accepts a name of 64 characters and refuses 65, a leading digit, a capital and a dash", () => {
    expect(settingsFrom([row("1", "number", "a".repeat(64))])).not.toBeNull();
    expect(settingsFrom([row("1", "number", "a".repeat(65))])).toBeNull();
    expect(settingsFrom([row("1", "number", "1a")])).toBeNull();
    expect(settingsFrom([row("1", "number", "a-b")])).toBeNull();
    expect(settingsFrom([row("1", "number", "")])).toBeNull();
    expect(settingsFrom([row("1", "number", "a\n")])).toBeNull();
  });

  it("accepts a text of 256 characters and refuses 257", () => {
    expect(settingsFrom([row("x".repeat(256), "text")])).toEqual({ a: "x".repeat(256) });
    expect(settingsFrom([row("x".repeat(257), "text")])).toBeNull();
    expect(settingsFrom([row("", "text")])).toEqual({ a: "" });
  });

  it("refuses a number that is blank, not finite or not a number", () => {
    for (const value of ["", "   ", "NaN", "Infinity", "-Infinity", "1e999", "abc", "1,5", "12px"]) {
      expect(settingsFrom([row(value)]), JSON.stringify(value)).toBeNull();
    }
  });

  it("reads numbers loosely like Number does", () => {
    expect(settingsFrom([row(" 5 ")])).toEqual({ a: 5 });
    expect(settingsFrom([row("1e3")])).toEqual({ a: 1000 });
    expect(settingsFrom([row("0x10")])).toEqual({ a: 16 });
    expect(settingsFrom([row("-0")])).toEqual({ a: -0 });
    expect(settingsFrom([row("5\n")])).toEqual({ a: 5 });
  });

  it("accepts only the exact words true and false for a boolean", () => {
    expect(settingsFrom([row("false", "boolean")])).toEqual({ a: false });
    for (const value of ["True", "FALSE", "1", "0", "", "true\n", " true"]) {
      expect(settingsFrom([row(value, "boolean")]), JSON.stringify(value)).toBeNull();
    }
  });

  it("refuses the whole list when one row is bad", () => {
    expect(settingsFrom([row("1", "number", "a"), row("x", "number", "b")])).toBeNull();
  });
});

describe("readings: exact thresholds", () => {
  it("is still valid at exactly the limit and stale one millisecond later", () => {
    expect(shownReading(reading, TELEMETRY_STALE_MS).quality).toBe("VALID");
    expect(shownReading(reading, TELEMETRY_STALE_MS + 1).quality).toBe("STALE");
    const slow = { ...reading, sample_period_ms: 2000 };
    expect(shownReading(slow, 6000).quality).toBe("VALID");
    expect(shownReading(slow, 6001).quality).toBe("STALE");
  });

  it("does not age a value backwards and keeps a missing age as null", () => {
    expect(shownReading({ ...reading, age_ms: 100 }, -50).ageMs).toBe(100);
    const { age_ms: _gone, ...noAge } = reading;
    expect(shownReading(noAge as typeof reading, 500).ageMs).toBeNull();
  });

  it("writes the value of a stale reading and nothing for a missing one", () => {
    expect(shownValue(shownReading({ ...reading, value: 0 }, 99_999))).toBe("0");
    expect(shownValue(shownReading({ ...reading, quality: "STALE" }, 0))).toBe(String(reading.value));
  });

  it("counts a reading the server already called stale and rounds the seconds", () => {
    const stale = { ...reading, quality: "STALE" as const };
    expect(summarizeReadings([stale], 0)).toMatchObject({ valid: 0, stale: 1, unusable: 0 });
    expect(summarizeReadings([reading], 1499).lastSeconds).toBe(1);
    expect(summarizeReadings([reading], 1500).lastSeconds).toBe(2);
    expect(summarizeReadings([reading], -5000).lastSeconds).toBe(0);
    expect(summarizeReadings([reading], Number.NaN).lastSeconds).toBeNull();
  });

  it("is fresh at exactly the limit and not one millisecond later", () => {
    expect(isFresh(1000, 1000 + STATE_STALE_MS)).toBe(true);
    expect(isFresh(1000, 1000 + STATE_STALE_MS + 1)).toBe(false);
    expect(isFresh(0, 0)).toBe(true);
  });
});

describe("permissions, alarms and events", () => {
  it("offers nothing without an identity", () => {
    expect(may(null, "ack_alarm" as never)).toBe(false);
    expect(may({ actor: "m", role: "viewer", permissions: [] } as never, "ack_alarm" as never)).toBe(false);
    expect(may({ actor: "m", role: "engineer", permissions: ["ack_alarm"] } as never, "ack_alarm" as never)).toBe(true);
  });

  it("orders alarms without changing the list it was given and breaks ties by newest start", () => {
    const older = { ...alarm, alarm_id: "older", started_at: "2026-01-01T00:00:00Z" };
    const newer = { ...alarm, alarm_id: "newer", started_at: "2026-01-02T00:00:00Z" };
    const input = [older, newer];
    expect(sortAlarms(input).map((item) => item.alarm_id)).toEqual(["newer", "older"]);
    expect(input.map((item) => item.alarm_id)).toEqual(["older", "newer"]);
    expect(sortAlarms([])).toEqual([]);
  });

  it("keeps at most 200 events, the newest ones, and lets a later copy of a sequence win", () => {
    const event = (sequence: number, note = "") => ({ sequence, boot_id: "b", note }) as unknown as ServerEvent;
    const many = Array.from({ length: EVENTS_SHOWN + 5 }, (_, index) => event(index + 1));
    const merged = mergeEvents([], many, "b");
    expect(merged).toHaveLength(EVENTS_SHOWN);
    expect(merged[0]?.sequence).toBe(EVENTS_SHOWN + 5);
    expect(merged.at(-1)?.sequence).toBe(6);
    const replaced = mergeEvents([event(1, "old")], [event(1, "new")], "b");
    expect((replaced[0] as unknown as { note: string }).note).toBe("new");
    expect(mergeEvents([event(1)], [], "other")).toEqual([]);
  });
});

describe("language choice", () => {
  afterEach(() => vi.unstubAllGlobals());
  const memory = (stored: string | null) => ({ getItem: vi.fn(() => stored), setItem: vi.fn() });

  it("knows exactly the eight languages and not look-alikes or inherited names", () => {
    expect(Object.keys(LANGUAGE_NAMES)).toHaveLength(8);
    for (const bad of ["EN", "en ", "en\n", "pt-PT", "", "toString", "constructor", "__proto__", 1, null, undefined, {}]) {
      expect(isLanguage(bad), String(bad)).toBe(false);
    }
    for (const good of Object.keys(LANGUAGE_NAMES)) expect(isLanguage(good)).toBe(true);
  });

  it("falls back to English for nothing stored, an unknown value or a storage that throws", () => {
    vi.stubGlobal("navigator", { language: "ru-RU" });
    vi.stubGlobal("localStorage", memory(null));
    expect(savedLanguage()).toBe("en");
    vi.stubGlobal("localStorage", memory("klingon"));
    expect(savedLanguage()).toBe("en");
    vi.stubGlobal("localStorage", memory("pt"));
    expect(savedLanguage()).toBe("pt");
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } });
    expect(savedLanguage()).toBe("en");
    expect(() => saveLanguage("de")).not.toThrow();
    vi.stubGlobal("localStorage", undefined);
    expect(savedLanguage()).toBe("en");
    expect(() => saveLanguage("de")).not.toThrow();
  });

  it("follows the language of the browser on a first visit, when Studio has it", () => {
    vi.stubGlobal("localStorage", memory(null));
    vi.stubGlobal("navigator", { language: "pt-PT" });
    expect(savedLanguage()).toBe("pt");
    vi.stubGlobal("navigator", { language: "ru-RU" });
    expect(savedLanguage()).toBe("en");
  });

  it("stores the choice under one key", () => {
    const store = memory(null);
    vi.stubGlobal("localStorage", store);
    saveLanguage("ja");
    expect(store.setItem).toHaveBeenCalledWith("synwave.studio.language", "ja");
  });

  it("labels a known code and gives back an unknown one unchanged", () => {
    expect(label(TEXT.en, "q", "VALID")).toBe("Valid");
    expect(label(TEXT.en, "q", "NOT_A_CODE")).toBe("NOT_A_CODE");
    expect(label(TEXT.en, "nothing", "")).toBe("");
    expect(label(TEXT.en, "", "constructor")).toBe("constructor");
  });
});
