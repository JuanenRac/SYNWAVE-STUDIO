// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Stations.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The streaming stations: what is shown of each one, who may change them, and
// that the orders reach the routes of the server. Made-up stations only.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import type { Identity, Station, StationsView } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { frames } from "../stationsAudio";
import { STATION_TEXT } from "../stationsText";
import { EDITOR_TEXT, refusalWords } from "../multiplexEditorText";
import { fill } from "../multiplexEditorText";
import { ENCODER_TEXT } from "../encoderText";
import { STATION_EDITOR_TEXT } from "../stationEditorText";
import { CHANNEL_MODES, dbfsOfSample } from "../dabAudio";
import { STATION_SWITCHES, type StationSwitches } from "../api/types";
import { Stations } from "./Stations";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null;
let box: HTMLElement;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  box.remove();
});

const station: Station = {
  id: 1, name: "Test One", label: "Test One", short_label: "Test", url: "http://one.test/stream", backup_url: "", fallback_file: "",
  text: "", genre: 0, language: 10, sid: "E502", bitrate_kbps: 96, loudness: true, enabled: true, logo_from_stream: true,
  logo: "", on_air: "backup", title: "A song", label_on_air: "A song",
  levels: { peak_l: -6, peak_r: null, rms_l: -20, rms_r: null }, alarms: [],
};
const view: StationsView = {
  enabled: true,
  report: {
    on_air_rf: false, channel: "12B", encoder: "odr", ensemble: { id: "E5F0", label: "SYNWAVE TEST" }, capacity: { used: 72, total: 864 },
    monitor: null, chain: { state: "running", frames: 100 }, alarms: [{ code: "BACKUP", severity: "warning", station: 1 }],
    events: [{ time: "2000-01-01T00:00:00Z", station: 1, name: "Test One", on_air: "backup" }], stations: [station],
  },
};

async function show(options: { permissions?: string[]; language?: Language; view?: StationsView; status?: number } = {}) {
  const sent: { method: string; path: string; body: unknown }[] = [];
  const transport = (async (url: string, init?: RequestInit) => {
    sent.push({ method: init?.method ?? "GET", path: new URL(url).pathname, body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body });
    const status = options.status ?? 200;
    return new Response(JSON.stringify(status === 200 ? { status: "ok", data: options.view ?? view } : { status: "error", error: { code: "NOT_FOUND" } }), { status });
  }) as typeof fetch;
  const me = { actor: "maria", role: "engineer", permissions: options.permissions ?? ["read", "configure"] } as Identity;
  const language = options.language ?? "en";
  box = document.body.appendChild(document.createElement("div"));
  root = createRoot(box);
  await act(async () => root!.render(<Stations language={language} text={TEXT[language]} client={new Client({ token: "t" }, "http://server.test", transport)} me={me} />));
  return sent;
}

const find = (action: string) => box.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
const click = (action: string) => act(async () => find(action)!.click());
const orders = (sent: { method: string; path: string; body: unknown }[]) => sent.filter((one) => one.method === "POST");

describe("the streaming stations", () => {
  it("show the source, the levels, the title and the alarm of each one, in the eight languages", async () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await show({ language });
      const own = STATION_TEXT[language];
      for (const text of [own.o_backup, own.a_BACKUP, own.notAir, "A song", "SYNWAVE TEST", "-6 dBFS", "—"]) {
        expect(box.textContent, `${language} ${text}`).toContain(text);
      }
      expect(box.querySelectorAll('[role="meter"]')).toHaveLength(2);
      await act(async () => root!.unmount());
      root = null;
      box.remove();
    }
    await show();
  });

  it("only watch and listen without the permission to configure", async () => {
    await show({ permissions: ["read"] });
    expect(find("station-listen")).not.toBeNull();
    for (const action of ["station-add", "station-edit", "station-remove", "station-monitor"]) expect(find(action), action).toBeNull();
  });

  it("let the administrator change them too", async () => {
    await show({ permissions: ["read", "administer"] });
    for (const action of ["station-add", "station-edit", "station-remove"]) expect(find(action), action).not.toBeNull();
  });

  it("add, change, remove after a confirmation and play on the server computer", async () => {
    const sent = await show();
    await click("station-remove");
    await click("station-remove-cancel");
    expect(orders(sent)).toEqual([]);
    await click("station-monitor");
    await click("station-remove");
    await click("station-remove-confirm");
    await click("station-edit");
    await click("station-save");
    await click("station-add");
    const name = box.querySelector<HTMLInputElement>('input[name="name"]')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(name, "New One");
      name.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => box.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
    expect(orders(sent).map((one) => one.path)).toEqual(["/api/stations/monitor", "/api/stations/1/delete", "/api/stations/1", "/api/stations"]);
    expect(orders(sent)[0]!.body).toEqual({ station: 1 });
    expect(orders(sent)[2]!.body).toMatchObject({ name: "Test One", bitrate_kbps: 96, language: 10 });
    expect(orders(sent)[2]!.body).not.toHaveProperty("on_air");
    expect(orders(sent)[3]!.body).toMatchObject({ name: "New One", url: "", loudness: true });
  });

  const tick = () => box.querySelector<HTMLInputElement>('input[name="sbr"]')!;
  const submit = () => act(async () => box.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));

  it("switch the certificate check of each station and warn about what it does not cover, in the eight languages", async () => {
    const secure: Station = { ...station, url: "https://one.test/list.m3u8", tls_verify: true, tls: "address_only" };
    const offered = { ...view, report: { ...view.report!, tls_switch: true, stations: [secure] } };
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      const own = STATION_TEXT[language];
      const sent = await show({ view: offered, language });
      expect(box.textContent, language).toContain(own.tlsHls);
      await click("station-edit");
      const verify = box.querySelector<HTMLInputElement>('input[name="tls"]')!;
      expect(verify.checked, language).toBe(true);
      await act(async () => verify.click());
      expect(box.querySelector("form")!.textContent, language).toContain(own.tlsOff);
      await act(async () => box.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
      expect(orders(sent)[0]!.body).toMatchObject({ tls_verify: false });
      expect(own.a_CERTIFICATE).not.toBe("");
      await act(async () => root!.unmount());
      root = null;
      box.remove();
    }
    const plain = await show();
    await click("station-edit");
    expect(box.querySelector('input[name="tls"]')).toBeNull();
    await act(async () => box.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
    expect(orders(plain)[0]!.body).not.toHaveProperty("tls_verify");
  });

  it("keep HE-AAC greyed out and unsent where the service does not offer it", async () => {
    const sent = await show();
    await click("station-add");
    expect([tick().disabled, tick().checked]).toEqual([true, false]);
    expect(box.textContent).toContain(STATION_TEXT.en.sbrMissing);
    await submit();
    expect(orders(sent)[0]!.body).not.toHaveProperty("sbr");
  });

  it("offer HE-AAC off as shipped, on adding and on editing, in the eight languages", async () => {
    const offered = { ...view, report: { ...view.report!, sbr_available: true } };
    const added = await show({ view: offered });
    await click("station-add");
    expect([tick().disabled, tick().checked]).toEqual([false, false]);
    await submit();
    expect(orders(added)[0]!.body).toMatchObject({ sbr: false });
    await click("station-edit");
    await act(async () => tick().click());
    await submit();
    expect(orders(added)[1]!.body).toMatchObject({ name: "Test One", sbr: true });
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await act(async () => root!.unmount());
      root = null;
      box.remove();
      await show({ language, view: offered });
      await click("station-add");
      expect(box.textContent, language).toContain(STATION_TEXT[language].sbrHelp);
      for (const rate of ["48", "56", "80", "88"]) expect(STATION_TEXT[language].sbrHelp, language).toContain(rate);
      expect(STATION_TEXT[language].sbrHelp, language).not.toContain("32");
    }
  });

  it("say when the server is not set up, and show nothing on a server without the routes", async () => {
    await show({ view: { enabled: false, report: null } });
    expect(box.textContent).toContain(STATION_TEXT.en.off);
    await act(async () => root!.unmount());
    root = null;
    box.remove();
    await show({ status: 404 });
    expect(box.innerHTML).toBe("");
  });

  it("do not leave a poll running once closed", async () => {
    vi.useFakeTimers();
    try {
      const sent = await show();
      await act(async () => { await vi.advanceTimersByTimeAsync(1100); });
      expect(sent.length).toBeGreaterThan(2);
      await act(async () => root!.unmount());
      root = null;
      const after = sent.length;
      await vi.advanceTimersByTimeAsync(2000);
      expect(sent.length).toBe(after);
    } finally {
      vi.useRealTimers();
    }
  });

  it("cuts the audio into whole frames and keeps the rest", () => {
    const first = frames(new Uint8Array(0), new Uint8Array([0, 0x40, 0, 0xc0, 7]));
    expect([...first.left]).toEqual([0.5]);
    expect([...first.right]).toEqual([-0.5]);
    expect([...first.rest]).toEqual([7]);
    const second = frames(first.rest, new Uint8Array([0, 0, 0]));
    expect(second.left).toHaveLength(1);
    expect(second.rest).toHaveLength(0);
  });
});

const editable: StationsView = {
  enabled: true,
  report: {
    ...view.report!, output: true, mode: "I", ensemble: { id: "E5F0", label: "SYNWAVE TEST", short_label: "SYNWAVE", ecc: "E2" },
    setup: { name: "Sunday", modified: true }, setups: [{ name: "Sunday", stations: 1, used_cu: 72 }], preview: null,
    stations: [{ ...station, codec: "dab+", protection: 3 }, { ...station, id: 2, name: "Test Two", codec: "dab", protection: 2, bitrate_kbps: 128, levels: null }],
  },
};

describe("the multiplex editor", () => {
  it("shows what is saved, the capacity and the meters, and says when there is no data", async () => {
    await show({ view: editable });
    expect(box.querySelector('[data-testid="saved-state"]')!.textContent).toContain("Changes not saved");
    expect(box.querySelector('[data-testid="multiplex"]')!.textContent).toContain("ECC E2");
    const meters = [...box.querySelectorAll('[data-testid="vu"]')];
    expect(meters.map((meter) => meter.getAttribute("data-state"))).toEqual(["audio", "none"]);
    expect(box.textContent).toContain("DAB · 128 kbit/s · 2 · 116 CU");
  });

  it("stops the output and loads or deletes a saved multiplex only after a confirmation", async () => {
    const sent = await show({ view: editable });
    await click("output-stop");
    expect(orders(sent)).toHaveLength(0);
    await click("output-stop-confirm");
    await click("setups-open");
    await click("setup-load");
    await click("setup-load-confirm");
    await click("setup-delete");
    await click("setup-delete-cancel");
    await click("station-down");
    expect(orders(sent)).toHaveLength(2);
    await click("station-order-confirm");
    expect(orders(sent).map((one) => [one.path, one.body])).toEqual([
      ["/api/stations/output", { running: false }],
      ["/api/stations/setups", { action: "load", name: "Sunday" }],
      ["/api/stations/order", { ids: [2, 1] }],
    ]);
  });

  it("warns that saving restarts the multiplexer and sends the coding and the protection", async () => {
    const sent = await show({ view: editable });
    await click("station-edit");
    expect(box.querySelector('[data-testid="interrupts"]')!.textContent).toContain("only the audio");
    await click("station-save");
    expect(orders(sent)[0]!.body).toMatchObject({ codec: "dab+", protection: 3 });
  });

  const field = <T extends HTMLElement>(name: string) => box.querySelector<T>(`[name="${name}"]`)!;
  const choose = (name: string, value: string) => act(async () => {
    const list = field<HTMLSelectElement>(name);
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(list, value);
    list.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const submit = () => act(async () => box.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));

  it("greys out the channel modes where the service takes none, and sends none", async () => {
    const sent = await show({ view: editable });
    await click("station-edit");
    expect(field<HTMLSelectElement>("channel_mode").disabled).toBe(true);
    expect(field<HTMLInputElement>("external-encoder").disabled).toBe(true);
    expect(box.textContent).toContain(STATION_EDITOR_TEXT.en.cmNone);
    await submit();
    expect(orders(sent)[0]!.body).not.toHaveProperty("channel_mode");
  });

  it("offers the modes the service takes for the coding, and asks before a change that restarts the multiplexer", async () => {
    const offered = { ...editable, report: { ...editable.report!, channel_modes: { "dab+": ["stereo", "mono"], dab: ["stereo", "joint_stereo"] } } } as StationsView;
    const sent = await show({ view: offered });
    await click("station-edit");
    const enabled = () => [...field<HTMLSelectElement>("channel_mode").options].filter((one) => !one.disabled).map((one) => one.value);
    expect([...field<HTMLSelectElement>("channel_mode").options].map((one) => one.value)).toEqual([...CHANNEL_MODES["dab+"]]);
    expect(enabled()).toEqual(["stereo", "mono"]);
    await choose("channel_mode", "mono");
    await submit();
    // The channel mode restarts only the station, so nothing is asked.
    expect(orders(sent)[0]!.body).toMatchObject({ channel_mode: "mono", codec: "dab+" });
    await click("station-edit");
    await choose("bitrate_kbps", "64");
    await submit();
    expect(orders(sent)).toHaveLength(1);
    await click("station-restart-confirm");
    expect(orders(sent)[1]!.body).toMatchObject({ bitrate_kbps: 64 });
  });

  const all = [32, 64, 96, 128, 144, 192];
  const capabilities = [
    { id: "synwave", name: "SYNWAVE-ENCODER", installed: true, default: true, codecs: { "dab+": { channel_modes: { stereo: all, mono: all }, sbr: { selectable: true, always_up_to_kbps: 48, automatic_up_to_kbps: 80 } }, dab: { channel_modes: { stereo: [96, 128] } } },
      options: [{ field: "psy_model", values: ["improved", "classic", "tuned"], default: "", codecs: ["dab+", "dab"] }] },
    { id: "odr", name: "ODR-AudioEnc", installed: false, codecs: { "dab+": { channel_modes: { stereo: all, mono: [32, 64] }, sbr: { selectable: true, always_up_to_kbps: 48 } } }, options: [] },
  ];

  it("keeps to the bit rates the encoder publishes and offers the psychoacoustic model only where it applies", async () => {
    const offered = { ...editable, report: { ...editable.report!, encoder: "synwave", encoders: { synwave: true, odr: true }, encoder_capabilities: capabilities, sbr_available: true,
      channel_modes: { "dab+": ["stereo", "mono"], dab: ["stereo"] }, stations: [{ ...editable.report!.stations[0]!, encoder: "", psy_model: "", bitrate_kbps: 96 }] } } as StationsView;
    const sent = await show({ view: offered });
    await click("station-edit");
    await choose("psy_model", "tuned");
    await choose("channel_mode", "mono");
    await submit();
    expect(orders(sent)[0]!.body).toMatchObject({ psy_model: "tuned", channel_mode: "mono", encoder: "" });
    await click("station-edit");
    await choose("channel_mode", "mono");
    await choose("encoder", "odr");
    expect(field<HTMLSelectElement>("psy_model").disabled).toBe(true);
    expect([...field<HTMLSelectElement>("bitrate_kbps").options].filter((one) => !one.disabled).map((one) => one.value)).toEqual(["32", "64"]);
    expect(box.textContent).toContain(fill(ENCODER_TEXT.en.badRate, { rate: 96 }));
    expect(box.querySelector<HTMLButtonElement>('[data-action="station-save"]')!.disabled).toBe(true);
  });

  it("offers only the encoders the service publishes, sends the one chosen and greys out what does not apply", async () => {
    const offered = { ...editable, report: { ...editable.report!, encoder: "synwave", encoders: { synwave: true, odr: false }, sbr_available: true,
      external_inputs: ["zmq"], encoder_capabilities: capabilities, channel_modes: { "dab+": ["stereo", "mono"], dab: ["stereo"] },
      stations: [{ ...editable.report!.stations[0]!, encoder: "", encoder_in_use: "synwave" }] } } as StationsView;
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      const sent = await show({ view: offered, language });
      await click("station-edit");
      const own = ENCODER_TEXT[language];
      const choice = field<HTMLSelectElement>("encoder");
      expect([...choice.options].map((one) => [one.value, one.disabled]), language).toEqual([["", false], ["synwave", false], ["odr", true]]);
      expect(choice.options[2]!.textContent, language).toContain(own.missing);
      const table = box.querySelector('[data-testid="encoder-comparison"]')!.textContent;
      expect(table, language).toContain("ODR-AudioEnc");
      expect(table, language).toContain(fill(own.sbrAuto, { kbps: 80 }));
      expect(STATION_TEXT[language].a_ENCODER_FALLBACK, language).not.toBe("");
      await choose("encoder", "synwave");
      await submit();
      expect(orders(sent)[0]!.body, language).toMatchObject({ encoder: "synwave" });
      await click("station-edit");
      await act(async () => field<HTMLInputElement>("external-encoder").click());
      expect([field<HTMLSelectElement>("encoder").disabled, field<HTMLSelectElement>("channel_mode").disabled, box.querySelector<HTMLInputElement>('input[name="sbr"]')!.disabled], language).toEqual([true, true, true]);
      expect(box.querySelector("form")!.textContent, language).toContain(own.whyExternal);
      await act(async () => root!.unmount());
      root = null;
      box.remove();
    }
  }, 30_000);

  it("offers no encoder where the service does not publish them, says so and sends none", async () => {
    const sent = await show({ view: editable });
    await click("station-edit");
    expect(box.querySelector('select[name="encoder"]')).toBeNull();
    expect(box.querySelector('[data-testid="encoder-comparison"]')).toBeNull();
    expect(box.querySelector('[data-testid="encoders-not-published"]')).not.toBeNull();
    await submit();
    expect(orders(sent)[0]!.body).not.toHaveProperty("encoder");
  });

  it("takes an external encoder where the service does, and applies the network settings after a confirmation", async () => {
    const network = { zmq_enabled: false, watch_multiplex: false, inputs: [], destinations: [] };
    const offered = { ...editable, report: { ...editable.report!, output: false, external_inputs: ["zmq", "tcp", "udp"], network } } as StationsView;
    const sent = await show({ view: offered });
    await click("station-edit");
    await act(async () => field<HTMLInputElement>("external-encoder").click());
    expect(box.textContent).toContain(STATION_TEXT.en.a_ZMQ_OFF);
    await choose("external-kind", "udp");
    await submit();
    expect(orders(sent)[0]!.body).toMatchObject({ external_encoder: "udp:127.0.0.1:9201" });
    await click("section-outputs");
    await act(async () => box.querySelector<HTMLInputElement>('input[name="zmq_enabled"]')!.click());
    await click("station-network-apply");
    expect(orders(sent)).toHaveLength(1);
    await click("station-network-confirm");
    expect([orders(sent)[1]!.path, orders(sent)[1]!.body]).toEqual(["/api/stations/network", { zmq_enabled: true, watch_multiplex: false, destinations: [] }]);
  });

  it("says the refusals and alarms of the new fields in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      for (const code of ["channel_mode", "external_encoder", "port_taken", "use_station", "external_audio"]) {
        expect(refusalWords(EDITOR_TEXT[language], { code, params: { port: 9201 } }), `${language} ${code}`).not.toBe(refusalWords(EDITOR_TEXT[language], { code: "nothing" }));
      }
      for (const key of ["o_external", "a_ZMQ_OFF", "a_PORT_TAKEN"] as const) expect(STATION_TEXT[language][key], `${language} ${key}`).toBeTruthy();
    }
  });

  it("asks before renaming a running multiplex", async () => {
    const sent = await show({ view: editable });
    await click("ensemble-edit");
    await act(async () => box.querySelector('[data-testid="ensemble-form"]')!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
    expect(orders(sent)).toHaveLength(0);
    await click("ensemble-restart-confirm");
    expect(orders(sent)[0]!.path).toBe("/api/stations/ensemble");
  });

  it("shows the sub-channels, and ETI and EDI only as far as they are known", async () => {
    await show({ view: editable });
    await click("section-subchannels");
    expect(box.querySelectorAll('[data-testid="station-subchannels"] tbody tr')).toHaveLength(2);
    await click("section-outputs");
    const state = (key: string) => box.querySelector(`[data-output="${key}"]`)!;
    expect([state("eti_file").getAttribute("data-state"), state("edi_udp").getAttribute("data-state")]).toEqual(["writing", "unknown"]);
    expect(state("eti_file").textContent).toContain(STATION_EDITOR_TEXT.en.notReported);
    await act(async () => root!.unmount());
    root = null;
    box.remove();
    await show({ view: { ...editable, report: { ...editable.report!, output: false, outputs: { eti_file: "out.eti", edi_udp: "" } } } });
    await click("section-outputs");
    expect([state("eti_file").getAttribute("data-state"), state("edi_udp").getAttribute("data-state")]).toEqual(["stopped", "off"]);
  });

  it("hides what is switched off and sends a change of a switch", async () => {
    const off = Object.fromEntries(STATION_SWITCHES.map((name) => [name, false])) as StationSwitches;
    const sent = await show({ view: { ...editable, switches: off } });
    for (const action of ["station-add", "station-edit", "station-remove", "station-listen", "station-monitor", "station-up", "multiplex-new", "ensemble-edit", "setups-open", "test-open"]) {
      expect(find(action), action).toBeNull();
    }
    expect(box.querySelector('[data-testid="vu"]')).toBeNull();
    expect(find("output-stop")).not.toBeNull();
    expect(sent.some((one) => one.path === "/api/stations/levels")).toBe(false);
    await click("section-switches");
    await act(async () => box.querySelector<HTMLInputElement>('input[name="switch-edit"]')!.click());
    expect(orders(sent).map((one) => [one.path, one.body])).toEqual([["/api/stations/switches", { edit: true }]]);
  });

  it("has every text of the sections in the eight languages, and reads a sample as dBFS", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      const texts = STATION_EDITOR_TEXT[language];
      expect(Object.values(texts).every((value) => value !== ""), language).toBe(true);
      expect(texts.over, language).toContain("{over}");
    }
    expect([dbfsOfSample(32767), dbfsOfSample(3277), dbfsOfSample(0), dbfsOfSample(null)]).toEqual([0, -20, -90, null]);
  });

  it("says why an order was refused, in the eight languages", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      const said = refusalWords(EDITOR_TEXT[language], { code: "capacity", field: "bitrate_kbps", params: { used: 900, total: 864 } });
      expect(said, language).toContain("900");
      expect(Object.values(EDITOR_TEXT[language]).every((value) => value !== ""), language).toBe(true);
    }
    expect(refusalWords(EDITOR_TEXT.en, {})).toBeNull();
  });
});

describe("the leveller, the ETI and EDI files and the languages of the service", () => {
  const offered = {
    ...editable,
    report: {
      ...editable.report!, leveller: "synwave", levellers: { synwave: false, loudnorm: true }, loudness_target: { lufs: -23, true_peak_dbtp: -2 },
      files: { eti: false, edi: false }, languages: [{ code: 0, tag: "", name: "Unknown" }, { code: 10, tag: "es", name: "Spanish" }],
      alarms: [{ code: "LEVELLER_FALLBACK", severity: "warning" }],
      stations: [{ ...editable.report!.stations[0]!, leveller: "", leveller_in_use: "loudnorm" }],
    },
  } as StationsView;
  const select = (name: string) => box.querySelector<HTMLSelectElement>(`select[name="${name}"]`)!;
  const pick = (name: string, value: string) => act(async () => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(select(name), value);
    select(name).dispatchEvent(new Event("change", { bubbles: true }));
  });

  it("chooses the general leveller and says which one levels each station", async () => {
    const sent = await show({ view: offered });
    expect(box.querySelector('[data-testid="leveller-in-use"]')!.textContent).toContain("FFmpeg loudnorm");
    expect(box.querySelector('[data-testid="general-leveller"]')!.textContent).toContain("-23 LUFS");
    expect([...select("general-leveller").options].map((one) => one.disabled)).toEqual([false, true, false]);
    expect(box.querySelector('[data-testid="station-alarms"]')!.textContent).not.toContain("LEVELLER_FALLBACK");
    await pick("general-leveller", "loudnorm");
    expect(orders(sent).map((one) => [one.path, one.body])).toEqual([["/api/stations/leveller", { leveller: "loudnorm" }]]);
  });

  it("turns an ETI file on only after a confirmation while the output runs", async () => {
    const sent = await show({ view: offered });
    await click("section-outputs");
    await act(async () => box.querySelector<HTMLInputElement>('input[name="eti-file"]')!.click());
    expect(orders(sent)).toHaveLength(0);
    await click("station-files-confirm");
    expect(orders(sent).map((one) => [one.path, one.body])).toEqual([["/api/stations/files", { eti: true }]]);
  });

  it("offers the languages the service knows and the leveller of a station", async () => {
    await show({ view: offered });
    await click("station-edit");
    expect([...select("language").options].map((one) => one.value)).toEqual(["0", "10"]);
    expect([...select("leveller").options].map((one) => one.value)).toEqual(["", "synwave", "loudnorm"]);
  });

  it("shows none of it with a service without the choice", async () => {
    await show({ view: editable });
    expect(box.querySelector('[data-testid="general-leveller"]')).toBeNull();
    await click("section-outputs");
    expect(box.querySelector('[data-testid="station-files"]')).toBeNull();
  });
});
