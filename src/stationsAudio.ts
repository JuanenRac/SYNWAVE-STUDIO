// =============================================================================
// SYNWAVE - src/stationsAudio.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Playing in this browser the audio of one station as the server streams it:
// signed 16 bit, 48 kHz, two channels. The request carries the token in its
// header, so it is read with fetch and played with Web Audio.

const RATE = 48_000;
/** More than this waiting to be played is dropped, so that the delay does not grow. */
const AHEAD_MAX_S = 1.5;
const LEAD_S = 0.25;

/** The whole frames of a piece, one array per channel, and the bytes left for the next one. */
export function frames(kept: Uint8Array, piece: Uint8Array): { left: Float32Array<ArrayBuffer>; right: Float32Array<ArrayBuffer>; rest: Uint8Array } {
  const all = new Uint8Array(kept.length + piece.length);
  all.set(kept);
  all.set(piece, kept.length);
  const count = Math.floor(all.length / 4);
  const view = new DataView(all.buffer, 0, count * 4);
  const left = new Float32Array(count);
  const right = new Float32Array(count);
  for (let index = 0; index < count; index += 1) {
    left[index] = view.getInt16(index * 4, true) / 32768;
    right[index] = view.getInt16(index * 4 + 2, true) / 32768;
  }
  return { left, right, rest: all.slice(count * 4) };
}

/** Reads and plays until the stream ends or `signal` stops it. */
export async function play(open: (signal: AbortSignal) => Promise<ReadableStream<Uint8Array>>, signal: AbortSignal): Promise<void> {
  // Made before any wait, while the browser still counts the click of the person.
  const context = new AudioContext({ sampleRate: RATE });
  try {
    await context.resume();
    const reader = (await open(signal)).getReader();
    let kept: Uint8Array = new Uint8Array(0);
    let due = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done || signal.aborted) return;
      const { left, right, rest } = frames(kept, value);
      kept = rest;
      if (left.length === 0) continue;
      if (due < context.currentTime) due = context.currentTime + LEAD_S;
      if (due - context.currentTime > AHEAD_MAX_S) continue;
      const buffer = context.createBuffer(2, left.length, RATE);
      buffer.copyToChannel(left, 0);
      buffer.copyToChannel(right, 1);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.start(due);
      due += buffer.duration;
    }
  } finally {
    void context.close();
  }
}
