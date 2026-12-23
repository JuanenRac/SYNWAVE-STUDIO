// =============================================================================
// SYNWAVE - src/views/StatusPanel.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The time reference and the local only lock in the status panel.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Client } from "../api/client";
import type { Transmitter } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import type { StudioState } from "../useStudio";
import { clockText, StatusPanel } from "./StatusPanel";

const panel = (extra: Partial<Transmitter>, language: Language = "en") => {
  const transmitter: Transmitter = { state: "STOPPED", rf_condition: "MUTED", transmit: "inhibited", blockers: [], ...extra };
  const state: StudioState = {
    me: null, system: { health: "ONLINE", transmitter, config_generation: 0, simulated: true }, systemAt: 1000, alarms: [], readings: [],
    readingsAt: null, events: [], eventsGap: false, bootId: "boot", live: true, offline: false,
  };
  return renderToStaticMarkup(<StatusPanel text={TEXT[language]} client={{} as Client} state={state} now={1000} onChanged={() => {}} />);
};

describe("time reference and local only lock", () => {
  it("shows neither when the server does not send them", () => {
    expect(panel({})).not.toMatch(/panel-reference|panel-local-only/);
  });

  it("shows the source and, without it, the time left", () => {
    expect(panel({ reference: { source: "GNSS", lost_at: null, remaining_s: { fm: null, dab: null } } })).toContain(TEXT.en.ref_GNSS);
    const lost = panel({ reference: { source: "NONE", lost_at: "2000-01-01T00:00:00Z", remaining_s: { fm: 3725, dab: 0 } } });
    expect(lost).toContain(TEXT.en.ref_NONE);
    expect(lost).toContain("1:02:05");
    expect(lost).toContain(`${TEXT.en.holdoverDab} 0:00:00`);
    expect(clockText(59.9)).toBe("0:00:59");
  });

  it("says when the lock is set or cannot be read, in every language", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(panel({ local_only: { locked: true, readable: false } }, language)).toContain('data-lock="UNREADABLE"');
      expect(panel({ local_only: { locked: true, readable: true } }, language)).toContain(TEXT[language].lock_SET);
    }
    expect(panel({ local_only: { locked: false, readable: true } })).toContain('data-lock="OFF"');
  });
});
