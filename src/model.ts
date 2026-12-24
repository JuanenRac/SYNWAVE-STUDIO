// =============================================================================
// SYNWAVE - src/model.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The rules of the views, without React: what may still be believed, which
// order makes sense in each state and what a valid setting is.
import { MUTE_STATUSES, TX_STATUSES } from "./api/types";
import type { Action, Alarm, ConfigState, Identity, MuteStatus, Quality, Reading, ServerEvent, Settings, SettingValue, Transmitter, TxStatus } from "./api/types";
import type { TransactionStep } from "./api/client";

/** Display rules of Studio, not limits of the equipment: after this long without news, what is shown is old. */
export const STATE_STALE_MS = 6000;
export const TELEMETRY_STALE_MS = 3000;
export const EVENTS_SHOWN = 200;
export const SETTINGS_MAX = 64;

export interface ShownReading {
  reading: Reading;
  quality: Quality;
  /** Age of the value now, or null when it has none. */
  ageMs: number | null;
}

/** A reading as it may be shown after `sinceReceivedMs`: a good value that stops arriving becomes STALE. */
export function shownReading(reading: Reading, sinceReceivedMs: number): ShownReading {
  const limit = Math.max(TELEMETRY_STALE_MS, 3 * (reading.sample_period_ms ?? 0));
  const quality: Quality = reading.quality === "VALID" && sinceReceivedMs > limit ? "STALE" : reading.quality;
  const ageMs = reading.age_ms === undefined ? null : reading.age_ms + Math.max(0, sinceReceivedMs);
  return { reading, quality, ageMs };
}

/** Only a good or an old value is written; any other quality has no value to show. */
export function shownValue({ reading, quality }: ShownReading): string | null {
  if ((quality !== "VALID" && quality !== "STALE") || reading.value === null) return null;
  return String(reading.value);
}

export function isFresh(receivedAt: number | null, now: number): boolean {
  return receivedAt !== null && now - receivedAt <= STATE_STALE_MS;
}

export interface TelemetrySummary {
  total: number;
  valid: number;
  /** Good values that stopped arriving (or that the server itself called stale). */
  stale: number;
  /** Any other quality: no value to rely on. */
  unusable: number;
  /** Seconds since the last telemetry arrived, or null when none has. */
  lastSeconds: number | null;
}

/** What the panel says of the telemetry as a whole, judged with the same rule as each row. */
export function summarizeReadings(readings: Reading[], sinceReceivedMs: number): TelemetrySummary {
  const summary: TelemetrySummary = {
    total: readings.length, valid: 0, stale: 0, unusable: 0,
    lastSeconds: Number.isFinite(sinceReceivedMs) ? Math.max(0, Math.round(sinceReceivedMs / 1000)) : null,
  };
  for (const reading of readings) {
    const { quality } = shownReading(reading, sinceReceivedMs);
    if (quality === "VALID") summary.valid += 1;
    else if (quality === "STALE") summary.stale += 1;
    else summary.unusable += 1;
  }
  return summary;
}

/** What may be said of a request to mute. NO_REPORT: none was made, or the server does not track it. */
export type MuteState = MuteStatus | "NO_REPORT" | "UNKNOWN";

/**
 * The state of the request to mute, from a transmitter view that is still fresh (undefined when it is not). A confirmation
 * is shown only while the RF condition says muted too; anything not understood is UNKNOWN.
 */
export function muteState(transmitter: Transmitter | undefined): MuteState {
  if (transmitter === undefined) return "UNKNOWN";
  const request = transmitter.mute_request;
  if (request === undefined) return "NO_REPORT";
  const status = MUTE_STATUSES.find((known) => known === request?.status);
  if (status === undefined) return "UNKNOWN";
  if (status === "CONFIRMED" && transmitter.rf_condition !== "MUTED" && transmitter.rf_condition !== "FAULT-MUTED") return "UNCONFIRMED";
  return status;
}

/** What may be said of an order to arm or activate. ENDED: an arming that was confirmed and is no longer in force. */
export type OrderState = TxStatus | "ENDED" | "UNKNOWN";

/**
 * The state of the last order, from a transmitter view that is still fresh (undefined when it is not); null when there is
 * none. A confirmed activation is shown only while the unit still reads on air; anything not understood is UNKNOWN.
 */
export function orderState(transmitter: Transmitter | undefined): OrderState | null {
  if (transmitter === undefined) return "UNKNOWN";
  const request = transmitter.tx_request;
  if (request === undefined) return null;
  const status = TX_STATUSES.find((known) => known === request?.status);
  if (status === undefined) return "UNKNOWN";
  if (status !== "CONFIRMED") return status;
  if (request.kind === "arm") return transmitter.arm === undefined ? "ENDED" : "CONFIRMED";
  return transmitter.canonical_state === "TX_ACTIVE" && transmitter.rf_condition === "ACTIVE" ? "CONFIRMED" : "UNCONFIRMED";
}

/** Seconds an arming has left, counted on the clock of the server when it gives its time; the server has the last word. */
export function secondsLeft(expiresAt: string, serverAt: number | undefined, receivedAt: number | null, now: number): number | null {
  const reference = serverAt !== undefined && Number.isFinite(serverAt) && receivedAt !== null ? serverAt + (now - receivedAt) : now;
  const left = (Date.parse(expiresAt) - reference) / 1000;
  return Number.isFinite(left) ? Math.max(0, Math.floor(left)) : null;
}

/** Whether an action is offered: only when the server said the role may do it. The server still checks. */
export function may(identity: Identity | null, action: Action): boolean {
  return identity?.permissions.includes(action) ?? false;
}

const RANK ={ CRITICAL: 3, ERROR: 2, WARNING: 1, INFO: 0 } as const;

/** A role that reads the audit and nothing else: the status routes and the live channel are closed to it. */
export function auditOnly(identity: Identity | null): boolean {
  return may(identity, "audit") && !may(identity, "read");
}

/** Active alarms first, the most severe and newest at the top; then the closed ones. */
export function sortAlarms(alarms: Alarm[]): Alarm[] {
  return [...alarms].sort((a, b) =>
    Number(b.active) - Number(a.active) || RANK[b.severity] - RANK[a.severity] || b.started_at.localeCompare(a.started_at));
}

/** How long a closed alarm was open, as hours:minutes:seconds. */
export function openFor(alarm: Alarm): string {
  const seconds = Math.max(0, Math.round((Date.parse(alarm.updated_at) - Date.parse(alarm.started_at)) / 1000)) || 0;
  const two = (value: number) => String(value).padStart(2, "0");
  return `${Math.floor(seconds / 3600)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
}

/** Newest first, without repeats, bounded. Events of another boot are dropped. */
export function mergeEvents(known: ServerEvent[], incoming: ServerEvent[], bootId: string): ServerEvent[] {
  const bySequence = new Map<number, ServerEvent>();
  for (const event of [...known, ...incoming]) if (event.boot_id === bootId) bySequence.set(event.sequence, event);
  return [...bySequence.values()].sort((a, b) => b.sequence - a.sequence).slice(0, EVENTS_SHOWN);
}

/** The steps the server accepts from each state; a commit also has its guards, which only the server can judge. */
const STEPS: Partial<Record<ConfigState, TransactionStep[]>> = {
  CREATED: ["stage", "abort"],
  STAGED: ["validate", "abort"],
  VALIDATED: ["prepare", "abort"],
  PREPARED: ["commit", "abort"],
};

export function stepsFor(state: ConfigState): TransactionStep[] {
  return STEPS[state] ?? [];
}

export type SettingType = "number" | "text" | "boolean";

export interface SettingRow {
  name: string;
  type: SettingType;
  value: string;
}

const NAME = /^[a-z][a-z0-9_.]{0,63}$/;

/** The settings of the rows, or null when a name or a value is not accepted by the API. */
export function settingsFrom(rows: SettingRow[]): Settings | null {
  if (rows.length === 0 || rows.length > SETTINGS_MAX) return null;
  const settings: Settings = {};
  for (const row of rows) {
    let value: SettingValue;
    if (row.type === "number") {
      value = Number(row.value);
      if (row.value.trim() === "" || !Number.isFinite(value)) return null;
    } else if (row.type === "boolean") {
      if (row.value !== "true" && row.value !== "false") return null;
      value = row.value === "true";
    } else {
      if (row.value.length > 256) return null;
      value = row.value;
    }
    if (!NAME.test(row.name) || Object.hasOwn(settings, row.name)) return null;
    settings[row.name] = value;
  }
  return settings;
}
