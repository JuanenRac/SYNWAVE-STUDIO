// =============================================================================
// SYNWAVE - src/useStudio.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What a signed-in page knows about the server. State and alarms are asked
// every 2 s; telemetry and events come on the live channel, and are asked for
// too while that channel is closed.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiFailure, type Client } from "./api/client";
import { connectLive, liveUrl, type SocketFactory } from "./api/live";
import type { Alarm, Identity, Reading, ServerEvent, SystemView } from "./api/types";
import { auditOnly, mergeEvents } from "./model";

export const POLL_MS = 2000;

export interface StudioState {
  me: Identity | null;
  system: SystemView | null;
  systemAt: number | null;
  /** Time of the server in that same answer, when it says it. */
  serverAt?: number;
  alarms: Alarm[];
  readings: Reading[];
  readingsAt: number | null;
  events: ServerEvent[];
  eventsGap: boolean;
  bootId: string | null;
  live: boolean;
  offline: boolean;
}

const EMPTY: StudioState = {
  me: null, system: null, systemAt: null, alarms: [], readings: [], readingsAt: null, events: [], eventsGap: false, bootId: null, live: false, offline: false,
};

export function useStudio(client: Client, onRejected: (why: "restarted" | "ended") => void, socket?: SocketFactory) {
  const [state, setState] = useState<StudioState>(() => ({ ...EMPTY, me: client.identity }));
  const [now, setNow] = useState(() => Date.now());
  const seen = useRef<{ boot: string; sequence: number } | null>(null);
  const live = useRef(false);
  const busy = useRef(false);
  const again = useRef(false);
  // Nothing of the status is asked for a role that may not read it.
  const closed = auditOnly(client.identity);
  const rejected = useRef(onRejected);
  rejected.current = onRejected;

  /** Takes over a new start of the server: what was known of the old one is dropped. */
  const boot = useCallback((bootId: string) => {
    setState((old) => (old.bootId === bootId ? old : { ...old, bootId, events: [], eventsGap: false }));
  }, []);

  const addEvents = useCallback((incoming: ServerEvent[], bootId: string) => {
    for (const event of incoming) {
      if (seen.current === null || seen.current.boot !== event.boot_id || event.sequence > seen.current.sequence) {
        seen.current = { boot: event.boot_id, sequence: event.sequence };
      }
    }
    setState((old) => ({ ...old, events: mergeEvents(old.events, incoming, bootId) }));
  }, []);

  /** Asks for the events after the last one seen; what the server can no longer give leaves a gap. */
  const catchUp = useCallback(async () => {
    const last = seen.current;
    if (last === null) return;
    const answer = await client.eventsAfter(last.boot, last.sequence);
    if (answer.data.snapshot_required) {
      seen.current = null;
      if (answer.boot_id === last.boot) setState((old) => ({ ...old, eventsGap: true }));
    } else addEvents(answer.data.events, answer.boot_id);
  }, [client, addEvents]);

  const refresh = useCallback(async () => {
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    do {
      again.current = false;
      try {
        const [system, alarms] = await Promise.all([client.system(), client.alarms()]);
        // A new start of the server may give the token another user or role.
        if (system.boot_id !== client.identityBoot) {
          const me = await client.identify();
          setState((old) => ({ ...old, me: me.data }));
        }
        boot(system.boot_id);
        const at = Date.now();
        setState((old) => ({ ...old, system: system.data, systemAt: at, serverAt: Date.parse(system.at ?? ""), alarms: alarms.data.alarms, offline: false }));
        if (!live.current) {
          const telemetry = await client.telemetry();
          setState((old) => ({ ...old, readings: telemetry.data.readings, readingsAt: Date.now() }));
          await catchUp();
        }
      } catch (failure) {
        if (failure instanceof ApiFailure && failure.code === "UNAUTHENTICATED") {
          const boot = failure.details.boot_id;
          rejected.current(typeof boot === "string" && client.identityBoot !== "" && boot !== client.identityBoot ? "restarted" : "ended");
        }
        else setState((old) => ({ ...old, offline: true }));
      }
    } while (again.current);
    busy.current = false;
  }, [client, boot, catchUp]);

  useEffect(() => {
    if (closed) return;
    void refresh();
    const poll = setInterval(() => void refresh(), POLL_MS);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [refresh, closed]);

  useEffect(() => closed ? undefined : connectLive(liveUrl(window.location), client.session.token, {
    connected: (connected) => {
      live.current = connected;
      setState((old) => ({ ...old, live: connected }));
    },
    snapshot: (snapshot) => {
      boot(snapshot.boot_id);
      setState((old) => ({ ...old, readings: snapshot.telemetry, readingsAt: Date.now() }));
      if (seen.current?.boot !== snapshot.boot_id) seen.current = null;
      void catchUp().catch(() => undefined);
      void refresh();
    },
    telemetry: (readings) => setState((old) => ({ ...old, readings, readingsAt: Date.now() })),
    event: (event) => {
      const last = seen.current;
      if (last !== null && last.boot === event.boot_id && event.sequence > last.sequence + 1) {
        void catchUp().then(() => addEvents([event], event.boot_id)).catch(() => addEvents([event], event.boot_id));
      } else addEvents([event], event.boot_id);
      void refresh();
    },
  }, socket), [client, boot, catchUp, addEvents, refresh, socket, closed]);

  return { state, now, refresh };
}
