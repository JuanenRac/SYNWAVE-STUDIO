// =============================================================================
// SYNWAVE - src/testServer.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// For the tests only: answers shaped like those of SYNWAVE-SERVER, and a live
// channel driven by hand. The real server is exercised in server.e2e.test.ts.
import type { Socket } from "./api/live";
import { ACTIONS, type Action, type Alarm, type Reading, type SystemView, type Transaction } from "./api/types";

export const reading: Reading = {
  metric_id: "sim.supply.voltage", source_id: "simulator", value: 12, unit: "V", quality: "VALID", sample_period_ms: 1000, age_ms: 0,
};

export const alarm: Alarm = {
  alarm_id: "a1", code: "SIM_SENSOR_FAULT", severity: "WARNING", source: "simulator", started_at: "2000-01-01T10:00:00Z",
  updated_at: "2000-01-01T10:00:00Z", active: true, latched: false,
};

export const system: SystemView = {
  health: "ONLINE",
  transmitter: { state: "STOPPED", rf_condition: "MUTED", transmit: "inhibited", blockers: ["TX_REQUEST"] },
  config_generation: 0,
  simulated: true,
};

export class FakeServer {
  readonly requests: { method: string; path: string; authorization: string; body?: Record<string, unknown> }[] = [];
  token = "good-token";
  boot = "boot-1";
  role = "engineer";
  /** Everything by default, so that a test narrows it to the case it looks at. */
  permissions: Action[] = [...ACTIONS];
  alarms: Alarm[] = [alarm];
  transaction: Transaction | null = null;
  /** path fragment -> error code to answer with. */
  refuse: Record<string, string> = {};

  readonly fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input);
    const headers = init.headers as Record<string, string>;
    const body = typeof init.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
    this.requests.push({ method: init.method ?? "GET", path, authorization: headers.Authorization ?? "", ...(body ? { body } : {}) });
    const answer = (status: number, rest: Record<string, unknown>) =>
      new Response(JSON.stringify({ system_boot_id: this.boot, config_generation: 0, status: status < 300 ? "ok" : "error", ...rest }), { status });
    if (headers.Authorization !== `Bearer ${this.token}`) return answer(401, { error: { code: "UNAUTHENTICATED" } });
    const refused = Object.entries(this.refuse).find(([part]) => path.includes(part));
    if (refused) return answer(403, { error: { code: refused[1], details: { blockers: ["MUTE_CONFIRMED"] } } });
    return answer(200, { data: this.data(path, body) });
  }) as typeof fetch;

  private data(path: string, body?: Record<string, unknown>): unknown {
    if (path.endsWith("/me")) return { actor: "maria", role: this.role, permissions: this.permissions };
    if (path.endsWith("/rf/inhibit")) return { resource: system.transmitter };
    if (path.endsWith("/clear-fault")) {
      this.alarms = this.alarms.map((item) => (item.alarm_id === body?.target ? { ...item, active: false } : item));
      return { resource: this.alarms[0] };
    }
    if (path.endsWith("/system")) return system;
    if (path.endsWith("/telemetry")) return { readings: [reading] };
    if (path.endsWith("/alarms")) return { alarms: this.alarms };
    if (path.endsWith("/configs")) return { generation: 0, settings: {} };
    if (path.includes("/events")) return { snapshot_required: false, events: [] };
    if (path.endsWith("/acknowledge")) {
      this.alarms = this.alarms.map((item) => ({ ...item, acknowledged_by: String(body?.actor) }));
      return { resource: this.alarms[0] };
    }
    if (path.endsWith("/config-transactions") && body) {
      const parameters = body.parameters as { txn_id: string };
      this.transaction = {
        txn_id: parameters.txn_id, boot_id: "boot-1", base_generation: 0, target_generation: 1, payload_digest: "d", state: "CREATED", report: [],
      };
      return { resource: this.transaction };
    }
    const step = /\/(stage|validate|prepare|commit|abort)$/.exec(path)?.[1];
    if (step && this.transaction) {
      const next = { stage: "STAGED", validate: "VALIDATED", prepare: "PREPARED", commit: "COMPLETE", abort: "ABORTED" } as const;
      this.transaction = { ...this.transaction, state: next[step as keyof typeof next] };
      return { resource: this.transaction };
    }
    return this.transaction;
  }
}

export class FakeSocket implements Socket {
  static last: FakeSocket | null = null;
  readonly sent: string[] = [];
  closed = false;
  onopen: (() => void) | null = null;
  onmessage: ((message: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;

  constructor(readonly url: string) {
    FakeSocket.last = this;
  }

  send(data: string) {
    this.sent.push(data);
  }

  close() {
    this.closed = true;
    this.onclose?.();
  }

  receive(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
}
