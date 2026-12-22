// =============================================================================
// SYNWAVE - src/mute.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A request to mute is shown as confirmed only when a fresh report says so.
import { describe, expect, it } from "vitest";
import type { RfCondition, Transmitter } from "./api/types";
import { muteState } from "./model";

const view = (status?: string, rf: RfCondition = "MUTED"): Transmitter => ({
  state: "STOPPED", rf_condition: rf, transmit: "inhibited", blockers: [],
  ...(status === undefined ? {} : { mute_request: { status: status as "REQUESTED", requested_at: "", deadline: "" } }),
});

describe("the state of a request to mute", () => {
  it("is unknown without fresh news and unreported without a report", () => {
    expect(muteState(undefined)).toBe("UNKNOWN");
    expect(muteState(view())).toBe("NO_REPORT");
  });

  it("is what the server says", () => {
    expect(muteState(view("REQUESTED", "UNKNOWN"))).toBe("REQUESTED");
    expect(muteState(view("CONFIRMED"))).toBe("CONFIRMED");
    expect(muteState(view("CONFIRMED", "FAULT-MUTED"))).toBe("CONFIRMED");
    expect(muteState(view("UNCONFIRMED"))).toBe("UNCONFIRMED");
  });

  it("is never confirmed against the RF condition or from a status nobody knows", () => {
    expect(muteState(view("CONFIRMED", "ACTIVE"))).toBe("UNCONFIRMED");
    expect(muteState(view("CONFIRMED", "UNKNOWN"))).toBe("UNCONFIRMED");
    expect(muteState(view("DONE"))).toBe("UNKNOWN");
    expect(muteState({ ...view(), mute_request: null as never })).toBe("UNKNOWN");
  });
});
