// =============================================================================
// SYNWAVE - src/rds/model.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The logic of the RDS editor, without any screen: profiles, placeholders, what a
// receiver would show at a moment and which preset the timetable takes. It draws
// what is typed; the server holds the rules and nothing here is sent.
import type { RdsPresetSettings, RdsSettings, RdsSlot, RdsTimetable } from "../api/types";
import type { Language } from "../i18n";

export const PROFILES = ["basic", "intermediate", "advanced", "complete"] as const;
export type Profile = (typeof PROFILES)[number];
// The RDS editor has one more: what "complete" shows and the RDS2 part, which the other four hide.
// A profile only chooses what is shown: it grants nothing and switches nothing on.
export const RDS_PROFILES = [...PROFILES, "rds2"] as const;
export type RdsProfile = (typeof RDS_PROFILES)[number];
export const shows = (chosen: RdsProfile, needed: RdsProfile): boolean => RDS_PROFILES.indexOf(chosen) >= RDS_PROFILES.indexOf(needed);

export const PS_MODES = ["static", "frames", "scroll", "words", "blocks"] as const;
export const PS_ALIGNS = ["left", "center", "right"] as const;
export const SWITCHES = ["af", "other_stations", "ps_modes", "rt_messages", "placeholders", "sequence", "schedule", "timetable", "sources"] as const;
export const STATION_LANGUAGES = ["en", "es", "de", "fr", "it", "pt", "nl", "da", "sv", "no", "fi", "ca", "pl", "cs", "ro", "hu"] as const;
export const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;
export const PLACEHOLDERS = ["{station}", "{time}", "{date}", "{weekday}", "{wd}", "{day_month}", "{freq}", "{freq_fm}", "{freqfm}", "{fm_freq}", "{freq_mhz}"] as const;

export const EMPTY_TIMETABLE: RdsTimetable = { week: [], dates: [], default_preset: "", override_preset: "", override_until: "", change_pi: false };

// ---------------------------------------------------------------- placeholders

/** The names of the languages of the day and month names, each in itself. */
export const STATION_LANGUAGE_NAMES: Record<(typeof STATION_LANGUAGES)[number], string> = {
  en: "English", es: "Español", de: "Deutsch", fr: "Français", it: "Italiano", pt: "Português", nl: "Nederlands", da: "Dansk",
  sv: "Svenska", no: "Norsk", fi: "Suomi", ca: "Català", pl: "Polski", cs: "Čeština", ro: "Română", hu: "Magyar",
};

const words = (text: string) => text.split(" ");
/** The same names as SYNWAVE-SERVER: days from Sunday, short forms and months, without accents. */
const NAMES: Record<string, [string[], string[], string[]]> = {
  en: [words("SUNDAY MONDAY TUESDAY WEDNESDAY THURSDAY FRIDAY SATURDAY"), words("SUN MON TUE WED THU FRI SAT"), words("JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC")],
  es: [words("DOMINGO LUNES MARTES MIERCOLES JUEVES VIERNES SABADO"), words("DOM LUN MAR MIE JUE VIE SAB"), words("ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC")],
  de: [words("SONNTAG MONTAG DIENSTAG MITTWOCH DONNERSTAG FREITAG SAMSTAG"), words("SO MO DI MI DO FR SA"), words("JAN FEB MRZ APR MAI JUN JUL AUG SEP OKT NOV DEZ")],
  fr: [words("DIMANCHE LUNDI MARDI MERCREDI JEUDI VENDREDI SAMEDI"), words("DIM LUN MAR MER JEU VEN SAM"), words("JAN FEV MAR AVR MAI JUN JUL AOU SEP OCT NOV DEC")],
  it: [words("DOMENICA LUNEDI MARTEDI MERCOLEDI GIOVEDI VENERDI SABATO"), words("DOM LUN MAR MER GIO VEN SAB"), words("GEN FEB MAR APR MAG GIU LUG AGO SET OTT NOV DIC")],
  pt: [words("DOMINGO SEGUNDA TERCA QUARTA QUINTA SEXTA SABADO"), words("DOM SEG TER QUA QUI SEX SAB"), words("JAN FEV MAR ABR MAI JUN JUL AGO SET OUT NOV DEZ")],
  nl: [words("ZONDAG MAANDAG DINSDAG WOENSDAG DONDERDAG VRIJDAG ZATERDAG"), words("ZO MA DI WO DO VR ZA"), words("JAN FEB MRT APR MEI JUN JUL AUG SEP OKT NOV DEC")],
  da: [words("SONDAG MANDAG TIRSDAG ONSDAG TORSDAG FREDAG LORDAG"), words("SON MAN TIR ONS TOR FRE LOR"), words("JAN FEB MAR APR MAJ JUN JUL AUG SEP OKT NOV DEC")],
  sv: [words("SONDAG MANDAG TISDAG ONSDAG TORSDAG FREDAG LORDAG"), words("SON MAN TIS ONS TOR FRE LOR"), words("JAN FEB MAR APR MAJ JUN JUL AUG SEP OKT NOV DEC")],
  no: [words("SONDAG MANDAG TIRSDAG ONSDAG TORSDAG FREDAG LORDAG"), words("SON MAN TIR ONS TOR FRE LOR"), words("JAN FEB MAR APR MAI JUN JUL AUG SEP OKT NOV DES")],
  fi: [words("SUNNUNTAI MAANANTAI TIISTAI KESKIVIIKKO TORSTAI PERJANTAI LAUANTAI"), words("SU MA TI KE TO PE LA"), words("TAMMI HELMI MAALIS HUHTI TOUKO KESA HEINA ELO SYYS LOKA MARRAS JOULU")],
  ca: [words("DIUMENGE DILLUNS DIMARTS DIMECRES DIJOUS DIVENDRES DISSABTE"), words("DG DL DT DC DJ DV DS"), words("GEN FEB MAR ABR MAI JUN JUL AGO SET OCT NOV DES")],
  pl: [words("NIEDZIELA PONIEDZIALEK WTOREK SRODA CZWARTEK PIATEK SOBOTA"), words("NIE PON WTO SRO CZW PIA SOB"), words("STY LUT MAR KWI MAJ CZE LIP SIE WRZ PAZ LIS GRU")],
  cs: [words("NEDELE PONDELI UTERY STREDA CTVRTEK PATEK SOBOTA"), words("NE PO UT ST CT PA SO"), words("LED UNO BRE DUB KVE CVN CVC SRP ZAR RIJ LIS PRO")],
  ro: [words("DUMINICA LUNI MARTI MIERCURI JOI VINERI SAMBATA"), words("DUM LUN MAR MIE JOI VIN SAM"), words("IAN FEB MAR APR MAI IUN IUL AUG SEP OCT NOI DEC")],
  hu: [words("VASARNAP HETFO KEDD SZERDA CSUTORTOK PENTEK SZOMBAT"), words("V H K SZE CS P SZO"), words("JAN FEB MAR APR MAJ JUN JUL AUG SZEP OKT NOV DEC")],
};

/** "YYYY-MM-DDTHH:MM" of a time zone at an instant. */
export function localText(timeZone: string, instant: number): string {
  const parts: Record<string, string> = {};
  const format = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (const part of format.formatToParts(instant)) parts[part.type] = part.value;
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export interface When {
  station: string;
  language: string;
  /** "YYYY-MM-DDTHH:MM" of the station. */
  local: string;
  synced: boolean;
  frequency: number | null;
}

/** null when the text needs a clock or a frequency that is not known. */
export function fill(text: string, when: When): string | null {
  if (!when.synced && /\{(date|time|weekday|wd|day_month)\}/.test(text)) return null;
  if (when.frequency === null && /\{(freq|freq_fm|freqfm|fm_freq|freq_mhz)\}/.test(text)) return null;
  const [days, short, months] = NAMES[when.language] ?? NAMES.en!;
  const local = when.local;
  const day = new Date(`${local.slice(0, 10)}T00:00:00Z`).getUTCDay();
  const freq = when.frequency === null ? "" : when.frequency.toFixed(1).replace(".", when.language === "en" ? "." : ",");
  const known: Record<string, string> = {
    station: when.station, time: local.slice(11), date: `${local.slice(8, 10)}-${local.slice(5, 7)}`, weekday: days[day]!, wd: short[day]!,
    day_month: `${Number(local.slice(8, 10))} ${months[Number(local.slice(5, 7)) - 1]}`,
    freq, freq_fm: `${freq} FM`, freqfm: `${freq}FM`, fm_freq: `FM ${freq}`, freq_mhz: `${freq}MHZ`,
  };
  return text.replace(/\{(station|time|date|weekday|wd|day_month|freq|freq_fm|freqfm|fm_freq|freq_mhz)\}/g, (_, name: string) => known[name]!);
}

/** A text as the receiver gets it: accents are dropped, what RDS of this station cannot carry becomes "?". */
export const airable = (text: string): string =>
  [...text.normalize("NFD").replace(/\p{M}/gu, "")].map((c) => (/^[ -#%-\]_a-z{|}]$/.test(c) ? c : "?")).join("");

// ---------------------------------------------------------------- the name

export interface Shown {
  text: string;
  /** How long it stays, in seconds. */
  seconds: number;
  /** true when the text did not fit and was cut. */
  cut: boolean;
}

const aligned = (text: string, align: string): string => {
  const room = 8 - text.length;
  const before = align === "right" ? room : align === "center" ? Math.floor(room / 2) : 0;
  return (" ".repeat(before) + text).padEnd(8, " ");
};

/** The screens of 8 characters a receiver would get, in order. */
export function psScreens(settings: Partial<RdsSettings> & { ps: string }, when: When): Shown[] {
  const render = (text: string) => airable(settings.switches?.placeholders === false ? text : fill(text, when) ?? settings.unknown_text ?? "");
  const screen = (text: string, seconds: number): Shown => ({ text: aligned(text.slice(0, 8).trimEnd(), settings.ps_align ?? "left"), seconds, cut: text.trimEnd().length > 8 });
  const mode = settings.switches?.ps_modes === false ? "static" : settings.ps_mode ?? "static";
  const seconds = settings.ps_seconds ?? 2;
  const long = render(settings.ps_text ?? "");
  let screens: Shown[] = [];
  if (mode === "frames") {
    screens = (settings.ps_frames ?? []).filter((frame) => frame.enabled !== false).flatMap((frame) => {
      const text = render(frame.text);
      // A frame left empty because its data is unknown is skipped.
      return text === "" ? [] : Array.from({ length: Math.max(1, frame.repeats) }, () => screen(text, frame.seconds));
    });
  } else if (mode === "scroll" && long !== "") {
    const step = Math.max(1, settings.ps_step ?? 1);
    if (long.length <= 8) screens = [screen(long, seconds)];
    else {
      for (let at = 0; at < long.length - 8; at += step) screens.push({ text: long.slice(at, at + 8), seconds, cut: false });
      screens.push({ text: long.slice(-8), seconds, cut: false });
    }
  } else if ((mode === "words" || mode === "blocks") && long !== "") {
    const list = long.split(/\s+/).filter(Boolean);
    const parts: string[] = [];
    for (const word of list) {
      const last = parts.at(-1);
      // Blocks gather whole words into a screen; a word longer than a screen is cut in pieces.
      if (mode === "blocks" && last !== undefined && last.length + 1 + word.length <= 8) parts[parts.length - 1] = `${last} ${word}`;
      else for (let at = 0; at < word.length; at += 8) parts.push(word.slice(at, at + 8));
    }
    screens = parts.map((part) => screen(part, seconds));
  }
  return screens.length > 0 ? screens : [screen(render(settings.ps), seconds)];
}

// ---------------------------------------------------------------- the radio text

/** Seconds a radio text of 64 characters takes to be sent whole once, about. */
export const RT_PASS_SECONDS = 3;

export interface OnAirText extends Shown {
  /** Which message of the list, or -1 for the fixed radio text. */
  index: number;
  by: "time" | "count";
  count: number;
}

/** One round of the rotation, as long as every message needs to come the times its weight allows. */
export function rtRound(settings: Partial<RdsSettings> & { radiotext: string }, when: When): OnAirText[] {
  const render = (text: string) => airable(settings.switches?.placeholders === false ? text : fill(text, when) ?? settings.unknown_text ?? "");
  const make = (text: string, seconds: number, index: number, by: "time" | "count", count: number): OnAirText =>
    ({ text: text.slice(0, 64), seconds, cut: text.length > 64, index, by, count });
  const day = when.local.slice(0, 10);
  const live = settings.switches?.rt_messages === false ? [] : (settings.rt_messages ?? []).map((message, index) => ({ message, index }))
    .filter(({ message }) => message.enabled !== false && (!message.from || day >= message.from) && (!message.until || day <= message.until));
  if (live.length === 0) return [make(render(settings.radiotext), 10, -1, "time", 1)];
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const cycles = Math.min(40, live.reduce((all, { message }) => (all / gcd(all, message.every || 1)) * (message.every || 1), 1) * 9);
  const turns = new Map<number, number>();
  const round: OnAirText[] = [];
  for (let cycle = 0; cycle < cycles && round.length < 120; cycle += 1) {
    for (const { message, index } of live) {
      if (cycle % (message.every || 1) !== 0) continue;
      const turn = turns.get(index) ?? 0;
      turns.set(index, turn + 1);
      const texts = [message.text, ...(message.also ?? [])];
      const seconds = message.by === "count" ? message.count * RT_PASS_SECONDS : message.seconds;
      round.push(make(render(texts[turn % texts.length]!), seconds, index, message.by, message.count));
    }
  }
  return round;
}

/** What is on at a time counted from the start, and what is left of it. */
export function at<T extends Shown>(round: T[], elapsed: number): { item: T; position: number; left: number } {
  const total = round.reduce((sum, item) => sum + item.seconds, 0);
  let rest = total > 0 ? elapsed % total : 0;
  for (const [position, item] of round.entries()) {
    if (rest < item.seconds) return { item, position, left: item.seconds - rest };
    rest -= item.seconds;
  }
  return { item: round[0]!, position: 0, left: round[0]!.seconds };
}

// ---------------------------------------------------------------- the timetable

export interface Active {
  preset: string;
  reason: "override" | "date" | "week" | "default";
}

const dayBefore = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;

function holding<T extends RdsSlot>(slots: T[], on: (slot: T, date: string) => boolean, date: string, time: string): T | undefined {
  let found: T | undefined;
  for (const slot of slots) {
    if (slot.enabled === false || (found !== undefined && slot.priority <= found.priority)) continue;
    const holds = slot.to < slot.from
      ? (on(slot, date) && time >= slot.from) || (on(slot, dayBefore(date)) && time < slot.to)
      : on(slot, date) && time >= slot.from && time < slot.to;
    if (holds) found = slot;
  }
  return found;
}

/** The same rule as SYNWAVE-SERVER, for the week view and for "what about that day". */
export function activeAt(table: RdsTimetable, local: string): Active {
  if (table.override_preset !== "" && local < table.override_until) return { preset: table.override_preset, reason: "override" };
  const date = local.slice(0, 10);
  const time = local.slice(11);
  const dated = holding(table.dates, (slot, day) => slot.date === day, date, time);
  if (dated) return { preset: dated.preset, reason: "date" };
  const weekly = holding(table.week, (slot, day) => slot.days.includes(weekdayOf(day)), date, time);
  if (weekly) return { preset: weekly.preset, reason: "week" };
  return { preset: table.default_preset, reason: "default" };
}

const plusMinutes = (local: string, minutes: number) => new Date(Date.parse(`${local}:00Z`) + minutes * 60_000).toISOString().slice(0, 16);

/** The parts of one day with the same preset, as [from, to) in minutes. */
export function dayParts(table: RdsTimetable, date: string): { from: number; to: number; preset: string }[] {
  const parts: { from: number; to: number; preset: string }[] = [];
  const edges = new Set([0, 1440]);
  const minutes = (text: string) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));
  for (const slot of [...table.week, ...table.dates]) edges.add(minutes(slot.from)).add(minutes(slot.to));
  if (table.override_until !== "") edges.add(minutes(table.override_until.slice(11)));
  const sorted = [...edges].filter((edge) => edge >= 0 && edge <= 1440).sort((a, b) => a - b);
  for (let i = 0; i + 1 < sorted.length; i += 1) {
    const from = sorted[i]!;
    const preset = activeAt(table, plusMinutes(`${date}T00:00`, from)).preset;
    const last = parts.at(-1);
    if (last && last.preset === preset) last.to = sorted[i + 1]!;
    else parts.push({ from, to: sorted[i + 1]!, preset });
  }
  return parts;
}

/** The seven dates of the week of `local`, Monday first. */
export function weekDates(local: string): string[] {
  const date = local.slice(0, 10);
  const monday = Date.parse(`${date}T00:00:00Z`) - (weekdayOf(date) - 1) * 86_400_000;
  return DAYS.map((day) => new Date(monday + (day - 1) * 86_400_000).toISOString().slice(0, 10));
}

/** The next moment, within eight days, at which another preset takes over. */
export function nextChange(table: RdsTimetable, local: string): { at: string; preset: string } | null {
  const now = activeAt(table, local).preset;
  for (let day = 0; day <= 8; day += 1) {
    const date = plusMinutes(`${local.slice(0, 10)}T00:00`, day * 1440).slice(0, 10);
    for (const part of dayParts(table, date)) {
      const moment = plusMinutes(`${date}T00:00`, part.from);
      if (moment > local && part.preset !== now) return { at: moment, preset: part.preset };
    }
  }
  return null;
}

/** Pairs of slots of one layer and priority that hold at the same time: the first one wins. */
export function conflicts(table: RdsTimetable): { layer: "week" | "dates"; first: number; second: number }[] {
  const found: { layer: "week" | "dates"; first: number; second: number }[] = [];
  const spans = (slot: RdsSlot, start: number) => {
    const minutes = (text: string) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));
    const from = start + minutes(slot.from);
    return [from, start + minutes(slot.to) + (slot.to < slot.from ? 1440 : 0)] as const;
  };
  const week = 7 * 1440;
  const layer = <T extends RdsSlot>(name: "week" | "dates", slots: T[], starts: (slot: T) => number[], wrap: number) => {
    slots.forEach((first, i) => slots.slice(i + 1).forEach((second, offset) => {
      if (first.enabled === false || second.enabled === false || first.priority !== second.priority) return;
      const shifts = wrap === 0 ? [0] : [-wrap, 0, wrap];
      const clash = starts(first).some((a) => starts(second).some((b) => {
        const [a0, a1] = spans(first, a);
        const [b0, b1] = spans(second, b);
        return shifts.some((shift) => a0 < b1 + shift && b0 + shift < a1);
      }));
      if (clash) found.push({ layer: name, first: i, second: i + 1 + offset });
    }));
  };
  layer("week", table.week, (slot) => slot.days.map((day) => (day - 1) * 1440), week);
  layer("dates", table.dates, (slot) => (slot.date ? [Date.parse(`${slot.date}T00:00:00Z`) / 60_000] : []), 0);
  return found;
}

/** What a preset keeps of the settings: everything but the switches, the presets, the timetable and the RDS2 plan. */
export function presetOf(settings: RdsSettings): RdsPresetSettings {
  const { enabled: _enabled, presets: _presets, timetable: _timetable, switches: _switches, rds2: _rds2, ...kept } = settings;
  return structuredClone(kept) as RdsPresetSettings;
}

export const dayName = (language: Language, day: number): string =>
  new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2024, 0, day));
