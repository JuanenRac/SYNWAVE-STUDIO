// =============================================================================
// SYNWAVE - src/views/useSnapshots.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The FM and DAB snapshots, asked again while their panel is open. What stops
// arriving is shown as old, never as current. It only reads.
import { useEffect, useState } from "react";
import { ApiFailure } from "../api/client";
import type { Quality } from "../api/types";
import { STATE_STALE_MS } from "../model";

export const SNAPSHOT_POLL_MS = 2000;

export interface Snapshots<T, C = unknown> {
  channels: T[] | null;
  /** What the DAB answer may carry beside the channels, from the same answer. */
  chain: C | undefined;
  /** The answers stopped arriving: what is shown is old. */
  old: boolean;
  problem: "tooOld" | "failed" | null;
}

export function useSnapshots<T, C = unknown>(read: () => Promise<{ data: { channels: T[]; chain?: C } }>): Snapshots<T, C> {
  const [state, setState] = useState<{ channels: T[] | null; chain?: C; at: number; now: number; problem: Snapshots<T>["problem"] }>(
    { channels: null, at: 0, now: 0, problem: null });
  useEffect(() => {
    let shown = true;
    let busy = false;
    const ask = async () => {
      setState((old) => ({ ...old, now: Date.now() }));
      if (busy) return;
      busy = true;
      try {
        const { data } = await read();
        if (!Array.isArray(data.channels)) throw new ApiFailure("INTERNAL_FAULT");
        if (shown) setState({ channels: data.channels, chain: data.chain, at: Date.now(), now: Date.now(), problem: null });
      } catch (failure) {
        const problem = failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed";
        if (shown) setState((old) => ({ ...old, problem }));
      }
      busy = false;
    };
    void ask();
    const timer = setInterval(() => void ask(), SNAPSHOT_POLL_MS);
    return () => {
      shown = false;
      clearInterval(timer);
    };
  }, [read]);
  return { channels: state.channels, chain: state.chain, old: state.channels !== null && (state.problem !== null || state.now - state.at > STATE_STALE_MS), problem: state.problem };
}

/** The quality to show: a good snapshot that stopped arriving is old. */
export const shownQuality = (quality: Quality, old: boolean): Quality => (old && quality === "VALID" ? "STALE" : quality);

/** Only a good or an old snapshot has figures to write. */
export const hasFigures = (quality: Quality) => quality === "VALID" || quality === "STALE";
