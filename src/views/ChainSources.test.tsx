// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/ChainSources.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The audio sources of the DAB chain: what is sent, when it can be applied,
// what the chain says of each and what a user who only reads gets.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Client } from "../api/client";
import type { Identity } from "../api/types";
import { LANGUAGE_NAMES, type Language } from "../i18n";
import { SOURCE_TEXT } from "../sourceText";
import { ChainSourcesPanel, tidy } from "./ChainSourcesPanel";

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

const one = <T extends Element>(selector: string) => box.querySelector<T>(selector)!;
const press = (selector: string) => act(async () => one<HTMLElement>(selector).click());

const view = { enabled: true, origin: "SIMULATED", link: "ok", state: "idle", action: null, request_id: null, detail: null, revision: null, can_apply: true, can_revert: false, takes_sources: true, sources_on: true };
const setting = { subchannel: 1, codec: "aac", input: "https://radio.example/live", channel_mode: "mono", sbr: false, silence_after_s: 30, tls_verify: true, chosen: true };
const audio = { state: "ok", restarts: 2, starved_frames: 0, level: { peak_dbfs: [-6, -7], rms_dbfs: [-9, -10], hold_dbfs: [-6, -7], clip: [false, false], silent: false, silent_s: 0 } };

async function show(permissions: string[] = ["read", "configure"], over: Record<string, unknown> = {}, input: string | null = setting.input) {
  const client = {
    dabMultiplex: vi.fn(async () => ({ data: { ...view, ...over } })),
    dab: vi.fn(async () => ({ data: { channels: [], chain: {
      link: "ok", subchannels: [{ id: 1, codec: "aac", input_kind: "https", channel_mode: "mono", audio }, { id: 5 }],
      audio_settings: [{ ...setting, input }],
    } } })),
    applyDabSources: vi.fn(async () => ({ ...view, state: "pending" })),
    setStationSwitches: vi.fn(async () => ({})),
  };
  const me = { actor: "maria", role: "engineer", permissions } as Identity;
  await act(async () => root.render(<ChainSourcesPanel key={`${permissions.length}-${JSON.stringify(over)}`} language="en" subchannels={[1, 5]} client={client as unknown as Client} me={me} />));
  await press('[data-action="sources-open"]');
  return client;
}

describe("the audio sources of the DAB chain", () => {
  it("shows what the chain says of each source", async () => {
    await show();
    const row = one('[data-testid="sources-in-use"] tr[data-subchannel="1"]');
    expect(row.textContent).toContain("https://radio.example/live");
    expect(row.textContent).toContain(SOURCE_TEXT.en.m_mono);
    expect(row.querySelector("[data-audio]")!.getAttribute("data-audio")).toBe("ok");
    expect(row.querySelectorAll('[role="meter"]')).toHaveLength(2);
  });

  it("sends the whole list after a confirmation", async () => {
    const client = await show();
    await press('[data-action="apply-sources"]');
    expect(client.applyDabSources).not.toHaveBeenCalled();
    await press('[data-action="sources-confirm"]');
    expect(client.applyDabSources).toHaveBeenCalledExactlyOnceWith([
      { subchannel: 1, codec: "aac", input: setting.input, channel_mode: "mono", silence_after_s: 30, tls_verify: true },
    ]);
    await press('[data-action="remove-source"]');
    await press('[data-action="apply-sources"]');
    await press('[data-action="sources-confirm"]');
    expect(client.applyDabSources).toHaveBeenLastCalledWith([]);
  });

  it("does not apply an incomplete source, without the switch or where the chain does not take them", async () => {
    await show();
    await press('[data-action="add-source"]');
    expect(one<HTMLButtonElement>('[data-action="apply-sources"]').disabled).toBe(true);
    await show(["read", "configure"], { sources_on: false });
    expect(one<HTMLButtonElement>('[data-action="apply-sources"]').disabled).toBe(true);
    expect(box.textContent).toContain(SOURCE_TEXT.en.off);
    await show(["read", "configure"], { takes_sources: false });
    expect(box.textContent).toContain(SOURCE_TEXT.en.notTaken);
  });

  it("gives a user who only reads no editor and no address", async () => {
    await show(["read"], {}, null);
    expect(box.querySelector('[data-action="apply-sources"]')).toBeNull();
    expect(box.querySelector("input[name^=input]")).toBeNull();
    expect(box.textContent).not.toContain("radio.example");
    expect(box.textContent).toContain(SOURCE_TEXT.en.hidden);
  });

  it("keeps only what goes with the codec and the input", () => {
    expect(tidy({ subchannel: 1, codec: "mp2", input: " alsa:default ", channel_mode: "parametric_stereo", sbr: true, tls_verify: false }))
      .toEqual({ subchannel: 1, codec: "mp2", input: "alsa:default" });
  });

  it("is written in the eight languages without an empty text", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(SOURCE_TEXT[language])).toEqual(Object.keys(SOURCE_TEXT.en));
      expect(Object.values(SOURCE_TEXT[language]).every((value) => value.trim() !== "")).toBe(true);
    }
  });
});
