// =============================================================================
// SYNWAVE - src/api/live.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The /ws channel: the token is the first message; then a snapshot, events and
// telemetry arrive. It reconnects by itself and never sends an order.
import type { Reading, ServerEvent, Snapshot } from "./types";

export interface LiveHandlers {
  snapshot: (snapshot: Snapshot) => void;
  event: (event: ServerEvent) => void;
  telemetry: (readings: Reading[]) => void;
  /** true from the snapshot on, false as soon as the channel closes. */
  connected: (connected: boolean) => void;
}

export interface Socket {
  send: (data: string) => void;
  close: () => void;
  onopen: (() => void) | null;
  onmessage: ((message: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
}

export type SocketFactory = (url: string) => Socket;

/** A JSON object: not null, a number, a text or a list. */
const isRecord = (value: unknown): boolean => typeof value === "object" && value !== null && !Array.isArray(value);

export const RETRY_MS = [1000, 2000, 4000, 8000, 10_000] as const;

export function liveUrl(location: { protocol: string; host: string }): string {
  return `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`;
}

/** Returns the function that closes the channel for good. */
export function connectLive(
  url: string,
  token: string,
  handlers: LiveHandlers,
  factory: SocketFactory = (address) => new WebSocket(address) as unknown as Socket,
): () => void {
  let socket: Socket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let stopped = false;

  const open = () => {
    socket = factory(url);
    socket.onopen = () => socket?.send(JSON.stringify({ type: "auth", token }));
    socket.onmessage = ({ data }) => {
      let message: { type?: string; data?: Snapshot; event?: ServerEvent; readings?: Reading[] };
      try {
        const parsed: unknown = JSON.parse(String(data));
        // JSON also reads as null, a number, a text or a list: none of those is a message.
        if (!isRecord(parsed)) return;
        message = parsed as typeof message;
      } catch {
        return;
      }
      // What a message carries is looked at too: a part of another shape is dropped, not shown.
      if (message.type === "snapshot" && isRecord(message.data) && Array.isArray(message.data?.telemetry)) {
        attempts = 0;
        handlers.connected(true);
        handlers.snapshot(message.data);
      } else if (message.type === "event" && message.event && isRecord(message.event)) handlers.event(message.event);
      else if (message.type === "telemetry" && Array.isArray(message.readings)) handlers.telemetry(message.readings.filter(isRecord));
      // Anything else (the public status sent on connection) is of no use here.
    };
    socket.onclose = () => {
      if (stopped) return;
      handlers.connected(false);
      timer = setTimeout(open, RETRY_MS[Math.min(attempts, RETRY_MS.length - 1)]);
      attempts += 1;
    };
  };
  open();

  return () => {
    stopped = true;
    clearTimeout(timer);
    socket?.close();
  };
}
