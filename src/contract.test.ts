// @vitest-environment node
// =============================================================================
// SYNWAVE - src/contract.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Contract test: the client of Studio (src/api/client.ts) against the routes of the
// OpenAPI contract of SYNWAVE-CORE and, when a checkout of SYNWAVE-SDK is next to this
// one (or SYNWAVE_SDK_DIR points at it), against the TypeScript client of the SDK too.
// It fails when the two clients differ in route, method, query, command body or the way
// an error is read. Everything is simulated: nothing is transmitted.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiFailure, Client } from "./api/client";
import { API_CODES } from "./api/types";

interface Case {
  name: string;
  method: "GET" | "POST";
  /** Path with query, as it has to reach the server. */
  path: string;
  /** OpenAPI path template, for the cross-check with the contract. */
  template: string;
  /** For a command: x-synwave-action, x-synwave-target and the keys of parameters. */
  action?: string;
  target?: string;
  parameters?: string[];
  studio: (client: Client) => Promise<unknown>;
  sdk: (client: any) => Promise<unknown>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const SETTINGS = { "rf.level": 10 };
const STEPS = ["stage", "validate", "prepare", "commit", "abort"] as const;

const CASES: Case[] = [
  { name: "me", method: "GET", path: "/api/v1/me", template: "/api/v1/me", studio: (c) => c.identify(), sdk: (s) => s.me() },
  { name: "system", method: "GET", path: "/api/v1/system", template: "/api/v1/system", studio: (c) => c.system(), sdk: (s) => s.system() },
  { name: "telemetry", method: "GET", path: "/api/v1/telemetry", template: "/api/v1/telemetry", studio: (c) => c.telemetry(), sdk: (s) => s.telemetry() },
  { name: "alarms", method: "GET", path: "/api/v1/alarms", template: "/api/v1/alarms", studio: (c) => c.alarms(), sdk: (s) => s.alarms() },
  { name: "configs", method: "GET", path: "/api/v1/configs", template: "/api/v1/configs", studio: (c) => c.configuration(), sdk: (s) => s.configs() },
  {
    name: "events", method: "GET", path: "/api/v1/events?boot_id=boot-1&sequence=7", template: "/api/v1/events",
    studio: (c) => c.eventsAfter("boot-1", 7), sdk: (s) => s.events("boot-1", 7),
  },
  {
    name: "transaction", method: "GET", path: "/api/v1/config-transactions/t%2F1", template: "/api/v1/config-transactions/{id}",
    studio: (c) => c.transaction("t/1"), sdk: (s) => s.configTransaction("t/1"),
  },
  {
    name: "acknowledge", method: "POST", path: "/api/v1/alarms/a%2F1/acknowledge", template: "/api/v1/alarms/{id}/acknowledge",
    action: "alarm.acknowledge", target: "a/1", studio: (c) => c.acknowledge("a/1"), sdk: (s) => s.acknowledgeAlarm("a/1"),
  },
  {
    name: "inhibit", method: "POST", path: "/api/v1/rf/inhibit", template: "/api/v1/rf/inhibit",
    action: "rf.inhibit", target: "rf", studio: (c) => c.inhibit(), sdk: (s) => s.inhibitRf(),
  },
  {
    name: "clear-fault", method: "POST", path: "/api/v1/maintenance/clear-fault", template: "/api/v1/maintenance/clear-fault",
    action: "fault.clear", target: "a1", parameters: ["alarm_id"], studio: (c) => c.clearFault("a1"), sdk: (s) => s.clearFault("a1"),
  },
  {
    name: "create-transaction", method: "POST", path: "/api/v1/config-transactions", template: "/api/v1/config-transactions",
    action: "config.create", target: "config", parameters: ["base_generation", "settings", "txn_id"],
    studio: (c) => c.createTransaction("t1", 3, SETTINGS), sdk: (s) => s.createConfigTransaction(SETTINGS, { txnId: "t1", baseGeneration: 3 }),
  },
  ...(["", "Spectrum", "Waterfall", "Fm", "Dab"] as const).map((part): Case => {
    const path = `/api/v1/analyzer${part === "" ? "" : `/${part.toLowerCase()}`}`;
    const method = `analyzer${part}` as const;
    return { name: method, method: "GET", path, template: path, studio: (c) => c[method](), sdk: (s) => s[method]() };
  }),
  {
    name: "notifications", method: "GET", path: "/api/v1/notifications", template: "/api/v1/notifications",
    studio: (c) => c.notifications(), sdk: (s) => s.notifications(),
  },
  {
    name: "notifications-test", method: "POST", path: "/api/v1/notifications/test", template: "/api/v1/notifications/test",
    action: "notifications.test", target: "webhook", parameters: ["channel"],
    studio: (c) => c.testNotification("webhook"), sdk: (s) => s.testNotification("webhook"),
  },
  { name: "fm", method: "GET", path: "/api/v1/telemetry/fm", template: "/api/v1/telemetry/fm", studio: (c) => c.fm(), sdk: (s) => s.fmTelemetry() },
  { name: "dab", method: "GET", path: "/api/v1/telemetry/dab", template: "/api/v1/telemetry/dab", studio: (c) => c.dab(), sdk: (s) => s.dabTelemetry() },
  { name: "settings", method: "GET", path: "/api/v1/settings", template: "/api/v1/settings", studio: (c) => c.settings(), sdk: (s) => s.settings() },
  {
    name: "settings-catalog", method: "GET", path: "/api/v1/settings/catalog", template: "/api/v1/settings/catalog",
    studio: (c) => c.settingsCatalog(), sdk: (s) => s.settingsCatalog(),
  },
  {
    name: "settings-write", method: "POST", path: "/api/v1/settings", template: "/api/v1/settings", action: "settings.write", target: "settings",
    parameters: ["base_generation", "changes", "confirm"],
    studio: (c) => c.writeSettings(3, SETTINGS, true), sdk: (s) => s.writeSettings(SETTINGS, { baseGeneration: 3, confirm: true }),
  },
  {
    name: "settings-rollback", method: "POST", path: "/api/v1/settings/rollback", template: "/api/v1/settings/rollback",
    action: "settings.rollback", target: "settings", parameters: ["base_generation", "confirm"],
    studio: (c) => c.rollbackSettings(3, true), sdk: (s) => s.rollbackSettings({ baseGeneration: 3, confirm: true }),
  },
  { name: "capabilities", method: "GET", path: "/api/v1/capabilities", template: "/api/v1/capabilities", studio: (c) => c.capabilities(), sdk: (s) => s.capabilities() },
  {
    name: "arm-request", method: "POST", path: "/api/v1/transmitter/arm-request", template: "/api/v1/transmitter/arm-request",
    action: "transmitter.arm", target: "transmitter", parameters: ["boot_id", "config_generation", "destination"],
    studio: (c) => c.requestArm(3, "boot-1", "LOAD"), sdk: (s) => s.armRequest("LOAD", { configGeneration: 3, bootId: "boot-1" }),
  },
  {
    name: "activate-request", method: "POST", path: "/api/v1/transmitter/activate-request", template: "/api/v1/transmitter/activate-request",
    action: "transmitter.activate", target: "transmitter", parameters: ["arm_id", "summary_digest"],
    studio: (c) => c.requestActivate("a-1", "sha256:00"), sdk: (s) => s.activateRequest("a-1", "sha256:00"),
  },
  {
    name: "transmitter-stop", method: "POST", path: "/api/v1/transmitter/stop", template: "/api/v1/transmitter/stop",
    action: "transmitter.stop", target: "transmitter", studio: (c) => c.stopTransmitter(), sdk: (s) => s.stopTransmitter(),
  },
  {
    name: "holdover-renew", method: "POST", path: "/api/v1/clock/holdover/renew", template: "/api/v1/clock/holdover/renew",
    action: "holdover.renew", target: "clock", parameters: ["confirm"], studio: (c) => c.renewHoldover(), sdk: (s) => s.renewHoldover(true),
  },
  {
    name: "dab-multiplex", method: "GET", path: "/api/v1/dab/multiplex", template: "/api/v1/dab/multiplex",
    studio: (c) => c.dabMultiplex(), sdk: (s) => s.dabMultiplex(),
  },
  {
    name: "dab-multiplex-apply", method: "POST", path: "/api/v1/dab/multiplex", template: "/api/v1/dab/multiplex",
    action: "multiplex.apply", target: "multiplex", parameters: ["confirm", "multiplex"],
    studio: (c) => c.applyDabMultiplex("[ensemble]"), sdk: (s) => s.applyDabMultiplex("[ensemble]", true),
  },
  {
    name: "dab-multiplex-revert", method: "POST", path: "/api/v1/dab/multiplex/revert", template: "/api/v1/dab/multiplex/revert",
    action: "multiplex.revert", target: "multiplex", parameters: ["confirm"],
    studio: (c) => c.revertDabMultiplex(), sdk: (s) => s.revertDabMultiplex(true),
  },
  {
    name: "level-ceiling", method: "GET", path: "/api/v1/transmitter/level-ceiling", template: "/api/v1/transmitter/level-ceiling",
    studio: (c) => c.levelCeiling(), sdk: (s) => s.levelCeiling(),
  },
  {
    name: "level-ceiling-set", method: "POST", path: "/api/v1/transmitter/level-ceiling", template: "/api/v1/transmitter/level-ceiling",
    action: "ceiling.set", target: "transmitter", parameters: ["confirm", "level_dbm"],
    studio: (c) => c.setLevelCeiling(3, true), sdk: (s) => s.setLevelCeiling(3, true),
  },
  ...STEPS.map((step): Case => ({
    name: `transaction-${step}`, method: "POST", path: `/api/v1/config-transactions/t1/${step}`,
    template: `/api/v1/config-transactions/{id}/${step}`, action: `config.${step}`, target: "t1",
    studio: (c) => c.step("t1", step),
    sdk: (s) => s[`${step === "abort" ? "abort" : step}ConfigTransaction`]("t1"),
  })),
];

// The HTTP status of each error code, as the contract lists it (x-synwave-errors).
const ERROR_STATUS: Record<string, number> = {
  INVALID_SCHEMA: 400, PAYLOAD_TOO_LARGE: 413, UNAUTHENTICATED: 401, PERMISSION_DENIED: 403, NOT_FOUND: 404, STALE_REVISION: 409,
  STALE_COMMAND: 409, ID_CONFLICT: 409, INVALID_STATE: 409, INCOMPATIBLE_HARDWARE: 422, INTERLOCK_OPEN: 423, RESOURCE_EXHAUSTED: 429,
  RATE_LIMITED: 429, BUSY: 503, INTERNAL_FAULT: 500, LOCAL_ONLY: 423, FAULT_LATCHED: 423, EXPIRED: 409, UNSUPPORTED_CAPABILITY: 422, MODE_NOT_SUPPORTED: 422,
};

interface Seen {
  method: string;
  path: string;
  authorization: string;
  body?: Record<string, unknown>;
}

/** A server that records what it receives and answers like SYNWAVE-SERVER. */
function recorder(refuse?: { status: number; code: string; details?: Record<string, unknown> }) {
  const seen: Seen[] = [];
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input), "http://server.test");
    const headers = init.headers as Record<string, string>;
    const body = typeof init.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
    const request: Seen = { method: init.method ?? "GET", path: url.pathname + url.search, authorization: headers.Authorization ?? "", ...(body ? { body } : {}) };
    seen.push(request);
    const reply = (status: number, rest: Record<string, unknown>) =>
      new Response(JSON.stringify({ system_boot_id: "boot-1", config_generation: 3, status: status < 300 ? "ok" : "error", ...rest }), { status });
    if (url.pathname.endsWith("/me")) return reply(200, { data: { actor: "maria", role: "engineer", permissions: ["read"] } });
    if (refuse) return reply(refuse.status, { error: { code: refuse.code, message: "refused", ...(refuse.details ? { details: refuse.details } : {}) } });
    if (url.pathname.endsWith("/events")) return reply(200, { data: { snapshot_required: false, events: [] } });
    if (url.pathname.endsWith("/system")) return reply(200, { data: { config_generation: 3 } });
    return reply(200, { data: request.method === "POST" ? { resource: {} } : {} });
  }) as typeof fetch;
  return { seen, fetcher };
}

async function loadSdk(): Promise<any | null> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const folder = process.env.SYNWAVE_SDK_DIR ?? resolve(process.cwd(), "..", "SYNWAVE-SDK");
  const file = resolve(folder, "typescript", "src", "client.ts");
  if (!existsSync(file)) return null;
  return import(/* @vite-ignore */ pathToFileURL(file).href);
}

const sdkModule = await loadSdk();
const withSdk = sdkModule === null ? it.skip : it;

afterEach(() => vi.unstubAllGlobals());

/** Only what the contract fixes of a command; the identifier and the time are free. */
function shape(body: Record<string, unknown> | undefined) {
  if (!body) return undefined;
  const { command_id: id, timestamp_utc: stamp, ...rest } = body;
  expect(typeof id === "string" && id.length > 0).toBe(true);
  expect(Number.isNaN(Date.parse(String(stamp)))).toBe(false);
  return rest;
}

async function runStudio(item: Case) {
  const { seen, fetcher } = recorder();
  const client = new Client({ token: "tok" }, "http://server.test", fetcher);
  await item.studio(client);
  return seen;
}

async function runSdk(item: Case) {
  const { seen, fetcher } = recorder();
  vi.stubGlobal("fetch", fetcher);
  const client = new sdkModule.SynwaveClient("http://server.test", "tok");
  await item.sdk(client);
  return seen;
}

describe("Studio client against the contract", () => {
  for (const item of CASES) {
    it(`${item.name}: ${item.method} ${item.template}`, async () => {
      const seen = await runStudio(item);
      const request = seen.at(-1)!;
      expect(request.method).toBe(item.method);
      expect(request.path).toBe(item.path);
      expect(request.authorization).toBe("Bearer tok");
      if (item.action === undefined) {
        expect(request.body).toBeUndefined();
        return;
      }
      const body = shape(request.body)!;
      expect(Object.keys(body).sort()).toEqual([...(item.parameters ? ["parameters"] : []), "action", "actor", "target"].sort());
      expect(body.action).toBe(item.action);
      expect(body.target).toBe(item.target);
      expect(body.actor).toBe("maria");
      if (item.parameters) expect(Object.keys(body.parameters as object).sort()).toEqual(item.parameters);
    });
  }

  it("never puts the token in an address", async () => {
    for (const item of CASES) {
      for (const request of await runStudio(item)) expect(request.path).not.toContain("tok");
    }
  });

  it("has no route towards emission but the two simulated orders and stop", () => {
    // The ceiling of the output level lives under the transmitter; it only limits and never puts anything on air.
    const towards = CASES.filter((item) => /\barm|transmit|tx\.|start/i.test(`${item.action ?? ""} ${item.template}`)
      && !item.template.endsWith("/level-ceiling"));
    expect(towards.map((item) => item.name)).toEqual(["arm-request", "activate-request", "transmitter-stop"]);
  });

  it("reads each error code of the contract with its own code and details", async () => {
    expect(Object.keys(ERROR_STATUS).sort()).toEqual([...API_CODES].sort());
    for (const [code, status] of Object.entries(ERROR_STATUS)) {
      const { fetcher } = recorder({ status, code, details: { blockers: ["MUTE_CONFIRMED"] } });
      const client = new Client({ token: "tok" }, "http://server.test", fetcher);
      const failure = (await client.system().catch((error: unknown) => error)) as ApiFailure;
      expect(failure).toBeInstanceOf(ApiFailure);
      expect(failure.code).toBe(code);
      expect(failure.details.blockers).toEqual(["MUTE_CONFIRMED"]);
    }
  });

  it("maps a code the contract does not list to INTERNAL_FAULT and a dead network to NETWORK", async () => {
    const { fetcher } = recorder({ status: 500, code: "SOMETHING_NEW" });
    const odd = (await new Client({ token: "tok" }, "http://server.test", fetcher).system().catch((error: unknown) => error)) as ApiFailure;
    expect(odd.code).toBe("INTERNAL_FAULT");
    const dead = (async () => { throw new TypeError("down"); }) as typeof fetch;
    const lost = (await new Client({ token: "tok" }, "http://server.test", dead).system().catch((error: unknown) => error)) as ApiFailure;
    expect(lost.code).toBe("NETWORK");
  });
});

describe("Studio client against the OpenAPI file of SYNWAVE-CORE", () => {
  const folder = process.env.SYNWAVE_CORE_DIR ?? resolve(process.cwd(), "..", "SYNWAVE-CORE");
  const file = resolve(folder, "openapi", "synwave-server.yaml");
  const withCore = existsSync(file) ? it : it.skip;

  withCore("lists every route, action and target that the client uses", () => {
    const text = readFileSync(file, "utf8");
    for (const item of CASES) {
      const block = text.split(/^ {2}(?=\/)/m).find((part: string) => part.startsWith(`${item.template}:`));
      expect(block, item.template).toBeDefined();
      expect(block).toMatch(item.method === "GET" ? /^ {4}get:/m : /^ {4}post:/m);
      if (item.action) expect(block).toContain(`x-synwave-action: ${item.action}`);
    }
    for (const [code, status] of Object.entries(ERROR_STATUS)) expect(text).toContain(`${code}: {http: ${status},`);
  });
});

describe("Studio client against the SDK client", () => {
  withSdk("sends the same method, address, query and command as the SDK for every operation", async () => {
    for (const item of CASES) {
      const studio = (await runStudio(item)).at(-1)!;
      const sdk = (await runSdk(item)).at(-1)!;
      expect({ name: item.name, method: studio.method, path: studio.path, authorization: studio.authorization, body: shape(studio.body) }).toEqual({
        name: item.name, method: sdk.method, path: sdk.path, authorization: sdk.authorization, body: shape(sdk.body),
      });
    }
  });

  withSdk("reads each error code of the contract as the SDK does", async () => {
    for (const [code, status] of Object.entries(ERROR_STATUS)) {
      const details = { blockers: ["MUTE_CONFIRMED"] };
      const a = recorder({ status, code, details });
      const studio = (await new Client({ token: "tok" }, "http://server.test", a.fetcher).system().catch((error: unknown) => error)) as ApiFailure;
      const b = recorder({ status, code, details });
      vi.stubGlobal("fetch", b.fetcher);
      const sdk = await new sdkModule.SynwaveClient("http://server.test", "tok").system().catch((error: unknown) => error);
      expect({ code: studio.code, blockers: studio.details.blockers }).toEqual({ code: sdk.code, blockers: sdk.blockers });
      expect(sdk.status).toBe(status);
    }
  });
});
