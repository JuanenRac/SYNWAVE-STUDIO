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
      expect(box.querySelectorAll("meter")).toHaveLength(2);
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
