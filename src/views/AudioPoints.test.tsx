// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/AudioPoints.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The listen and meters card: the sides shown, one sound at a time, the switch.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AudioView } from "../api/audio";
import type { Client } from "../api/client";
import { AudioPoints } from "./AudioPoints";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let box: HTMLDivElement;
let root: Root;
beforeEach(() => {
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

const VIEW: AudioView = {
  listen: true,
  sources: [{ id: "station:1", kind: "station", name: "Radio One", points: [{ point: "stream", simulated: false }, { point: "encoder_in", simulated: false }, { point: "encoder_out", simulated: true }] }],
};

const shown = () => Array.from(box.querySelectorAll("[data-point]"), (one) => one.getAttribute("data-point"));
const press = (selector: string) => act(async () => box.querySelector<HTMLElement>(selector)!.click());

async function show(permissions: string[], view = VIEW) {
  const audioSettings = vi.fn(async () => ({ data: {} }));
  const client = { audio: vi.fn(async () => ({ data: view })), audioMeters: vi.fn(async () => ({ data: { source: "station:1", points: [] } })), audioSettings } as unknown as Client;
  const signals: AbortSignal[] = [];
  const play = vi.fn((_open: unknown, signal: AbortSignal) => {
    signals.push(signal);
    return new Promise<void>(() => {});
  });
  await act(async () => root.render(<AudioPoints language="en" client={client} me={{ actor: "a", role: "x", permissions } as never} play={play} />));
  return { audioSettings, signals };
}

describe("the listen and meters card", () => {
  it("shows the input, the output or both", async () => {
    await show(["read"]);
    expect(shown()).toEqual(["stream", "encoder_in", "encoder_out"]);
    await press('[data-view="input"]');
    expect(shown()).toEqual(["stream", "encoder_in"]);
    await press('[data-view="output"]');
    expect(shown()).toEqual(["encoder_out"]);
    expect(box.querySelector('[role="switch"]')).toBeNull();
  });

  it("plays one point at a time", async () => {
    const { signals } = await show(["read"]);
    await press('[data-point="stream"] button');
    await press('[data-point="encoder_in"] button');
    expect(signals.map((signal) => signal.aborted)).toEqual([true, false]);
    await press('[data-point="encoder_in"] button');
    expect(signals[1]!.aborted).toBe(true);
  });

  it("cannot listen while it is off, and only who configures may allow it", async () => {
    const { audioSettings } = await show(["read", "configure"], { ...VIEW, listen: false });
    expect(box.querySelector<HTMLButtonElement>('[data-point="stream"] button')!.disabled).toBe(true);
    await press('[role="switch"]');
    expect(audioSettings).toHaveBeenLastCalledWith(true);
  });
});
