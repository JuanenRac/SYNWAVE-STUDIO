// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Emission.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The emission screen: nothing is sent without an action and its confirmation,
// each order shows what is read of it and Stop is one press.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { Action, Transmitter } from "../api/types";
import { EMISSION_TEXT } from "../emissionText";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { orderState, secondsLeft } from "../model";
import type { StudioState } from "../useStudio";
import { Emission } from "./Emission";
import { StopButton } from "./StopButton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const idle: Transmitter = { state: "STOPPED", rf_condition: "MUTED", transmit: "inhibited", blockers: [], canonical_state: "DISARMED_READY" };
const armed: Transmitter = {
  ...idle, canonical_state: "ARMED_MUTED",
  tx_request: { kind: "arm", status: "CONFIRMED", requested_at: "2000-01-01T10:00:00Z", deadline: "2000-01-01T10:00:05Z" },
  arm: {
    arm_id: "a-1", expires_at: "2000-01-01T10:00:45Z", summary_digest: "sha256:abc",
    summary: { mode: "SIMULATION", destination: "LOAD", config_generation: 2, boot_id: "boot-1", warnings: [], simulated: true },
  },
};

let host: HTMLDivElement;
let root: Root;
let sent: { path: string; body: Record<string, unknown> }[];
let switchedOn: boolean;
let refusal: Record<string, string>;
let reason: string | null;

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const path = String(input);
  const reply = (status: number, rest: Record<string, unknown>) =>
    new Response(JSON.stringify({ status: status < 300 ? "ok" : "error", ...rest }), { status });
  if (path.endsWith("/me")) return reply(200, { data: { actor: "maria", role: "operator", permissions: [] } });
  if (path.endsWith("/capabilities")) return reply(200, { data: { simulated: true, arm: switchedOn } });
  if (path.endsWith("/level-ceiling")) return reply(200, { data: { level_dbm: null, set_by: null, set_at: null, simulated: true } });
  sent.push({ path, body: JSON.parse(String(init.body)) as Record<string, unknown> });
  const refused = Object.entries(refusal).find(([part]) => path.endsWith(part));
  if (refused) return reply(423, { error: { code: refused[1], ...(reason === null ? {} : { details: { reason } }) } });
  return reply(202, { data: { resource: idle } });
}) as typeof fetch;

const flush = () => act(async () => {
  await new Promise((done) => setTimeout(done, 0));
});
const find = (selector: string) => host.querySelector<HTMLButtonElement>(selector);
const click = async (selector: string) => {
  const found = find(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  act(() => found.click());
  await flush();
};
const show = async (transmitter: Transmitter, permissions: Action[] = ["read", "inhibit", "arm", "transmit"], language: Language = "en") => {
  const state: StudioState = {
    me: { actor: "maria", role: "operator", permissions }, system: { health: "ONLINE", transmitter, config_generation: 2, simulated: true },
    systemAt: 1000, serverAt: Date.parse("2000-01-01T10:00:00Z"), alarms: [], readings: [], readingsAt: null, events: [], eventsGap: false,
    bootId: "boot-1", live: true, offline: false,
  };
  const client = new Client({ token: "t" }, "", transport);
  act(() => root.render(<Emission language={language} text={TEXT[language]} client={client} state={state} now={3000} onChanged={() => undefined} />));
  await flush();
};

beforeEach(() => {
  sent = [];
  switchedOn = true;
  refusal = {};
  reason = null;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the emission screen", () => {
  it("asks to arm only after a confirmation, towards the dummy load unless chosen", async () => {
    await show(idle);
    await click('[data-action="arm"]');
    await click('[data-action="arm-cancel"]');
    await click('[data-action="arm"]');
    expect(sent).toHaveLength(0);
    await click('[data-action="arm-confirm"]');
    expect(sent).toHaveLength(1);
    expect(sent[0]!.path).toBe("/api/v1/transmitter/arm-request");
    expect(sent[0]!.body).toMatchObject({ parameters: { config_generation: 2, boot_id: "boot-1", destination: "LOAD" } });
  });

  it("shows the summary and its time left, and activates that arming after a confirmation", async () => {
    await show(armed);
    expect(find('[data-testid="arm-expires"]')!.textContent).toContain(`43 ${EMISSION_TEXT.en.left}`);
    expect(find('[data-testid="order"]')!.dataset.status).toBe("CONFIRMED");
    await click('[data-action="activate"]');
    expect(sent).toHaveLength(0);
    await click('[data-action="activate-confirm"]');
    expect(sent[0]!.path).toBe("/api/v1/transmitter/activate-request");
    expect(sent[0]!.body).toMatchObject({ parameters: { arm_id: "a-1", summary_digest: "sha256:abc" } });
  });

  it("withdraws the confirmation when the arming is gone", async () => {
    await show(armed);
    await click('[data-action="activate"]');
    await show(idle);
    expect(find('[data-action="activate-confirm"]')).toBeNull();
    expect(sent).toHaveLength(0);
  });

  it("offers nothing when arming is switched off, and only what the role may do", async () => {
    switchedOn = false;
    await show(idle);
    expect(find('[data-testid="arming-off"]')).not.toBeNull();
    expect(find('[data-action="arm"]')!.disabled).toBe(true);
    await show(armed, ["read"]);
    expect(find('[data-action="arm"]')).toBeNull();
    expect(find('[data-action="activate"]')).toBeNull();
  });

  it("says that a ceiling is needed when the arming is refused for lack of one", async () => {
    refusal = { "/arm-request": "INVALID_STATE" };
    reason = "no_level_ceiling";
    await show(idle);
    await click('[data-action="arm"]');
    await click('[data-action="arm-confirm"]');
    expect(find('[data-testid="ceiling-needed"]')!.textContent).toBe(EMISSION_TEXT.en.ceilingNeeded);
  });

  it("says when the server refuses, in every language", async () => {
    refusal = { "/arm-request": "LOCAL_ONLY" };
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await show(idle, undefined, language);
      await click('[data-action="arm"]');
      await click('[data-action="arm-confirm"]');
      expect(find('[data-testid="order-error"]')!.textContent).toBe(`${EMISSION_TEXT[language].state_REFUSED}: ${TEXT[language].err_LOCAL_ONLY}`);
    }
  });

  it("stops with one press, and asks to mute a server without the route", async () => {
    const client = new Client({ token: "t" }, "", transport);
    act(() => root.render(<StopButton language="en" text={TEXT.en} client={client} onChanged={() => undefined} />));
    await click('[data-action="stop"]');
    expect(sent.map((request) => request.path)).toEqual(["/api/v1/transmitter/stop"]);
    refusal = { "/transmitter/stop": "NOT_FOUND" };
    await click('[data-action="stop"]');
    expect(sent.at(-1)!.path).toBe("/api/v1/rf/inhibit");
  });
});

describe("what may be said of an order", () => {
  it("is confirmed only while the readings still show it", () => {
    const on = (rf: Transmitter["rf_condition"], canonical: string): Transmitter => ({
      ...idle, rf_condition: rf, canonical_state: canonical,
      tx_request: { kind: "activate", status: "CONFIRMED", requested_at: "", deadline: "" },
    });
    expect(orderState(undefined)).toBe("UNKNOWN");
    expect(orderState(idle)).toBeNull();
    expect(orderState(on("ACTIVE", "TX_ACTIVE"))).toBe("CONFIRMED");
    expect(orderState(on("UNKNOWN", "TX_ACTIVE"))).toBe("UNCONFIRMED");
    expect(orderState({ ...armed, arm: undefined })).toBe("ENDED");
    expect(orderState({ ...idle, tx_request: { kind: "arm", status: "DONE" as "REFUSED", requested_at: "", deadline: "" } })).toBe("UNKNOWN");
  });

  it("counts the time of an arming on the clock of the server", () => {
    expect(secondsLeft("2000-01-01T10:00:45Z", Date.parse("2000-01-01T10:00:00Z"), 0, 10_000)).toBe(35);
    expect(secondsLeft("2000-01-01T10:00:45Z", undefined, 0, Date.parse("2000-01-01T11:00:00Z"))).toBe(0);
    expect(secondsLeft("soon", undefined, null, 0)).toBeNull();
  });
});
