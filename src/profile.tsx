// =============================================================================
// SYNWAVE - src/profile.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the equipment profile of the server leaves to be shown. It hides pages
// and figures and removes nothing. Without a profile (an older server, a role
// that may not read it, a profile that cannot be read) everything is shown: the
// server is the one that refuses what the unit may not do.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Client } from "./api/client";
import type { EquipmentView } from "./api/types";

export const PROFILE_POLL_MS = 10_000;

export type Has = (feature: string | undefined) => boolean;

/** A profile that was understood; only that one hides anything. */
export const limits = (view: EquipmentView | null): boolean =>
  view !== null && view.source !== "unreadable" && typeof view.features === "object" && view.features !== null;

export const hasOf = (view: EquipmentView | null): Has => (feature) =>
  feature === undefined || !limits(view) || view!.features[feature] !== false;

const AREA_FEATURES: Partial<Record<string, string>> = { fm: "fm", rds: "rds", dab: "dab", broadcast: "dab_streaming" };
const GROUP_FEATURES: Partial<Record<string, string>> = { fm: "fm", rds: "rds", dab: "dab", outputs: "eti_edi" };

export const areaFeature = (area: string): string | undefined => AREA_FEATURES[area];
export const groupFeature = (group: string): string | undefined => GROUP_FEATURES[group];
/** A quantity belongs to the band its identifier starts with; the carrier of the unit is the FM one. */
export const metricFeature = (metric: string): string | undefined =>
  metric === "frequency.carrier" || metric === "frequency.carrier_error" ? "fm" : /^(fm|dab)\./.exec(metric)?.[1];

const Context = createContext<EquipmentView | null>(null);

export const ProfileScope = ({ view, children }: { view: EquipmentView | null; children: ReactNode }) => (
  <Context.Provider value={view}>{children}</Context.Provider>
);

export const useEquipmentView = (): EquipmentView | null => useContext(Context);

export function useProfile(): Has {
  const view = useContext(Context);
  return useCallback((feature) => hasOf(view)(feature), [view]);
}

/** The profile of the server, read again from time to time: the factory may change it while the page is open. */
export function useEquipment(client: Client, closed: boolean): EquipmentView | null {
  const [view, setView] = useState<EquipmentView | null>(null);
  useEffect(() => {
    if (closed) return;
    let shown = true;
    const read = () => void client.equipment().then(
      ({ data }) => {
        if (shown && data && typeof data.features === "object") setView((old) => (old && old.revision === data.revision && old.source === data.source ? old : data));
      },
      // What was read stays.
      () => undefined,
    );
    read();
    const poll = setInterval(read, PROFILE_POLL_MS);
    return () => {
      shown = false;
      clearInterval(poll);
    };
  }, [client, closed]);
  return view;
}
