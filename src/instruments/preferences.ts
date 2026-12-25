// =============================================================================
// Broadcast instruments - src/instruments/preferences.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the person at this browser chose for the instruments. The needle meters
// are on unless they are turned off.
import { useSyncExternalStore } from "react";
import { VU_REFERENCE_DBFS, VU_REFERENCES } from "./ballistics";

export const NEEDLES_KEY = "studio.meters.needles";
export const REFERENCE_KEY = "studio.meters.vu-reference";

const listeners = new Set<() => void>();
let chosen: boolean | null = null;

function read(): boolean {
  try {
    return globalThis.localStorage?.getItem(NEEDLES_KEY) !== "off";
  } catch {
    return true;
  }
}

export const needlesShown = (): boolean => chosen ?? read();

export function showNeedles(shown: boolean): void {
  chosen = shown;
  try {
    globalThis.localStorage?.setItem(NEEDLES_KEY, shown ? "on" : "off");
  } catch {
    // The choice then lasts for this page only.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useNeedles = (): boolean => useSyncExternalStore(subscribe, needlesShown, () => true);

let reference: number | null = null;

export function vuReference(): number {
  if (reference !== null) return reference;
  try {
    const stored = Number(globalThis.localStorage?.getItem(REFERENCE_KEY));
    return VU_REFERENCES.find((known) => known === stored) ?? VU_REFERENCE_DBFS;
  } catch {
    return VU_REFERENCE_DBFS;
  }
}

export function chooseVuReference(value: number): void {
  reference = VU_REFERENCES.find((known) => known === value) ?? VU_REFERENCE_DBFS;
  try {
    globalThis.localStorage?.setItem(REFERENCE_KEY, String(reference));
  } catch {
    // The choice then lasts for this page only.
  }
  for (const listener of listeners) listener();
}

export const useVuReference = (): number => useSyncExternalStore(subscribe, vuReference, () => VU_REFERENCE_DBFS);
