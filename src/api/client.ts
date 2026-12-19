// =============================================================================
// SYNWAVE - src/api/client.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Reads and orders of the server. The token travels only in the Authorization
// header, never in an address. No order here leads to transmission.
import {
  API_CODES, type Alarm, type Answer, type ApiCode, type Reading, type ServerEvent, type Settings, type SystemView, type Transaction,
} from "./types";

export type FailureCode = ApiCode | "NETWORK";

export class ApiFailure extends Error {
  readonly code: FailureCode;
  readonly details: Record<string, unknown>;

  constructor(code: FailureCode, message: string = code, details: Record<string, unknown> = {}) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

export interface Session {
  /** The user name of the token in the security file of the server: every order has to carry it. */
  actor: string;
  token: string;
}

export const TRANSACTION_STEPS = ["stage", "validate", "prepare", "commit", "abort"] as const;
export type TransactionStep = (typeof TRANSACTION_STEPS)[number];

/** A new identifier; randomUUID only exists in secure contexts. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

interface Envelope {
  status?: string;
  system_boot_id?: string;
  config_generation?: number;
  data?: unknown;
  error?: { code?: string; message?: string; details?: Record<string, unknown> };
}

export class Client {
  readonly session: Session;
  private readonly base: string;
  private readonly transport: typeof fetch;

  constructor(session: Session, base = "", transport: typeof fetch = (...args) => fetch(...args)) {
    this.session = session;
    this.base = base;
    this.transport = transport;
  }

  private async request<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<Answer<T>> {
    let envelope: Envelope;
    let ok: boolean;
    try {
      const response = await this.transport(this.base + path, {
        method,
        headers: { Authorization: `Bearer ${this.session.token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      ok = response.ok;
      envelope = (await response.json()) as Envelope;
    } catch {
      throw new ApiFailure("NETWORK");
    }
    if (!ok || envelope.status !== "ok") {
      const error = envelope.error;
      const code = API_CODES.find((known) => known === error?.code) ?? "INTERNAL_FAULT";
      throw new ApiFailure(code, error?.message, error?.details);
    }
    return { data: envelope.data as T, boot_id: envelope.system_boot_id ?? "", config_generation: envelope.config_generation ?? 0 };
  }

  private async order<T>(path: string, action: string, target: string, parameters?: Record<string, unknown>): Promise<T> {
    const command = {
      command_id: newId(),
      actor: this.session.actor,
      target,
      action,
      timestamp_utc: new Date().toISOString(),
      ...(parameters === undefined ? {} : { parameters }),
    };
    const answer = await this.request<{ resource: T }>("POST", path, command);
    return answer.data.resource;
  }

  system() {
    return this.request<SystemView>("GET", "/api/v1/system");
  }

  telemetry() {
    return this.request<{ readings: Reading[] }>("GET", "/api/v1/telemetry");
  }

  alarms() {
    return this.request<{ alarms: Alarm[] }>("GET", "/api/v1/alarms");
  }

  eventsAfter(bootId: string, sequence: number) {
    return this.request<{ snapshot_required: boolean; events: ServerEvent[] }>(
      "GET", `/api/v1/events?boot_id=${encodeURIComponent(bootId)}&sequence=${sequence}`);
  }

  configuration() {
    return this.request<{ generation: number; settings: Settings }>("GET", "/api/v1/configs");
  }

  transaction(id: string) {
    return this.request<Transaction>("GET", `/api/v1/config-transactions/${encodeURIComponent(id)}`);
  }

  acknowledge(alarmId: string) {
    return this.order<Alarm>(`/api/v1/alarms/${encodeURIComponent(alarmId)}/acknowledge`, "alarm.acknowledge", alarmId);
  }

  createTransaction(txnId: string, baseGeneration: number, settings: Settings) {
    return this.order<Transaction>("/api/v1/config-transactions", "config.create", "config", {
      txn_id: txnId, base_generation: baseGeneration, settings,
    });
  }

  step(txnId: string, step: TransactionStep) {
    return this.order<Transaction>(`/api/v1/config-transactions/${encodeURIComponent(txnId)}/${step}`, `config.${step}`, txnId);
  }
}
