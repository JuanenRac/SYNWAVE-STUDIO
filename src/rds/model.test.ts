// =============================================================================
// SYNWAVE - src/rds/model.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { describe, expect, it } from "vitest";
import { activeAt, at, conflicts, dayParts, EMPTY_TIMETABLE, fill, nextChange, PROFILES, psScreens, RDS_PROFILES, rtRound, shows, type When } from "./model";
import { ORDER, ROWS } from "./texts";

const when: When = { station: "RADIO", language: "es", local: "2030-01-07T08:05", synced: true, frequency: 101.5 };
const texts = (list: { text: string }[]) => list.map((item) => item.text);

describe("profiles", () => {
  it("each profile holds the ones below", () => {
    expect(shows("complete", "basic")).toBe(true);
    expect(shows("intermediate", "advanced")).toBe(false);
    expect(shows("rds2", "complete")).toBe(true);
    expect(shows("complete", "rds2")).toBe(false);
    expect(PROFILES).not.toContain("rds2");
    expect(RDS_PROFILES).toEqual([...PROFILES, "rds2"]);
  });
});

describe("placeholders", () => {
  it("writes the time, the day and the frequency in the language of the station", () => {
    expect(fill("{time} {wd} {day_month}", when)).toBe("08:05 LUN 7 ENE");
    expect(fill("{freq_fm}|{freqfm}|{fm_freq}|{freq_mhz}|{freq}", when)).toBe("101,5 FM|101,5FM|FM 101,5|101,5MHZ|101,5");
    expect(fill("{freq}", { ...when, language: "en" })).toBe("101.5");
  });
  it("gives nothing without a synchronised clock or a known frequency", () => {
    expect(fill("{time}", { ...when, synced: false })).toBeNull();
    expect(fill("{fm_freq}", { ...when, frequency: null })).toBeNull();
    expect(fill("{station}", { ...when, synced: false })).toBe("RADIO");
  });
});

describe("the name on the receiver", () => {
  const settings = { ps: "STATION", ps_text: "ONE TWO THREE FOUR" };
  it("is the fixed name by default, and cut marks what does not fit", () => {
    expect(texts(psScreens(settings, when))).toEqual(["STATION "]);
    expect(psScreens({ ps: "{weekday} {time}" }, when)[0]).toMatchObject({ text: "LUNES 08", cut: true });
  });
  it("scrolls, goes word by word and gathers blocks", () => {
    expect(texts(psScreens({ ...settings, ps_mode: "scroll", ps_step: 5 }, when))).toEqual(["ONE TWO ", "WO THREE", "REE FOUR"]);
    expect(texts(psScreens({ ...settings, ps_mode: "words" }, when))).toEqual(["ONE     ", "TWO     ", "THREE   ", "FOUR    "]);
    expect(texts(psScreens({ ...settings, ps_mode: "blocks", ps_align: "right" }, when))).toEqual([" ONE TWO", "   THREE", "    FOUR"]);
  });
  it("skips a frame whose data is unknown", () => {
    const frames = [{ enabled: true, text: "{time}", seconds: 2, repeats: 1 }, { enabled: true, text: "HI", seconds: 2, repeats: 2 }];
    expect(texts(psScreens({ ps: "X", ps_mode: "frames", ps_frames: frames }, { ...when, synced: false }))).toEqual(["HI      ", "HI      "]);
  });
});

describe("radio texts in turns", () => {
  const message = (text: string, more = {}) => ({ text, also: [], by: "time" as const, seconds: 10, count: 2, every: 1, enabled: true, from: "", until: "", ...more });
  it("keeps the weights, the sub-rotation and the dates", () => {
    const round = rtRound({ radiotext: "FIXED", rt_messages: [message("A", { also: ["B"] }), message("C", { every: 2, by: "count" }), message("OLD", { until: "2029-12-31" })] }, when);
    expect(texts(round).slice(0, 5)).toEqual(["A", "C", "B", "A", "C"]);
    expect(round[1]!.seconds).toBe(6);
    expect(at(round, 11)).toMatchObject({ position: 1, left: 5 });
  });
  it("uses the fixed text when no message is on", () => {
    expect(texts(rtRound({ radiotext: "FIXED", rt_messages: [message("A", { enabled: false })] }, when))).toEqual(["FIXED"]);
  });
});

describe("the timetable", () => {
  const table = {
    ...EMPTY_TIMETABLE, default_preset: "day",
    week: [{ days: [1], from: "22:00", to: "06:00", preset: "night", priority: 0, enabled: true }],
    dates: [{ date: "2030-01-07", from: "08:00", to: "09:00", preset: "special", priority: 0, enabled: true }],
  };
  it("takes override, date, week and default in that order, across midnight", () => {
    expect(activeAt(table, "2030-01-08T05:00")).toEqual({ preset: "night", reason: "week" });
    expect(activeAt(table, "2030-01-07T08:30")).toEqual({ preset: "special", reason: "date" });
    expect(activeAt(table, "2030-01-07T12:00")).toEqual({ preset: "day", reason: "default" });
    expect(activeAt({ ...table, override_preset: "night", override_until: "2030-01-07T09:00" }, "2030-01-07T08:30").reason).toBe("override");
    expect(dayParts(table, "2030-01-07").map((part) => part.preset)).toEqual(["day", "special", "day", "night"]);
    expect(nextChange(table, "2030-01-07T12:00")).toEqual({ at: "2030-01-07T22:00", preset: "night" });
  });
  it("warns of two slots of one priority at the same time", () => {
    const week = [table.week[0]!, { days: [2], from: "05:00", to: "07:00", preset: "day", priority: 0, enabled: true }];
    expect(conflicts({ ...table, week })).toEqual([{ layer: "week", first: 0, second: 1 }]);
  });
});

describe("the texts of the editor", () => {
  it("has every text in the eight languages", () => {
    for (const [key, row] of Object.entries(ROWS)) {
      expect(row.length, key).toBe(ORDER.length);
      for (const value of row) expect(value.trim().length, key).toBeGreaterThan(0);
    }
  });
});
