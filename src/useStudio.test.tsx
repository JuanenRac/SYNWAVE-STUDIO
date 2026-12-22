// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/useStudio.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The hook of a signed-in page, driven without a browser: a scripted server and
// a live channel moved by hand, with the clock stopped.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Client } from "./api/client";
import type { ServerEvent } from "./api/types";
import { alarm, FakeSocket, reading, system } from "./testServer";
import { POLL_MS, useStudio, type StudioState } from "./useStudio";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const event = (sequence: number, boot = "boot-1"): ServerEvent => ({
  event_id: `e${sequence}`, event_type: "TEST", severity: "INFO", source: "simulator", timestamp_utc: "2000-01-01T10:00:00Z",
  boot_id: boot, config_generation: 0, sequence,
});

/** Answers like the server, but each part can be changed or made to fail by the test. */
class Script {
  boot = "boot-1";
  events: { snapshot_required: boolean; events: ServerEvent[] } = { snapshot_required: false, events: [] };
  fail: Record<string, Response | "network"> = {};
  calls: string[] = [];
  readonly fetch = (async (input: RequestInfo | URL) => {
    const path = String(input);
    this.calls.push(path);
    const failure = Object.entries(this.fail).find(([part]) => path.includes(part))?.[1];
    if (failure === "network") throw new TypeError("offline");
    if (failure) return failure;
    const data = path.endsWith("/me") ? { actor: "maria", role: "engineer", permissions: [] }
      : path.endsWith("/system") ? system
        : path.endsWith("/telemetry") ? { readings: [reading] }
          : path.endsWith("/alarms") ? { alarms: [alarm] }
            : this.events;
    return new Response(JSON.stringify({ system_boot_id: this.boot, config_generation: 0, status: "ok", data }));
  }) as typeof fetch;

  count(part: string) {
    return this.calls.filter((path) => path.includes(part)).length;
  }
}

const unauthenticated = () => new Response(JSON.stringify({ status: "error", error: { code: "UNAUTHENTICATED" } }), { status: 401 });

let host: HTMLDivElement;
let root: Root;
let script: Script;
let client: Client;
let rejected: ReturnType<typeof vi.fn>;
let latest: { state: StudioState; now: number; refresh: () => Promise<void> };

function Probe() {
  latest = useStudio(client, rejected as unknown as () => void, (url) => new FakeSocket(url));
  return null;
}

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});

async function mount() {
  act(() => root.render(<Probe />));
  await flush();
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeSocket.last = null;
  script = new Script();
  client = new Client({ token: "good-token" }, "", script.fetch);
  rejected = vi.fn();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("useStudio: polling", () => {
  it("asks for state, alarms, then telemetry and events while the live channel is closed", async () => {
    await mount();
    expect(latest.state.system).toEqual(system);
    expect(latest.state.alarms).toEqual([alarm]);
    expect(latest.state.readings).toEqual([reading]);
    expect(latest.state.offline).toBe(false);
    expect(latest.state.live).toBe(false);
    expect(latest.state.bootId).toBe("boot-1");
    expect(latest.state.systemAt).not.toBeNull();
    expect(latest.state.readingsAt).not.toBeNull();
  });

  it("asks again every POLL_MS and moves its clock every second", async () => {
    await mount();
    const before = script.count("/system");
    const clock = latest.now;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    expect(script.count("/system")).toBe(before + 1);
    expect(latest.now).toBeGreaterThan(clock);
  });

  it("stops asking when the page goes away", async () => {
    await mount();
    act(() => root.unmount());
    const before = script.calls.length;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS * 3);
    });
    expect(script.calls.length).toBe(before);
    root = createRoot(host);
  });

  it("marks the page offline on a network failure and back online on the next answer", async () => {
    script.fail["/system"] = "network";
    await mount();
    expect(latest.state.offline).toBe(true);
    expect(rejected).not.toHaveBeenCalled();
    delete script.fail["/system"];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    expect(latest.state.offline).toBe(false);
    expect(latest.state.system).toEqual(system);
  });

  it("calls onRejected, and does not go offline, when the token is refused", async () => {
    script.fail["/alarms"] = unauthenticated();
    await mount();
    expect(rejected).toHaveBeenCalledTimes(1);
    expect(latest.state.offline).toBe(false);
  });

  it("asks who the token is again when the server has started anew", async () => {
    client.identityBoot = "boot-0";
    await mount();
    expect(script.count("/me")).toBe(1);
    expect(latest.state.me?.actor).toBe("maria");
    expect(client.identityBoot).toBe("boot-1");
  });

  it("does not ask who the token is when the start is the one already known", async () => {
    client.identityBoot = "boot-1";
    await mount();
    expect(script.count("/me")).toBe(0);
  });

  it("runs one more round, not two at once, when a refresh arrives while one is running", async () => {
    await mount();
    const before = script.count("/system");
    await act(async () => {
      const first = latest.refresh();
      const second = latest.refresh();
      const third = latest.refresh();
      await Promise.all([first, second, third]);
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(script.count("/system") - before).toBe(2);
  });
});

describe("useStudio: events", () => {
  it("keeps the events of the catch-up and the gap flag false", async () => {
    script.events = { snapshot_required: false, events: [event(1)] };
    await mount();
    // Nothing was seen before the first answer, so there is nothing to catch up on yet.
    expect(latest.state.events).toEqual([]);
    expect(latest.state.eventsGap).toBe(false);
  });

  it("takes an event of the live channel and then asks for the ones it missed", async () => {
    await mount();
    act(() => FakeSocket.last?.onopen?.());
    act(() => FakeSocket.last?.receive({ type: "snapshot", data: { boot_id: "boot-1", config_generation: 0, health: "ONLINE", transmitter: system.transmitter, alarms: [], telemetry: [reading] } }));
    await flush();
    expect(latest.state.live).toBe(true);
    act(() => FakeSocket.last?.receive({ type: "event", event: event(1) }));
    await flush();
    expect(latest.state.events.map((item) => item.sequence)).toEqual([1]);
    // Sequence 4 follows 1: 2 and 3 were lost, so the server is asked and gives them.
    script.events = { snapshot_required: false, events: [event(2), event(3)] };
    act(() => FakeSocket.last?.receive({ type: "event", event: event(4) }));
    await flush();
    expect(latest.state.events.map((item) => item.sequence)).toEqual([4, 3, 2, 1]);
    expect(script.count("/events?boot_id=boot-1&sequence=1")).toBeGreaterThan(0);
  });

  it("still shows the event when asking for the missed ones fails", async () => {
    await mount();
    act(() => FakeSocket.last?.receive({ type: "snapshot", data: { boot_id: "boot-1", config_generation: 0, health: "ONLINE", transmitter: system.transmitter, alarms: [], telemetry: [] } }));
    await flush();
    act(() => FakeSocket.last?.receive({ type: "event", event: event(1) }));
    await flush();
    script.fail["/events"] = "network";
    act(() => FakeSocket.last?.receive({ type: "event", event: event(9) }));
    await flush();
    expect(latest.state.events.map((item) => item.sequence)).toEqual([9, 1]);
  });

  it("leaves a gap when the server can no longer give what was missed", async () => {
    await mount();
    act(() => FakeSocket.last?.receive({ type: "snapshot", data: { boot_id: "boot-1", config_generation: 0, health: "ONLINE", transmitter: system.transmitter, alarms: [], telemetry: [] } }));
    await flush();
    act(() => FakeSocket.last?.receive({ type: "event", event: event(1) }));
    await flush();
    script.events = { snapshot_required: true, events: [] };
    act(() => FakeSocket.last?.receive({ type: "event", event: event(7) }));
    await flush();
    expect(latest.state.eventsGap).toBe(true);
  });

  it("drops what it knew of an old start when the server starts anew", async () => {
    await mount();
    act(() => FakeSocket.last?.receive({ type: "snapshot", data: { boot_id: "boot-1", config_generation: 0, health: "ONLINE", transmitter: system.transmitter, alarms: [], telemetry: [] } }));
    await flush();
    act(() => FakeSocket.last?.receive({ type: "event", event: event(1) }));
    await flush();
    expect(latest.state.events).toHaveLength(1);
    script.boot = "boot-2";
    act(() => FakeSocket.last?.receive({ type: "snapshot", data: { boot_id: "boot-2", config_generation: 0, health: "ONLINE", transmitter: system.transmitter, alarms: [], telemetry: [] } }));
    await flush();
    expect(latest.state.bootId).toBe("boot-2");
    expect(latest.state.events).toEqual([]);
    expect(latest.state.eventsGap).toBe(false);
  });
});

describe("useStudio: live channel", () => {
  it("stops asking for telemetry while the channel is open and starts again when it closes", async () => {
    await mount();
    act(() => FakeSocket.last?.receive({ type: "snapshot", data: { boot_id: "boot-1", config_generation: 0, health: "ONLINE", transmitter: system.transmitter, alarms: [], telemetry: [] } }));
    await flush();
    const open = script.count("/telemetry");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    expect(script.count("/telemetry")).toBe(open);
    act(() => FakeSocket.last?.onclose?.());
    expect(latest.state.live).toBe(false);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    expect(script.count("/telemetry")).toBeGreaterThan(open);
  });

  it("takes the telemetry that arrives on the channel", async () => {
    await mount();
    const other = { ...reading, value: 13 };
    act(() => FakeSocket.last?.receive({ type: "telemetry", readings: [other] }));
    expect(latest.state.readings).toEqual([other]);
    expect(latest.state.readingsAt).not.toBeNull();
  });

  it("sends the token as the first message and closes the channel with the page", async () => {
    await mount();
    const socket = FakeSocket.last;
    act(() => socket?.onopen?.());
    expect(socket?.sent).toEqual([JSON.stringify({ type: "auth", token: "good-token" })]);
    act(() => root.unmount());
    expect(socket?.closed).toBe(true);
    root = createRoot(host);
  });
});
