// =============================================================================
// SYNWAVE - src/notices.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Browser notices of new alarms. Off until the user asks for them, and only
// while the page is open. What was already there at the first read is not new.
import { useEffect, useRef, useState } from "react";
import { ALARM_TEXT } from "./alarmText";
import type { Alarm } from "./api/types";
import type { Language } from "./i18n";

export const NOTICES_KEY = "synwave.studio.notices";

export interface Notices {
  supported: boolean;
  enabled: boolean;
  refused: boolean;
  enable: (on: boolean) => Promise<void>;
}

/** The alarms to tell about: not seen before, still active, not acknowledged, an error or worse. */
export function toNotify(seen: ReadonlySet<string>, alarms: Alarm[]): Alarm[] {
  return alarms.filter((alarm) => !seen.has(alarm.alarm_id) && alarm.active && alarm.acknowledged_by === undefined
    && (alarm.severity === "ERROR" || alarm.severity === "CRITICAL"));
}

function saved(): boolean {
  try {
    return globalThis.localStorage?.getItem(NOTICES_KEY) === "on";
  } catch {
    return false;
  }
}

export function useNotices(alarms: Alarm[], ready: boolean, language: Language): Notices {
  const supported = typeof globalThis.Notification === "function" && globalThis.isSecureContext !== false;
  const [wanted, setWanted] = useState(saved);
  const [refused, setRefused] = useState(() => supported && Notification.permission === "denied");
  const seen = useRef<Set<string> | null>(null);
  const enabled = supported && wanted && Notification.permission === "granted";

  useEffect(() => {
    if (!ready) return;
    const known = seen.current;
    if (known !== null && enabled) {
      for (const alarm of toNotify(known, alarms)) {
        try {
          new Notification(ALARM_TEXT[language].title, { body: `${alarm.severity} ${alarm.code}`, tag: alarm.alarm_id });
        } catch {
          // Some browsers only allow notices from a service worker: the list still shows the alarm.
        }
      }
    }
    seen.current = new Set([...(known ?? []), ...alarms.map((alarm) => alarm.alarm_id)]);
  }, [alarms, ready, enabled, language]);

  const enable = async (on: boolean) => {
    let allowed = on && supported;
    if (allowed) {
      const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
      setRefused(permission === "denied");
      allowed = permission === "granted";
    }
    try {
      globalThis.localStorage?.setItem(NOTICES_KEY, allowed ? "on" : "off");
    } catch {
      // Without storage the choice lasts as long as the page.
    }
    setWanted(allowed);
  };

  return { supported, enabled, refused, enable };
}
