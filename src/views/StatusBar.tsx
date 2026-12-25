// =============================================================================
// SYNWAVE - src/views/StatusBar.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The bar at the foot of the console: which server, whether it answers, its
// version, who is signed in, and the time.
import { useEffect, useState, type ReactNode } from "react";
import type { Client } from "../api/client";
import type { Language } from "../i18n";
import { SHELL_TEXT } from "../shellText";

export function StatusBar({ language, client, linked, simulated, children }: { language: Language; client: Client; linked: boolean; simulated: boolean; children: ReactNode }) {
  const own = SHELL_TEXT[language];
  const [version, setVersion] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let gone = false;
    client.serverInfo().then((info) => {
      if (!gone && typeof info?.version === "string") setVersion(info.version);
    }).catch(() => undefined);
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, [client]);
  return (
    <footer className="statusbar">
      <span className="statusbar-host">{globalThis.location?.host}</span>
      <span className="statusbar-link" data-linked={linked}>{linked ? own.linked : own.unlinked}</span>
      {version && <span>{own.version} <strong>{version}</strong></span>}
      {simulated && <span className="statusbar-sim">{own.simulation}</span>}
      <span className="statusbar-space" />
      {children}
      <time>{now.toLocaleTimeString(language)}</time>
    </footer>
  );
}
