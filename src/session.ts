// =============================================================================
// SYNWAVE - src/session.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The token lives in memory. It is written to the browser only when the user
// asks to be remembered, and removed on sign out or when the box is cleared.
import type { Session } from "./api/client";

export const SESSION_KEY = "synwave.studio.session";

export function remembered(storage: Storage | undefined = globalThis.localStorage): Session | null {
  try {
    const stored = JSON.parse(storage?.getItem(SESSION_KEY) ?? "null") as Partial<Session> | null;
    return typeof stored?.actor === "string" && typeof stored.token === "string" ? { actor: stored.actor, token: stored.token } : null;
  } catch {
    return null;
  }
}

export function keep(session: Session, remember: boolean, storage: Storage | undefined = globalThis.localStorage): void {
  try {
    if (remember) storage?.setItem(SESSION_KEY, JSON.stringify(session));
    else storage?.removeItem(SESSION_KEY);
  } catch {
    // A browser that refuses storage only means signing in again next time.
  }
}

export function forget(storage: Storage | undefined = globalThis.localStorage): void {
  keep({ actor: "", token: "" }, false, storage);
}
