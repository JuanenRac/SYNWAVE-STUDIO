// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/AnalyzerSwitch.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The switch of the RF analyzer service orders nothing before its confirmation.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { TEXT } from "../i18n";
import { SYSTEM_TEXT } from "../systemText";
import { AnalyzerSwitch } from "./AnalyzerSwitch";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("the switch of the RF analyzer service", () => {
  it("asks first, and only offers what the installation can do", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const ordered: boolean[] = [];
    const draw = (service: Parameters<typeof AnalyzerSwitch>[0]["service"]) =>
      act(() => root.render(<AnalyzerSwitch own={SYSTEM_TEXT.en} text={TEXT.en} service={service} busy={false} onSwitch={(on) => ordered.push(on)} />));

    draw({ available: false });
    expect(host.querySelector("button")).toBeNull();
    draw({ available: true, installed: true, on: false, pending: false, last: null });
    act(() => host.querySelector<HTMLButtonElement>('[data-action="analyzer-switch"]')!.click());
    expect(ordered).toEqual([]);
    act(() => host.querySelector<HTMLButtonElement>('[data-action="analyzer-confirm"]')!.click());
    expect(ordered).toEqual([true]);
    act(() => root.unmount());
    host.remove();
  });
});
