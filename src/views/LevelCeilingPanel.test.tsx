// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/LevelCeilingPanel.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The ceiling of the output level: read, and changed only after a confirmation and by
// who may. The figures are invented for the tests.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { Action } from "../api/types";
import { EMISSION_TEXT } from "../emissionText";
import { TEXT } from "../i18n";
import type { StudioState } from "../useStudio";
import { LevelCeilingPanel } from "./LevelCeilingPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
let sent: Record<string, unknown>[];
let held: number | null;
let takes: boolean;
let refusal: { status: number; error: Record<string, unknown> } | null;
let client: Client;
let at: number;

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const path = String(input);
  const reply = (status: number, rest: Record<string, unknown>) =>
    new Response(JSON.stringify({ status: status < 300 ? "ok" : "error", ...rest }), { status });
  if (path.endsWith("/me")) return reply(200, { data: { actor: "maria", role: "operator", permissions: [] } });
  if (init.method !== "POST") return reply(200, { data: { level_dbm: held, set_by: held === null ? null : "ana", set_at: null, simulated: true } });
  const body = JSON.parse(String(init.body)) as { action: string; parameters: { level_dbm: number; confirm: boolean } };
  sent.push({ action: body.action, ...body.parameters });
  if (refusal) return reply(refusal.status, { error: refusal.error });
  if (takes) held = body.parameters.level_dbm;
  return reply(200, { data: { resource: {} } });
}) as typeof fetch;

const flush = () => act(async () => {
  await new Promise((done) => setTimeout(done, 0));
});
const find = <T extends HTMLElement = HTMLButtonElement>(selector: string) => host.querySelector<T>(selector);
const click = async (action: string) => {
  act(() => find(`[data-action="${action}"]`)!.click());
  await flush();
};
const type = (value: string) => act(() => {
  const input = find<HTMLInputElement>('input[name="ceiling"]')!;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
async function show(permissions: Action[]) {
  const state = { me: { actor: "maria", role: "operator", permissions }, systemAt: ++at, bootId: "boot-1" } as unknown as StudioState;
  act(() => root.render(<LevelCeilingPanel own={EMISSION_TEXT.en} text={TEXT.en} client={client} state={state} fresh onChanged={() => undefined} />));
  await flush();
}

beforeEach(() => {
  sent = [];
  held = 10;
  takes = true;
  refusal = null;
  at = 0;
  client = new Client({ token: "t" }, "", transport);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the ceiling of the output level", () => {
  it("shows it and sends nothing without the confirmation", async () => {
    await show(["read", "level_ceiling"]);
    expect(find('[data-testid="ceiling-now"]')!.textContent).toBe("10 dBm");
    await type("-3.25");
    await click("ceiling-change");
    await click("ceiling-cancel");
    expect(sent).toEqual([]);
    await click("ceiling-change");
    await click("ceiling-confirm");
    expect(sent).toEqual([{ action: "ceiling.set", level_dbm: -3.2, confirm: false }]);
  });

  it("offers no change to who may only stop", async () => {
    await show(["read", "inhibit"]);
    expect(find('input[name="ceiling"]')).toBeNull();
    expect(host.textContent).toContain(EMISSION_TEXT.en.ceilingNoChange);
  });

  it("raises with the confirmation, and says what is in force only when it is read", async () => {
    takes = false;
    await show(["read", "level_ceiling"]);
    await type("20");
    await click("ceiling-change");
    await click("ceiling-confirm");
    expect(sent).toEqual([{ action: "ceiling.set", level_dbm: 20, confirm: true }]);
    expect(find('[data-testid="ceiling-sent"]')!.textContent).toBe(EMISSION_TEXT.en.ceilingPending);
    held = 20;
    await show(["read", "level_ceiling"]);
    expect(find('[data-testid="ceiling-sent"]')!.textContent).toBe(EMISSION_TEXT.en.ceilingDone);
  });

  it("withdraws the confirmation when the ceiling changed meanwhile", async () => {
    await show(["read", "level_ceiling"]);
    await type("0");
    await click("ceiling-change");
    held = 5;
    await show(["read", "level_ceiling"]);
    expect(find('[data-action="ceiling-confirm"]')).toBeNull();
  });

  it("says why an order was refused", async () => {
    refusal = { status: 409, error: { code: "INVALID_STATE", details: { reason: "rf_not_off" } } };
    await show(["read", "level_ceiling"]);
    await type("1");
    await click("ceiling-change");
    await click("ceiling-confirm");
    expect(find('[data-testid="ceiling-error"]')!.textContent).toBe(EMISSION_TEXT.en.ceilingRfOn);
  });
});
