// =============================================================================
// SYNWAVE - src/views/Outputs.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The overview of all outputs: every one is listed, and a switch is confirmed
// before the setting is written.
// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Client } from "../api/client";
import type { Identity, Outputs as OutputList } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { OUTPUTS_TEXT } from "../outputsText";
import { Outputs } from "./Outputs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const list: OutputList = {
  origin: "SIMULATED",
  fm: Array.from({ length: 8 }, (_item, index) => ({ channel: index + 1, enabled: index === 0, frequency_hz: 87500000, on_air: null, quality: null, name: null, deviation_peak_hz: null })),
  dab: Array.from({ length: 4 }, (_item, index) => ({ channel: index + 1, enabled: false, block: "5A", frequency_hz: null, on_air: null, quality: null, label: null, services: null, used_cu: null, chain: null })),
};
const engineer: Identity = { actor: "a", role: "engineer", permissions: ["read", "configure"] };
let root: Root | null = null;
let host: HTMLElement;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  host.remove();
});

async function show(me: Identity | null, language: Language = "en") {
  const client = {
    outputs: vi.fn(async () => ({ data: list })),
    settings: vi.fn(async () => ({ data: { generation: 7 } })),
    writeSettings: vi.fn(async () => ({})),
  };
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () => root!.render(<Outputs language={language} text={TEXT[language]} client={client as unknown as Client} me={me} onChanged={() => undefined} />));
  return client;
}

const press = (selector: string) => act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());

describe("all outputs", () => {
  it("lists eight stations and four multiplexes in every language", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await show(null, language);
      expect(host.querySelectorAll("[data-output]")).toHaveLength(12);
      expect(host.textContent).toContain(OUTPUTS_TEXT[language].intro);
      expect(host.querySelector("button")).toBeNull();
      await act(async () => root!.unmount());
      root = null;
      host.remove();
    }
    await show(null);
  });

  it("writes the setting of an output only after the confirmation", async () => {
    const client = await show(engineer);
    await press('[data-output="dab-3"] [data-action="switch"]');
    expect(client.writeSettings).not.toHaveBeenCalled();
    await press('[data-output="dab-3"] [data-action="switch-confirm"]');
    expect(client.writeSettings).toHaveBeenCalledExactlyOnceWith(7, { "dab.3.enabled": true }, true);
  });
});
