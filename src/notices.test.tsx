// =============================================================================
// SYNWAVE - src/notices.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openFor } from "./model";
import { NOTICES_KEY, toNotify, useNotices, type Notices } from "./notices";
import { alarm } from "./testServer";

const error = { ...alarm, alarm_id: "e1", severity: "ERROR" as const };

describe("alarm history and notices", () => {
  it("says how long a closed alarm was open", () => {
    expect(openFor({ ...alarm, updated_at: "2000-01-02T11:02:05Z" })).toBe("25:02:05");
    expect(openFor({ ...alarm, updated_at: "1999-01-01T00:00:00Z" })).toBe("0:00:00");
  });

  it("tells only about new, active, unacknowledged errors", () => {
    const critical = { ...alarm, alarm_id: "c1", severity: "CRITICAL" as const };
    const list = [alarm, error, critical, { ...error, alarm_id: "e2", active: false }, { ...error, alarm_id: "e3", acknowledged_by: "maria" }];
    expect(toNotify(new Set(), list).map((item) => item.alarm_id)).toEqual(["e1", "c1"]);
    expect(toNotify(new Set(["e1", "c1"]), list)).toEqual([]);
  });

  describe("in a page", () => {
    const shown: string[] = [];
    let root: Root;
    let notices: Notices;

    function Probe({ alarms, ready }: { alarms: (typeof error)[]; ready: boolean }) {
      notices = useNotices(alarms, ready, "en");
      return null;
    }
    const render = (alarms: (typeof error)[], ready = true) => act(async () => root.render(<Probe alarms={alarms} ready={ready} />));

    beforeEach(() => {
      (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
      shown.length = 0;
      localStorage.clear();
      vi.stubGlobal("Notification", class {
        static permission = "default";
        static async requestPermission() {
          return (this.permission = "granted");
        }
        constructor(_title: string, options: { body: string }) {
          shown.push(options.body);
        }
      });
      root = createRoot(document.createElement("div"));
    });
    afterEach(() => {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    });

    it("is off until asked for and skips what was there before", async () => {
      await render([], false);
      await render([error]);
      await render([error, { ...error, alarm_id: "e2" }]);
      expect(shown).toEqual([]);
      await act(async () => notices.enable(true));
      expect(localStorage.getItem(NOTICES_KEY)).toBe("on");
      expect(shown).toEqual([]);
      await render([error, { ...error, alarm_id: "e3", code: "SIM_CRITICAL_FAULT" }]);
      expect(shown).toEqual(["ERROR SIM_CRITICAL_FAULT"]);
      await act(async () => notices.enable(false));
      await render([{ ...error, alarm_id: "e4" }]);
      expect(shown).toHaveLength(1);
    });
  });
});
