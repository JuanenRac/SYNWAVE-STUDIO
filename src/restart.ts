// =============================================================================
// SYNWAVE - src/restart.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// After a restart was ordered: wait until the server answers /api/health again,
// and the words for why it was not ordered.
import { ApiFailure, type Client } from "./api/client";
import { label, type Texts } from "./i18n";
import type { SystemTexts } from "./systemText";

export interface RestartTiming {
  /** Time the old program gets to stop before the first question. */
  first: number;
  every: number;
  /** An answer after this long counts even if the server was never found gone. */
  settle: number;
  limit: number;
}

export const RESTART_TIMING: RestartTiming = { first: 3000, every: 1500, settle: 12_000, limit: 120_000 };

/** True when the server answers again; false when it does not within the limit or nobody waits any more. */
export async function serverIsBack(client: Client, stopped: () => boolean = () => false, timing: RestartTiming = RESTART_TIMING): Promise<boolean> {
  const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
  let gone = false;
  let waited = timing.first;
  await pause(timing.first);
  while (!stopped() && waited <= timing.limit) {
    try {
      await client.health();
      if (gone || waited >= timing.settle) return true;
    } catch {
      gone = true;
    }
    await pause(timing.every);
    waited += timing.every;
  }
  return false;
}

export function restartRefusal(own: SystemTexts, text: Texts, failure: unknown): string {
  if (!(failure instanceof ApiFailure)) return text.err_INTERNAL_FAULT;
  if (failure.code === "NOT_FOUND") return own.tooOld;
  const { reason, retry_after_s: wait } = failure.details;
  if (reason === "restart_disabled") return own.restartOff;
  if (reason === "restart_unavailable") return own.restartUnavailable;
  if (reason === "restart_too_soon") return own.restartTooSoon.replace("{0}", typeof wait === "number" ? String(wait) : "75");
  return `${own.refused} ${label(text, "err", failure.code)}`;
}
