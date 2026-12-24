// =============================================================================
// SYNWAVE - src/views/Holdover.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Renewing the time without a reference: only with the permission, only after a confirmation.
// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, Transmitter } from "../api/types";
import { TEXT } from "../i18n";
import type { StudioState } from "../useStudio";
import { StatusPanel } from "./StatusPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null;
let box: HTMLElement;

afterEach(async () => {
  await act(async () => root?.unmount());
  box.remove();
});

async function show(permissions: string[], renewHoldover: () => Promise<unknown>) {
  const transmitter: Transmitter = {
    state: "STOPPED", rf_condition: "MUTED", transmit: "inhibited", blockers: [],
    reference: { source: "NONE", lost_at: "2000-01-01T00:00:00Z", remaining_s: { fm: 10, dab: 0 } },
  };
  const state: StudioState = {
    me: { actor: "maria", role: "operator", permissions } as Identity,
    system: { health: "ONLINE", transmitter, config_generation: 0, simulated: true }, systemAt: 1000, alarms: [], readings: [],
    readingsAt: null, events: [], eventsGap: false, bootId: "boot", live: true, offline: false,
  };
  box = document.body.appendChild(document.createElement("div"));
  root = createRoot(box);
  await act(async () => root!.render(<StatusPanel text={TEXT.en} client={{ renewHoldover } as unknown as Client} state={state} now={1000} onChanged={() => {}} />));
}

const find = (action: string) => box.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
const click = (action: string) => act(async () => find(action)!.click());

describe("renewing the time without a reference", () => {
  it("is not offered to whoever may not arm", async () => {
    await show(["read"], vi.fn());
    expect(find("holdover-renew")).toBeNull();
  });

  it("sends nothing without the confirmation, and one order with it", async () => {
    const send = vi.fn(async () => ({}));
    await show(["read", "arm"], send);
    await click("holdover-renew");
    await click("holdover-cancel");
    expect(send).not.toHaveBeenCalled();
    await click("holdover-renew");
    await click("holdover-confirm");
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("says that DAB waits for the reference", async () => {
    await show(["arm"], async () => { throw new ApiFailure("INVALID_STATE", "no", { reason: "dab_needs_reference" }); });
    await click("holdover-renew");
    await click("holdover-confirm");
    expect(box.textContent).toContain(TEXT.en.holdoverDabWaits);
  });
});
