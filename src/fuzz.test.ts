// =============================================================================
// SYNWAVE - src/fuzz.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Random input with a fixed seed: what arrives on the live channel and what is found in the storage of the browser.
import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { connectLive, type Socket } from "./api/live";
import { remembered, SESSION_KEY } from "./session";

/** mulberry32: the same seed gives the same run. */
function random(seed: number) {
  let state = seed >>> 0;
  return (limit: number) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * limit);
  };
}

const KEYS = ["type", "data", "event", "readings", "telemetry", "boot_id", "token", "iv", "sequence", "__proto__"];
const WORDS = ["snapshot", "event", "telemetry", "auth", "", "AAAA", "%%%", "s.token"];

function value(below: (limit: number) => number, depth = 0): unknown {
  switch (below(depth > 2 ? 4 : 6)) {
    case 0: return WORDS[below(WORDS.length)];
    case 1: return [0, -1, 1.5, 1e308][below(4)];
    case 2: return [true, false, null][below(3)];
    case 3: return String.fromCharCode(32 + below(90)).repeat(below(5));
    case 4: return Array.from({ length: below(4) }, () => value(below, depth + 1));
    default: return object(below, depth + 1);
  }
}
const object = (below: (limit: number) => number, depth = 0) =>
  Object.fromEntries(Array.from({ length: below(5) }, () => [KEYS[below(KEYS.length)], value(below, depth)]));

const isRecord = (item: unknown) => typeof item === "object" && item !== null && !Array.isArray(item);

describe("random input", () => {
  it("only hands on the parts of a live message that have the right shape", () => {
    const below = random(77003);
    const socket: Socket = { send: () => undefined, close: () => undefined, onopen: null, onmessage: null, onclose: null };
    let handed = 0;
    const close = connectLive("ws://studio/ws", "token", {
      connected: () => undefined,
      snapshot: (snapshot) => { handed += 1; expect(Array.isArray(snapshot.telemetry)).toBe(true); },
      event: (event) => { handed += 1; expect(isRecord(event)).toBe(true); },
      telemetry: (readings) => { handed += 1; expect(readings.every(isRecord)).toBe(true); },
    }, () => socket);
    for (let turn = 0; turn < 5000; turn += 1) {
      const message = { ...object(below), type: WORDS[below(3)], [KEYS[1 + below(3)]!]: value(below) };
      const text = below(10) === 0 ? String(value(below)) : JSON.stringify(message);
      expect(() => socket.onmessage?.({ data: text })).not.toThrow();
    }
    expect(handed).toBeGreaterThan(0);
    close();
  });

  it("takes anything found where the session is remembered as no session", async () => {
    const below = random(4451);
    for (let turn = 0; turn < 300; turn += 1) {
      const found = value(below);
      // A plain token is what an earlier Studio stored; it has its own tests.
      if (typeof (found as { token?: unknown } | null)?.token === "string") continue;
      const text = below(5) === 0 ? String(found) : JSON.stringify(found);
      const storage = { getItem: (key: string) => (key === SESSION_KEY ? text : null), setItem: () => undefined, removeItem: () => undefined } as unknown as Storage;
      expect(await remembered(storage)).toBeNull();
    }
  });
});
