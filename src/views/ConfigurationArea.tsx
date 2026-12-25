// =============================================================================
// SYNWAVE - src/views/ConfigurationArea.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The configuration menu: the server (for an administrator) and the transmitter.
// Both stay mounted, so that changing tab does not lose what was typed.
import { useState, type ReactNode } from "react";
import type { Client } from "../api/client";
import type { Identity } from "../api/types";
import type { Language, Texts } from "../i18n";
import { SERVER_SETTINGS_TEXT } from "../serverSettingsText";
import { ServerSettings } from "./ServerSettings";

export function ConfigurationArea({ language, text, client, me, onRestarted, children }: {
  language: Language; text: Texts; client: Client; me: Identity | null; onRestarted?: () => void; children: ReactNode;
}) {
  const own = SERVER_SETTINGS_TEXT[language];
  const [tab, setTab] = useState<"server" | "radio">("server");
  if (me?.role !== "administrator") return <>{children}</>;
  return (
    <>
      <div className="server-tabs" role="tablist">
        {(["server", "radio"] as const).map((id) => (
          <button key={id} type="button" role="tab" data-tab={id} aria-selected={tab === id} onClick={() => setTab(id)}>{id === "server" ? own.tabServer : own.tabRadio}</button>
        ))}
      </div>
      <div hidden={tab !== "server"}><ServerSettings language={language} text={text} client={client} onRestarted={onRestarted} /></div>
      <div hidden={tab !== "radio"}>{children}</div>
    </>
  );
}
