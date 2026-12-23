// =============================================================================
// SYNWAVE - src/session.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The token lives in memory. It is written to the browser only when the user
// asks to be remembered, encrypted (AES-GCM) with a key the browser keeps in
// IndexedDB and never hands out, and removed on sign out or when the box is
// cleared. A browser that offers no such key remembers nothing.
import type { Session } from "./api/client";

export const SESSION_KEY = "synwave.studio.session";

const DATABASE = "synwave.studio";
const KEYS = "keys";

/** Counts sign-outs and new writes, so that a slow write never brings back a forgotten token. */
let latest = 0;

const settled = <T>(request: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function vaultKey(): Promise<CryptoKey> {
  const opening = indexedDB.open(DATABASE, 1);
  opening.onupgradeneeded = () => void opening.result.createObjectStore(KEYS);
  const database = await settled(opening);
  try {
    const store = (mode: IDBTransactionMode) => database.transaction(KEYS, mode).objectStore(KEYS);
    const found = await settled<CryptoKey | undefined>(store("readonly").get(SESSION_KEY));
    if (found) return found;
    const made = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    try {
      await settled(store("readwrite").add(made, SESSION_KEY));
      return made;
    } catch {
      // Another tab added one first.
      return await settled<CryptoKey>(store("readonly").get(SESSION_KEY));
    }
  } finally {
    database.close();
  }
}

const toText = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const toBytes = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

export async function remembered(storage: Storage | undefined = globalThis.localStorage): Promise<Session | null> {
  try {
    const stored = JSON.parse(storage?.getItem(SESSION_KEY) ?? "null") as { token?: unknown; iv?: unknown; data?: unknown } | null;
    // An earlier Studio stored the token as it is: it is encrypted, or removed, on first sight.
    if (typeof stored?.token === "string") {
      const session = { token: stored.token };
      await keep(session, true, storage);
      return session;
    }
    if (typeof stored?.iv !== "string" || typeof stored.data !== "string") return null;
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: toBytes(stored.iv) }, await vaultKey(), toBytes(stored.data));
    return { token: new TextDecoder().decode(plain) };
  } catch {
    return null;
  }
}

export async function keep(session: Session, remember: boolean, storage: Storage | undefined = globalThis.localStorage): Promise<void> {
  const turn = ++latest;
  try {
    // What was there goes first, so that no failure below leaves an older token behind.
    storage?.removeItem(SESSION_KEY);
    if (!remember) return;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await vaultKey(), new TextEncoder().encode(session.token));
    if (turn === latest) storage?.setItem(SESSION_KEY, JSON.stringify({ iv: toText(iv), data: toText(new Uint8Array(sealed)) }));
  } catch {
    // A browser that refuses storage, or offers no key, only means signing in again next time.
  }
}

/** Removes the stored token at once; nothing to wait for. */
export function forget(storage: Storage | undefined = globalThis.localStorage): void {
  void keep({ token: "" }, false, storage);
}
