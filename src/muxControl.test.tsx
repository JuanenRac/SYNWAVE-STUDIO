// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/muxControl.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The remote control of the multiplexer and the input supervision, the optional
// fields of a source and what a profile of one band leaves to be shown.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "./api/client";
import type { EquipmentView, Identity, MuxControlView, SupervisionStatus } from "./api/types";
import { GLANCE_TEXT } from "./glanceText";
import { LANGUAGE_NAMES, TEXT, type Language } from "./i18n";
import { MUX_CONTROL_TEXT } from "./muxControlText";
import { metricFeature, ProfileScope } from "./profile";
import { SOURCE_TEXT } from "./sourceText";
import { SUPERVISION_TEXT } from "./supervisionText";
import { tidy } from "./views/ChainSourcesPanel";
import { Glance } from "./views/Glance";
import { Help } from "./views/Help";
import { MuxControl } from "./views/MuxControl";
import { Supervision } from "./views/Supervision";
import { Meter } from "./views/visual/Meter";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const admin = { actor: "maria", role: "administrator", permissions: ["read", "configure"] } as unknown as Identity;
const view: MuxControlView = {
  enabled: true, channel: 1, channels: [{ channel: 1, configured: true }, { channel: 2, configured: true }], link: "ok",
  ensemble: { label: "Test mux", mode: 1 }, subchannels: [{ id: 3, bitrate_kbps: 96 }], services: [{ sid: 0xe1c1, label: "Radio One" }],
  reconfiguring: false, reconfigurations: 2, multiplex_updates: 5, multiplex_refused: null,
};

let host: HTMLDivElement;
let root: Root;
let sent: Record<string, unknown>[];
let paths: string[];
let answer: MuxControlView;
let supervision: SupervisionStatus | undefined;
let refuse: Record<string, string> | null;

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const path = String(input);
  paths.push(path);
  const reply = (status: number, rest: Record<string, unknown>) =>
    new Response(JSON.stringify({ status: status < 300 ? "ok" : "error", ...rest }), { status });
  if (init.method === "POST") {
    sent.push(JSON.parse(String(init.body)) as Record<string, unknown>);
    return refuse ? reply(409, { error: { code: "INVALID_STATE", details: refuse } }) : reply(200, { data: { channel: 1 } });
  }
  if (path.includes("/api/multiplex/control")) return reply(200, { data: answer });
  if (path.endsWith("/api/broadcast")) return reply(200, { data: { enabled: false, supervision } });
  return reply(404, { error: { code: "NOT_FOUND" } });
}) as typeof fetch;
const client = new Client({ token: "t" }, "", transport);

const flush = () => act(async () => {
  await new Promise((done) => setTimeout(done, 0));
});
const show = async (element: React.ReactNode) => {
  act(() => root.render(element));
  await flush();
};
const find = <T extends Element = HTMLElement>(selector: string) => host.querySelector<T>(selector)!;
const press = async (selector: string) => {
  act(() => find<HTMLButtonElement>(selector).click());
  await flush();
};

beforeEach(() => {
  sent = [];
  paths = [];
  answer = view;
  supervision = undefined;
  refuse = null;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the remote control of the multiplexer", () => {
  const control = (me: Identity | null = admin) => <MuxControl language="en" text={TEXT.en} client={client} me={me} />;

  it("sends an order only once it is confirmed, with the confirmation and the channel", async () => {
    await show(control());
    expect(host.textContent).toContain("Test mux");
    expect(find('[data-mux="service-E1C1"]').textContent).toContain("Radio One");
    await press('[data-mux="subchannel-3"] [data-action="input-off"]');
    expect(sent).toEqual([]);
    await press('[data-action="mux-confirm"]');
    expect(sent).toEqual([{ order: "input", subchannel: 3, on: false, confirm: true, channel: 1 }]);
    expect(find('[role="status"]').textContent).toBe(MUX_CONTROL_TEXT.en.done);
  });

  it("sends nothing after a cancel and asks the other channel when chosen", async () => {
    await show(control());
    await press('[data-action="mux-reload"]');
    await press('[data-action="mux-cancel"]');
    expect(sent).toEqual([]);
    await press('[data-action="mux-channel-2"]');
    expect(paths.at(-1)).toBe("/api/multiplex/control?channel=2");
  });

  it("writes the refusal of the multiplexer with its own words", async () => {
    refuse = { reason: "multiplexer_refused", detail: "no such service" };
    await show(control());
    await press('[data-action="pty-off"]');
    await press('[data-action="mux-confirm"]');
    expect(sent[0]).toEqual({ order: "programme_type", sid: "E1C1", code: null, confirm: true, channel: 1 });
    expect(find('[role="alert"]').textContent).toBe(`${MUX_CONTROL_TEXT.en.multiplexer_refused}: no such service`);
  });

  it("says that it is switched off and offers no order", async () => {
    answer = { ...view, enabled: false, link: "off", ensemble: null, services: [], subchannels: [] };
    await show(control());
    expect(find('[data-testid="mux-off"]').textContent).toBe(MUX_CONTROL_TEXT.en.offHint);
    expect(host.querySelector('[data-action="mux-reload"]')).toBeNull();
  });

  it("is not asked for by who may not configure", async () => {
    await show(control({ actor: "a", role: "viewer", permissions: ["read"] } as unknown as Identity));
    expect(host.innerHTML).toBe("");
    expect(paths).toEqual([]);
  });
});

describe("the supervision of the inputs", () => {
  it("draws the source in use and the health of each input", async () => {
    supervision = {
      enabled: true, link: "ok", age_ms: 100, state: { on_air: "Backup", alarms: 1, changes: 1 },
      inputs: [
        { input: "primary", health: "Faulty", good: 10, lost: 3, silent_ms: 1500, open: true, connected: null },
        { input: "backup", health: "Healthy", good: 40, open: true, connected: true },
      ],
    };
    await show(<Supervision language="en" client={client} />);
    expect(find('[data-tiles="supervision"]').textContent).toContain(SUPERVISION_TEXT.en.backup);
    expect(find('[data-input="primary"]').textContent).toContain(SUPERVISION_TEXT.en.faulty);
    expect(find('[data-input="primary"]').textContent).toContain("1.5 s");
    expect(find('[data-input="backup"]').textContent).toContain(SUPERVISION_TEXT.en.healthy);
  });

  it("shows nothing with a server that does not give it", async () => {
    await show(<Supervision language="en" client={client} />);
    expect(host.innerHTML).toBe("");
  });
});

describe("the optional fields of a source", () => {
  it("keeps the model and the resampling, the latter only with a file", () => {
    const file = { subchannel: 1, codec: "aac" as const, input: "file:a.raw", psy_model: "tuned" as const, resample: true, input_rate: 44100 };
    expect(tidy(file)).toEqual(file);
    expect(tidy({ ...file, input: "alsa:hw" })).toEqual({ subchannel: 1, codec: "aac", input: "alsa:hw", psy_model: "tuned" });
    expect(tidy({ ...file, resample: false })).toEqual({ subchannel: 1, codec: "aac", input: "file:a.raw", psy_model: "tuned" });
  });
});

describe("a profile of one band", () => {
  const dabOnly = { source: "factory", features: { fm: false, rds: false, dab: true, dab_streaming: true } } as unknown as EquipmentView;
  const reading = (metric_id: string) => ({ metric_id, value: 87_500_000, unit: "Hz", quality: "VALID", origin: "SIMULATED" });

  it("counts the carrier of the unit as FM", () => {
    expect([metricFeature("frequency.carrier"), metricFeature("frequency.carrier_error"), metricFeature("frequency.reference_error")]).toEqual(["fm", "fm", undefined]);
  });

  it("shows neither the carrier nor FM in the title of the group", async () => {
    const readings = [reading("frequency.carrier"), reading("frequency.reference_error")] as never;
    await show(<ProfileScope view={dabOnly}><Glance language="es" text={TEXT.es} readings={readings} since={0} /></ProfileScope>);
    expect(host.textContent).not.toContain(GLANCE_TEXT.es.carrier);
    expect(find('[data-group="signal"] h3').textContent).toBe(GLANCE_TEXT.es.signalNoFm);
  });

  it("lists no help of the pages it hides", async () => {
    await show(<ProfileScope view={dabOnly}><Help language="en" text={TEXT.en} client={client} /></ProfileScope>);
    const topics = [...host.querySelectorAll<HTMLElement>("[data-topic]")].map((node) => node.dataset.topic);
    expect(topics).toContain("dab");
    expect(topics).not.toContain("fm");
    expect(topics).not.toContain("rds");
  });
});

it("draws a dash and no bar for a figure that was not read", async () => {
  await show(<Meter name="SNR" value={null} min={0} max={60} unit="dB" />);
  expect(find("strong").textContent).toBe("\u2014");
  expect(host.querySelector(".meter-part")).toBeNull();
});

it("has every new text in the eight languages", () => {
  vi.useRealTimers();
  for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
    for (const words of [MUX_CONTROL_TEXT[language], SUPERVISION_TEXT[language], SOURCE_TEXT[language], GLANCE_TEXT[language]]) {
      for (const value of Object.values(words)) expect(value.trim()).not.toBe("");
    }
  }
});
