// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/ApplyMultiplex.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Applying the multiplex: only with the permission, only after a confirmation,
// and what the server says became of it.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { APPLY_TEXT } from "../applyText";
import { ApiFailure, type Client } from "../api/client";
import type { DabMultiplexView, Identity } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { ApplyMultiplex } from "./ApplyMultiplex";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null;
let box: HTMLElement;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  box.remove();
});

const view: DabMultiplexView = {
  enabled: true, origin: "SIMULATED", link: "ok", state: "idle", action: null, request_id: null, detail: null,
  revision: "a".repeat(64), can_apply: true, can_revert: true,
};

async function show(options: { permissions?: string[]; conf?: string | null; view?: Partial<DabMultiplexView>; language?: Language; apply?: () => Promise<DabMultiplexView>; read?: () => Promise<unknown> } = {}) {
  const client = {
    dabMultiplex: vi.fn(options.read ?? (async () => ({ data: { ...view, ...options.view } }))),
    applyDabMultiplex: vi.fn(options.apply ?? (async () => ({ ...view, state: "pending", can_apply: false }))),
    revertDabMultiplex: vi.fn(async () => ({ ...view, state: "pending" })),
  };
  const me = { actor: "maria", role: "engineer", permissions: options.permissions ?? ["read", "configure"] } as Identity;
  const language = options.language ?? "en";
  box = document.body.appendChild(document.createElement("div"));
  root = createRoot(box);
  await act(async () => root!.render(<ApplyMultiplex language={language} text={TEXT[language]} client={client as unknown as Client} me={me}
    conf={options.conf === undefined ? "[ensemble]" : options.conf} />));
  return client;
}

const find = (action: string) => box.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
const click = (action: string) => act(async () => find(action)!.click());

describe("applying the multiplex", () => {
  it("sends nothing without the confirmation, and one order with it", async () => {
    const client = await show();
    await click("apply-multiplex");
    expect(box.textContent).toContain(APPLY_TEXT.en.applyConfirm);
    await click("multiplex-cancel");
    expect(client.applyDabMultiplex).not.toHaveBeenCalled();
    await click("apply-multiplex");
    await click("multiplex-confirm");
    expect(client.applyDabMultiplex).toHaveBeenCalledExactlyOnceWith("[ensemble]");
    expect(box.textContent).toContain(APPLY_TEXT.en.s_pending);
    expect(find("apply-multiplex")!.disabled).toBe(true);
  });

  it("goes back after a confirmation", async () => {
    const client = await show();
    await click("revert-multiplex");
    expect(box.textContent).toContain(APPLY_TEXT.en.revertConfirm);
    await click("multiplex-confirm");
    expect(client.revertDabMultiplex).toHaveBeenCalledTimes(1);
  });

  it("offers no order to whoever may not configure, or with a draft that has problems", async () => {
    await show({ permissions: ["read"] });
    expect(find("apply-multiplex")).toBeNull();
    await act(async () => root!.unmount());
    box.remove();
    await show({ conf: null });
    expect(find("apply-multiplex")!.disabled).toBe(true);
    expect(box.textContent).toContain(APPLY_TEXT.en.fix);
  });

  it("shows the result with the words of the service, and a refused order", async () => {
    await show({
      view: { state: "rejected", detail: "mux: line 7: bad value" },
      apply: async () => { throw new ApiFailure("INVALID_STATE", "Another configuration is being applied."); },
    });
    expect(box.textContent).toContain(APPLY_TEXT.en.s_rejected);
    expect(box.textContent).toContain("mux: line 7: bad value");
    await click("apply-multiplex");
    await click("multiplex-confirm");
    expect(box.querySelector('[role="alert"]')!.textContent).toContain("Another configuration");
  });

  it("says when the server is not set up, and shows nothing with a server without the route", async () => {
    await show({ view: { enabled: false, state: null, can_apply: false } });
    expect(box.textContent).toContain(APPLY_TEXT.en.off);
    await act(async () => root!.unmount());
    box.remove();
    await show({ read: async () => { throw new ApiFailure("NOT_FOUND"); } });
    expect(box.textContent).toBe("");
  });

  it("has every text in the eight languages", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.values(APPLY_TEXT[language]).every((value) => value.length > 0), language).toBe(true);
      expect(Object.keys(APPLY_TEXT[language]), language).toEqual(Object.keys(APPLY_TEXT.en));
    }
  });
});
