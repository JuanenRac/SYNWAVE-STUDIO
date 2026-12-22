// =============================================================================
// SYNWAVE - src/model.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiFailure, Client } from "./api/client";
import { connectLive, liveUrl } from "./api/live";
import type { ServerEvent } from "./api/types";
import { isFresh, mergeEvents, settingsFrom, shownReading, shownValue, sortAlarms, stepsFor, summarizeReadings } from "./model";
import { forget, keep, remembered, SESSION_KEY } from "./session";
import { alarm, FakeSocket, reading } from "./testServer";

describe("readings", () => {
  it("turns a good value that stops arriving into a stale one", () => {
    expect(shownReading(reading, 1000).quality).toBe("VALID");
    expect(shownReading(reading, 3500).quality).toBe("STALE");
    expect(shownReading({ ...reading, sample_period_ms: 5000 }, 10_000).quality).toBe("VALID");
    expect(shownReading(reading, 2000).ageMs).toBe(2000);
  });

  it("never improves a quality and writes no value for a bad one", () => {
    expect(shownReading({ ...reading, quality: "SENSOR_FAULT" }, 0).quality).toBe("SENSOR_FAULT");
    expect(shownValue(shownReading({ ...reading, quality: "INVALID" }, 0))).toBeNull();
    expect(shownValue(shownReading({ ...reading, value: null }, 0))).toBeNull();
    expect(shownValue(shownReading(reading, 9000))).toBe("12");
    expect(isFresh(null, 0)).toBe(false);
  });
});

describe("telemetry summary", () => {
  const fault = { ...reading, metric_id: "sim.sensor", quality: "SENSOR_FAULT" as const };

  it("counts what can be believed, what is old and what is unusable", () => {
    expect(summarizeReadings([reading, fault], 500)).toEqual({ total: 2, valid: 1, stale: 0, unusable: 1, lastSeconds: 1 });
    expect(summarizeReadings([reading, fault], 4000)).toMatchObject({ valid: 0, stale: 1, unusable: 1, lastSeconds: 4 });
  });

  it("says nothing was received when nothing has arrived", () => {
    expect(summarizeReadings([], Number.POSITIVE_INFINITY)).toEqual({ total: 0, valid: 0, stale: 0, unusable: 0, lastSeconds: null });
    expect(summarizeReadings([reading], Number.POSITIVE_INFINITY).stale).toBe(1);
  });
});

describe("views", () => {
  it("puts active and severe alarms first", () => {
    const sorted = sortAlarms([{ ...alarm, alarm_id: "closed", active: false, severity: "CRITICAL" }, alarm, { ...alarm, alarm_id: "bad", severity: "ERROR" }]);
    expect(sorted.map((item) => item.alarm_id)).toEqual(["bad", "a1", "closed"]);
  });

  it("merges events without repeats and drops those of another boot", () => {
    const event = (sequence: number, boot_id = "b") => ({ sequence, boot_id }) as ServerEvent;
    expect(mergeEvents([event(1)], [event(2), event(1), event(9, "old")], "b").map((item) => item.sequence)).toEqual([2, 1]);
  });

  it("offers only the steps of each state", () => {
    expect(stepsFor("PREPARED")).toEqual(["commit", "abort"]);
    expect(stepsFor("COMPLETE")).toEqual([]);
    expect(stepsFor("ROLLBACK_REQUIRED")).toEqual([]);
  });

  it("accepts only settings the API accepts", () => {
    expect(settingsFrom([{ name: "a.b", type: "number", value: "1.5" }, { name: "c", type: "boolean", value: "true" }])).toEqual({ "a.b": 1.5, c: true });
    expect(settingsFrom([{ name: "a", type: "number", value: "" }])).toBeNull();
    expect(settingsFrom([{ name: "A", type: "text", value: "x" }])).toBeNull();
    expect(settingsFrom([{ name: "a", type: "text", value: "x" }, { name: "a", type: "text", value: "y" }])).toBeNull();
    expect(settingsFrom([])).toBeNull();
  });
});

describe("remembered session", () => {
  const storage = () => {
    const items = new Map<string, string>();
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    } as Storage;
  };

  it("keeps the token only on request and ignores damaged content", () => {
    const store = storage();
    keep({ token: "t" }, false, store);
    expect(remembered(store)).toBeNull();
    keep({ token: "t" }, true, store);
    expect(remembered(store)).toEqual({ token: "t" });
    // What an earlier Studio stored also had a user name, which is no longer read.
    store.setItem(SESSION_KEY, JSON.stringify({ actor: "old", token: "t" }));
    expect(remembered(store)).toEqual({ token: "t" });
    forget(store);
    expect(remembered(store)).toBeNull();
    store.setItem(SESSION_KEY, "{");
    expect(remembered(store)).toBeNull();
  });
});

describe("client", () => {
  const session = { token: "secret" };

  it("reports the code of the server and the loss of the network", async () => {
    const refused = new Client(session, "", async () => new Response(JSON.stringify({ status: "error", error: { code: "STALE_REVISION" } }), { status: 409 }));
    await expect(refused.system()).rejects.toMatchObject({ code: "STALE_REVISION" });
    const lost = new Client(session, "", async () => Promise.reject(new TypeError("down")));
    await expect(lost.system()).rejects.toEqual(new ApiFailure("NETWORK"));
    const odd = new Client(session, "", async () => new Response("<html>", { status: 502 }));
    await expect(odd.system()).rejects.toMatchObject({ code: "NETWORK" });
  });

  it("asks who the token is before the first order and gives every order its own identifier", async () => {
    const orders: { command_id: string; actor: string }[] = [];
    let asked = 0;
    const client = new Client(session, "", async (url, init) => {
      if (String(url).endsWith("/api/v1/me")) {
        asked += 1;
        return new Response(JSON.stringify({ status: "ok", data: { actor: "maria", role: "engineer", permissions: [] } }));
      }
      orders.push(JSON.parse(String(init?.body)) as { command_id: string; actor: string });
      return new Response(JSON.stringify({ status: "ok", data: { resource: {} } }));
    });
    await client.step("t1", "stage");
    await client.step("t1", "stage");
    expect(asked).toBe(1);
    expect(orders.map((order) => order.actor)).toEqual(["maria", "maria"]);
    expect(new Set(orders.map((order) => order.command_id)).size).toBe(2);
  });
});

describe("live channel", () => {
  afterEach(() => vi.useRealTimers());

  it("authenticates first, reconnects after a loss and stops when closed", () => {
    vi.useFakeTimers();
    const connected = vi.fn();
    const events = vi.fn();
    const handlers = { connected, event: events, snapshot: vi.fn(), telemetry: vi.fn() };
    const close = connectLive(liveUrl({ protocol: "https:", host: "studio" }), "secret", handlers, (url) => new FakeSocket(url));
    const first = FakeSocket.last!;
    expect(first.url).toBe("wss://studio/ws");
    first.onopen?.();
    expect(first.sent).toEqual([JSON.stringify({ type: "auth", token: "secret" })]);
    first.receive({ service: "SYNWAVE-SERVER" });
    first.onmessage?.({ data: "not json" });
    for (const odd of ["null", "5", "true", '"text"', "[1]"]) expect(() => first.onmessage?.({ data: odd })).not.toThrow();
    first.receive({ type: "event", event: { sequence: 1 } });
    expect(events).toHaveBeenCalledTimes(1);
    first.onclose?.();
    expect(connected).toHaveBeenLastCalledWith(false);
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.last).not.toBe(first);
    close();
    const last = FakeSocket.last;
    vi.advanceTimersByTime(60_000);
    expect(FakeSocket.last).toBe(last);
    expect(last?.closed).toBe(true);
  });
});
