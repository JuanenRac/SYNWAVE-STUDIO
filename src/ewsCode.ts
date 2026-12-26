// =============================================================================
// SYNWAVE - src/ewsCode.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The switch "emergency warning from this Studio" and its technician code. Off as shipped and kept in this browser;
// only a salted hash of the code is kept and too many wrong tries make it wait, a reload included. It stops a person
// at an open browser, not somebody who can write its storage: the permission is checked by the server.
// The hash is written here because crypto.subtle is missing on a page served without HTTPS.
export const EWS_KEY = "synwave.studio.ews";
export const CODE_TRIES = 5;
export const CODE_LOCK_MS = 15 * 60 * 1000;
const ROUNDS = 2000;

export interface EwsLocal {
  on: boolean;
  /** Both empty until a code is set. */
  salt: string;
  hash: string;
  failures: number;
  lockedUntil: number;
}

export type CodeResult = "ok" | "wrong" | "locked";

export const validCode = (code: string) => /^[0-9]{4,12}$/.test(code);

const PRIMES = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

const turn = (value: number, by: number) => (value >>> by) | (value << (32 - by));

/** SHA-256 of a text as 64 hexadecimal digits. */
export function sha256(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const data = new DataView(new ArrayBuffer(Math.ceil((bytes.length + 9) / 64) * 64));
  bytes.forEach((byte, at) => data.setUint8(at, byte));
  data.setUint8(bytes.length, 0x80);
  data.setUint32(data.byteLength - 4, bytes.length * 8);
  const state = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const words = new Int32Array(64);
  for (let block = 0; block < data.byteLength; block += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) words[i] = data.getInt32(block + i * 4);
      else {
        const a = words[i - 15]!;
        const b = words[i - 2]!;
        words[i] = words[i - 16]! + (turn(a, 7) ^ turn(a, 18) ^ (a >>> 3)) + words[i - 7]! + (turn(b, 17) ^ turn(b, 19) ^ (b >>> 10));
      }
    }
    let [a, b, c, d, e, f, g, h] = state as [number, number, number, number, number, number, number, number];
    for (let i = 0; i < 64; i++) {
      const one = (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + PRIMES[i]! + words[i]!) | 0;
      const two = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [h, g, f, e, d, c, b, a] = [g, f, e, (d + one) | 0, c, b, a, (one + two) | 0];
    }
    [a, b, c, d, e, f, g, h].forEach((value, at) => { state[at] = (state[at]! + value) | 0; });
  }
  return state.map((value) => (value >>> 0).toString(16).padStart(8, "0")).join("");
}

function hashOf(code: string, salt: string): string {
  let hash = sha256(salt + code);
  for (let i = 1; i < ROUNDS; i++) hash = sha256(hash + salt + code);
  return hash;
}

const shipped = (): EwsLocal => ({ on: false, salt: "", hash: "", failures: 0, lockedUntil: 0 });

export function loadEws(storage: Storage | undefined = globalThis.localStorage): EwsLocal {
  try {
    const found = JSON.parse(storage?.getItem(EWS_KEY) ?? "null") as Partial<EwsLocal> | null;
    if (typeof found?.salt !== "string" || typeof found.hash !== "string") return shipped();
    return {
      // Without a code there is nothing that was switched on.
      on: found.on === true && found.hash !== "", salt: found.salt, hash: found.hash,
      failures: Number(found.failures) || 0, lockedUntil: Number(found.lockedUntil) || 0,
    };
  } catch {
    return shipped();
  }
}

export function saveEws(value: EwsLocal, storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(EWS_KEY, JSON.stringify(value));
  } catch {
    // A browser that refuses storage keeps the switch only while the page is open.
  }
}

export function defineCode(value: EwsLocal, code: string): EwsLocal {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { ...value, salt, hash: hashOf(code, salt), failures: 0, lockedUntil: 0 };
}

/** The value to keep comes back with the answer: it counts the wrong tries. */
export function checkCode(value: EwsLocal, code: string, now = Date.now()): { result: CodeResult; value: EwsLocal } {
  if (now < value.lockedUntil) return { result: "locked", value };
  if (value.hash !== "" && validCode(code) && hashOf(code, value.salt) === value.hash) {
    return { result: "ok", value: { ...value, failures: 0, lockedUntil: 0 } };
  }
  const failures = value.failures + 1;
  if (failures >= CODE_TRIES) return { result: "locked", value: { ...value, failures: 0, lockedUntil: now + CODE_LOCK_MS } };
  return { result: "wrong", value: { ...value, failures } };
}
