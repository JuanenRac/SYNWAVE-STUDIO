// =============================================================================
// SYNWAVE - src/multiplex.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The configuration of a DAB multiplex, without React: the document of the schema
// multiplex-config of SYNWAVE-CORE, its capacity (864 CU, with equal protection of
// set A or B or unequal protection, ETSI EN 300 401), the
// rules of synwave_core.multiplex and of SYNWAVE-MUX, and the two file forms.
// SYNWAVE-MUX makes the last check, with the room in the FIC.

export const CAPACITY_CU = 864;
/** Capacity units for each 8 kbit/s at the protection levels 1-A to 4-A. */
export const CU_PER_8_KBPS: Record<number, number> = { 1: 12, 2: 8, 3: 6, 4: 4 };
/** Capacity units for each 32 kbit/s at the protection levels 1-B to 4-B. */
export const CU_PER_32_KBPS: Record<number, number> = { 1: 27, 2: 21, 3: 18, 4: 15 };
/** Unequal protection (table 8): for each bit rate, the capacity units at the levels 1 to 5; null where there is no profile. */
export const UEP_CU: Record<number, readonly (number | null)[]> = {
  32: [35, 29, 24, 21, 16],
  48: [52, 42, 35, 29, 24],
  56: [null, 52, 42, 35, 29],
  64: [70, 58, 48, 42, 32],
  80: [84, 70, 58, 52, 40],
  96: [104, 84, 70, 58, 48],
  112: [null, 104, 84, 70, 58],
  128: [140, 116, 96, 84, 64],
  160: [168, 140, 116, 104, 80],
  192: [208, 168, 140, 116, 96],
  224: [232, 208, 168, 140, 116],
  256: [280, 232, 192, 168, 128],
  320: [null, 280, null, 208, 160],
  384: [416, null, 280, null, 192],
};
/** Equal protection of set A (the one meant when none is written) or set B, or unequal protection. */
export const PROTECTIONS = ["eep-a", "eep-b", "uep"] as const;
export type Protection = (typeof PROTECTIONS)[number];
export const levelsOf = (protection: Protection) => (protection === "uep" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]);
export const ANNOUNCEMENT_TYPES = [
  "alarm", "traffic", "transport", "warning", "news", "weather", "event", "special", "programme", "sport", "finance",
] as const;
export type AnnouncementType = (typeof ANNOUNCEMENT_TYPES)[number];
export const COMPONENT_TYPES = ["dab+", "dab"] as const;
export type ComponentType = (typeof COMPONENT_TYPES)[number];

export interface MuxEnsemble {
  id: string;
  label: string;
  short_label: string;
  ecc?: string;
  lto_half_hours?: number;
  international_table?: number;
  date_time?: boolean;
  alarm?: boolean;
}
export interface MuxSubchannel {
  id: number;
  bitrate_kbps: number;
  protection?: Protection;
  level: number;
}
export interface MuxService {
  sid: string;
  label: string;
  short_label: string;
  language?: number;
  programme_type?: number;
  clusters?: number[];
  announcements?: AnnouncementType[];
  slideshow?: boolean;
  components: { subchannel: number; type: ComponentType }[];
}
export interface MultiplexDocument {
  schema_version: "1.0";
  ensemble: MuxEnsemble;
  subchannels: MuxSubchannel[];
  services: MuxService[];
}

/** A new document: laboratory identifiers, nothing in it yet. */
export function emptyMultiplex(): MultiplexDocument {
  return { schema_version: "1.0", ensemble: { id: "4FFF", label: "", short_label: "" }, subchannels: [], services: [] };
}

/** Size in capacity units, or null when the standard has no profile for that bit rate and level. */
export function sizeCu(bitrate: number, level: number, protection: Protection = "eep-a"): number | null {
  if (protection === "uep") return UEP_CU[bitrate]?.[level - 1] ?? null;
  const [unit, top, table] = protection === "eep-a" ? [8, 1728, CU_PER_8_KBPS] : [32, 1824, CU_PER_32_KBPS];
  const step = table[level];
  if (step === undefined || !Number.isInteger(bitrate) || bitrate % unit !== 0 || bitrate < unit || bitrate > top) return null;
  return (bitrate / unit) * step;
}

export function usedCu(document: MultiplexDocument): number {
  return document.subchannels.reduce((sum, item) => sum + (sizeCu(item.bitrate_kbps, item.level, item.protection) ?? 0), 0);
}

/** The largest bit rate that still fits in `free` capacity units at a level; 0 when none does. */
export function largestBitrate(free: number, level: number): number {
  const step = CU_PER_8_KBPS[level];
  return step === undefined || free < step ? 0 : Math.min(1728, Math.floor(free / step) * 8);
}

export type ProblemCode =
  | "id_hex" | "id_zero" | "label" | "label_chars" | "short_label"
  | "no_subchannel" | "no_service" | "subchannel_id" | "subchannel_repeated" | "subchannel_size" | "capacity"
  | "dabplus_uep" | "dab_needs_uep"
  | "sid_repeated" | "no_component" | "components_many" | "missing_subchannel" | "announcements" | "cluster"
  | "range" | "many_subchannels" | "many_services";

export interface Problem {
  code: ProblemCode;
  /** "ensemble", "sub" or "service", and which one. */
  where: "ensemble" | "sub" | "service" | "multiplex";
  index?: number;
}

const HEX4 = /^[0-9a-fA-F]{4}$/;

/** The characters SYNWAVE-MUX can put in a label. */
export function labelCharacters(label: string): boolean {
  return Array.from(label).every((char) => {
    const code = char.codePointAt(0)!;
    return code >= 0x20 && code <= 0x7a && !"$\\^`".includes(char);
  });
}

/** A short label takes its characters from the label, in order. */
export function shortOf(short: string, label: string): boolean {
  if (short.length > 8) return false;
  let at = 0;
  for (const char of short) {
    at = label.indexOf(char, at);
    if (at < 0) return false;
    at += 1;
  }
  return true;
}

const within = (value: number | undefined, low: number, high: number) =>
  value === undefined || (Number.isInteger(value) && value >= low && value <= high);

/** Every way in which the multiplex is wrong; empty when it is right. */
export function problems(document: MultiplexDocument): Problem[] {
  const found: Problem[] = [];
  const names = (where: "ensemble" | "service", identifier: string, label: string, short: string, index?: number) => {
    const at = index === undefined ? { where } : { where, index };
    if (!HEX4.test(identifier)) found.push({ code: "id_hex", ...at });
    else if (Number.parseInt(identifier, 16) === 0) found.push({ code: "id_zero", ...at });
    if (label.length < 1 || label.length > 16) found.push({ code: "label", ...at });
    else if (!labelCharacters(label)) found.push({ code: "label_chars", ...at });
    else if (short.length < 1 || !shortOf(short, label)) found.push({ code: "short_label", ...at });
  };
  const { ensemble, subchannels, services } = document;
  names("ensemble", ensemble.id, ensemble.label, ensemble.short_label);
  if (ensemble.ecc !== undefined && !/^(?!00)[0-9a-fA-F]{2}$/.test(ensemble.ecc)) found.push({ code: "range", where: "ensemble" });
  if (!within(ensemble.lto_half_hours, -24, 24) || !within(ensemble.international_table, 0, 255)) found.push({ code: "range", where: "ensemble" });
  if (subchannels.length === 0) found.push({ code: "no_subchannel", where: "multiplex" });
  if (subchannels.length > 64) found.push({ code: "many_subchannels", where: "multiplex" });
  const ids = new Set<number>();
  subchannels.forEach((item, index) => {
    if (!within(item.id, 0, 63)) found.push({ code: "subchannel_id", where: "sub", index });
    else if (ids.has(item.id)) found.push({ code: "subchannel_repeated", where: "sub", index });
    ids.add(item.id);
    if (sizeCu(item.bitrate_kbps, item.level, item.protection) === null) found.push({ code: "subchannel_size", where: "sub", index });
  });
  if (usedCu(document) > CAPACITY_CU) found.push({ code: "capacity", where: "multiplex" });
  if (services.length === 0) found.push({ code: "no_service", where: "multiplex" });
  if (services.length > 64) found.push({ code: "many_services", where: "multiplex" });
  const sids = new Set<string>();
  services.forEach((item, index) => {
    const at = { where: "service" as const, index };
    names("service", item.sid, item.label, item.short_label, index);
    const sid = item.sid.toUpperCase();
    if (sids.has(sid)) found.push({ code: "sid_repeated", ...at });
    sids.add(sid);
    if (item.components.length === 0) found.push({ code: "no_component", ...at });
    if (item.components.length > 12) found.push({ code: "components_many", ...at });
    if (item.components.some((part) => !ids.has(part.subchannel))) found.push({ code: "missing_subchannel", ...at });
    // DAB+ uses equal protection; DAB audio uses unequal protection at the bit rates of table 8.
    for (const part of item.components) {
      for (const channel of subchannels) {
        if (channel.id !== part.subchannel) continue;
        const unequal = channel.protection === "uep";
        if (part.type === "dab+" && unequal) found.push({ code: "dabplus_uep", ...at });
        if (part.type === "dab" && !unequal && UEP_CU[channel.bitrate_kbps] !== undefined) found.push({ code: "dab_needs_uep", ...at });
      }
    }
    if (!within(item.language, 0, 255) || !within(item.programme_type, 0, 31)) found.push({ code: "range", ...at });
    const clusters = item.clusters ?? [];
    if (((item.announcements?.length ?? 0) > 0) !== clusters.length > 0) found.push({ code: "announcements", ...at });
    if (clusters.length > 23 || clusters.some((cluster) => !within(cluster, 1, 254))) found.push({ code: "cluster", ...at });
  });
  return found;
}

// ---- Files ----------------------------------------------------------------

const onOff = (value: boolean) => (value ? "on" : "off");
const line = (key: string, value: string | number | undefined) => (value === undefined || value === "" ? [] : [`${key} = ${value}`]);
/** A value of the text form is one line. */
const oneLine = (text: string) => text.replace(/[\r\n]+/g, " ");

/** The multiplex.conf of SYNWAVE-MUX. */
export function toMuxConfig(document: MultiplexDocument): string {
  const { ensemble } = document;
  const sections: string[][] = [[
    "[ensemble]",
    ...line("id", ensemble.id.toUpperCase()),
    ...line("label", oneLine(ensemble.label)),
    ...line("short_label", oneLine(ensemble.short_label)),
    ...line("ecc", ensemble.ecc?.toUpperCase()),
    ...line("lto_half_hours", ensemble.lto_half_hours),
    ...line("international_table", ensemble.international_table),
    ...(ensemble.date_time === undefined ? [] : [`date_time = ${onOff(ensemble.date_time)}`]),
    ...(ensemble.alarm === undefined ? [] : [`alarm = ${onOff(ensemble.alarm)}`]),
  ]];
  for (const item of document.subchannels) {
    sections.push([`[subchannel ${item.id}]`, `bitrate_kbps = ${item.bitrate_kbps}`, ...line("protection", item.protection), `level = ${item.level}`]);
  }
  for (const item of document.services) {
    sections.push([
      `[service ${item.sid.toUpperCase()}]`,
      ...line("label", oneLine(item.label)),
      ...line("short_label", oneLine(item.short_label)),
      // SYNWAVE-MUX reads the language code in hexadecimal.
      ...line("language", item.language?.toString(16).toUpperCase().padStart(2, "0")),
      ...line("programme_type", item.programme_type),
      ...line("announcements", item.announcements?.join(", ")),
      ...line("clusters", item.clusters?.join(", ")),
      ...(item.slideshow === undefined ? [] : [`slideshow = ${onOff(item.slideshow)}`]),
      ...item.components.map((part) => `component = ${part.subchannel} ${part.type}`),
    ]);
  }
  return `${sections.map((section) => section.join("\n")).join("\n\n")}\n`;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const onlyKeys = (value: Record<string, unknown>, allowed: readonly string[]) => Object.keys(value).every((key) => allowed.includes(key));
const isText = (value: unknown) => typeof value === "string";
const isWhole = (value: unknown) => Number.isInteger(value);
const isBool = (value: unknown) => typeof value === "boolean";
const maybe = (value: unknown, test: (value: unknown) => boolean) => value === undefined || test(value);
const listOf = (value: unknown, test: (value: unknown) => boolean) => Array.isArray(value) && value.every(test);

/** Whether a parsed JSON value has the shape of the document. Whether it is right is what `problems` says. */
export function isDocument(value: unknown): value is MultiplexDocument {
  if (!isRecord(value) || !onlyKeys(value, ["schema_version", "ensemble", "subchannels", "services"]) || value.schema_version !== "1.0") return false;
  const ensemble = value.ensemble;
  if (!isRecord(ensemble) || !onlyKeys(ensemble, ["id", "label", "short_label", "ecc", "lto_half_hours", "international_table", "date_time", "alarm"])) return false;
  if (![ensemble.id, ensemble.label, ensemble.short_label].every(isText) || !maybe(ensemble.ecc, isText)) return false;
  if (!maybe(ensemble.lto_half_hours, isWhole) || !maybe(ensemble.international_table, isWhole)) return false;
  if (!maybe(ensemble.date_time, isBool) || !maybe(ensemble.alarm, isBool)) return false;
  return listOf(value.subchannels, (item) => isRecord(item) && onlyKeys(item, ["id", "bitrate_kbps", "protection", "level"])
    && [item.id, item.bitrate_kbps, item.level].every(isWhole) && maybe(item.protection, (one) => PROTECTIONS.includes(one as Protection)))
    && listOf(value.services, (item) => isRecord(item)
      && onlyKeys(item, ["sid", "label", "short_label", "language", "programme_type", "clusters", "announcements", "slideshow", "components"])
      && [item.sid, item.label, item.short_label].every(isText)
      && maybe(item.language, isWhole) && maybe(item.programme_type, isWhole) && maybe(item.slideshow, isBool)
      && maybe(item.clusters, (list) => listOf(list, isWhole))
      && maybe(item.announcements, (list) => listOf(list, (one) => ANNOUNCEMENT_TYPES.includes(one as AnnouncementType)))
      && listOf(item.components, (part) => isRecord(part) && onlyKeys(part, ["subchannel", "type"])
        && isWhole(part.subchannel) && COMPONENT_TYPES.includes(part.type as ComponentType)));
}

function parseNumber(value: string, radix: 10 | 16): number {
  const pattern = radix === 16 ? /^[0-9a-fA-F]+$/ : /^-?\d+$/;
  return pattern.test(value) ? Number.parseInt(value, radix) : Number.NaN;
}

/** Reads a multiplex.conf; null when a line is not understood (nothing is guessed or dropped). */
export function fromMuxConfig(text: string): MultiplexDocument | null {
  const document = emptyMultiplex();
  document.ensemble.id = "";
  let target: Record<string, unknown> | null = null;
  let kind = "";
  let ensembles = 0;
  for (const raw of text.split("\n")) {
    const content = raw.trim();
    if (content === "" || content.startsWith("#")) continue;
    const section = /^\[\s*(ensemble|subchannel|service)(?:\s+([0-9a-fA-F]+))?\s*\]$/.exec(content);
    if (section) {
      const [, name, argument] = section;
      kind = name!;
      if (kind === "ensemble") {
        if (argument !== undefined || ++ensembles > 1) return null;
        target = document.ensemble as unknown as Record<string, unknown>;
      } else if (argument === undefined) return null;
      else if (kind === "subchannel") {
        const id = parseNumber(argument, 10);
        if (Number.isNaN(id)) return null;
        const item: MuxSubchannel = { id, bitrate_kbps: 0, level: 3 };
        document.subchannels.push(item);
        target = item as unknown as Record<string, unknown>;
      } else {
        const item: MuxService = { sid: argument.toUpperCase().padStart(4, "0"), label: "", short_label: "", components: [] };
        document.services.push(item);
        target = item as unknown as Record<string, unknown>;
      }
      continue;
    }
    const equals = content.indexOf("=");
    if (equals < 0 || target === null) return null;
    const key = content.slice(0, equals).trim();
    const value = content.slice(equals + 1).trim();
    const flag = value === "on" || value === "true" || value === "yes" || value === "1" ? true
      : value === "off" || value === "false" || value === "no" || value === "0" ? false : null;
    const numbers = () => value.split(",").map((part) => parseNumber(part.trim(), 10));
    const whole = (radix: 10 | 16) => {
      const number = parseNumber(value, radix);
      if (Number.isNaN(number)) return false;
      target![key] = number;
      return true;
    };
    let ok = true;
    if (key === "label" || key === "short_label") target[key] = value;
    else if (kind === "ensemble" && (key === "id" || key === "ecc")) target[key] = value.toUpperCase();
    else if (kind === "ensemble" && (key === "lto_half_hours" || key === "international_table")) ok = whole(10);
    else if (kind === "ensemble" && (key === "date_time" || key === "alarm")) ok = flag !== null && (target[key] = flag, true);
    // The count of reconfigurations belongs to the running multiplexer, not to this document.
    else if (kind === "ensemble" && key === "reconfiguration_count") ok = false;
    else if (kind === "subchannel" && (key === "bitrate_kbps" || key === "level")) ok = whole(10);
    else if (kind === "subchannel" && key === "protection") ok = PROTECTIONS.includes(value as Protection) && (target[key] = value, true);
    else if (kind === "service" && key === "language") ok = whole(16);
    else if (kind === "service" && key === "programme_type") ok = whole(10);
    else if (kind === "service" && key === "slideshow") ok = flag !== null && (target[key] = flag, true);
    else if (kind === "service" && key === "clusters") {
      const list = numbers();
      ok = !list.some(Number.isNaN);
      target[key] = list;
    } else if (kind === "service" && key === "announcements") {
      const list = value.split(",").map((part) => part.trim());
      ok = list.every((one) => ANNOUNCEMENT_TYPES.includes(one as AnnouncementType));
      target[key] = list;
    } else if (kind === "service" && key === "component") {
      const part = /^(\d+)\s+(dab\+|dab)$/.exec(value);
      ok = part !== null;
      if (part) (target as unknown as MuxService).components.push({ subchannel: Number(part[1]), type: part[2] as ComponentType });
    } else ok = false;
    if (!ok) return null;
  }
  return ensembles === 1 && isDocument(document) ? document : null;
}

/** A file chosen by the person: the JSON document or a multiplex.conf; null when it is neither. */
export function readMultiplex(text: string): MultiplexDocument | null {
  const content = text.replace(/^\uFEFF/, "").trim();
  if (content.startsWith("{")) {
    try {
      const parsed: unknown = JSON.parse(content);
      return isDocument(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return fromMuxConfig(content);
}

const DRAFT_KEY = "synwave.studio.multiplex";

/** The draft of this browser; a new document when there is none that can be read. */
export function savedDraft(): MultiplexDocument {
  try {
    return readMultiplex(globalThis.localStorage?.getItem(DRAFT_KEY) ?? "") ?? emptyMultiplex();
  } catch {
    return emptyMultiplex();
  }
}

export function saveDraft(document: MultiplexDocument): void {
  try {
    globalThis.localStorage?.setItem(DRAFT_KEY, JSON.stringify(document));
  } catch {
    // The draft then lasts for this page only.
  }
}
