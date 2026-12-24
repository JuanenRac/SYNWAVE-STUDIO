// =============================================================================
// SYNWAVE - src/views/Help.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Help built into Studio, and what is running: it needs no network but the server.
import { useEffect, useState } from "react";
import studio from "../../package.json";
import type { Client } from "../api/client";
import type { Language, Texts } from "../i18n";
import { EMISSION_TEXT } from "../emissionText";
import { SETTINGS_TEXT } from "../settingsText";
import { SYSTEM_TEXT } from "../systemText";

export function Help({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = SYSTEM_TEXT[language];
  const [server, setServer] = useState<string | null>(null);

  useEffect(() => {
    let shown = true;
    void client.serverInfo().then((info) => shown && setServer(info.version), () => undefined);
    return () => {
      shown = false;
    };
  }, [client]);

  return (
    <section data-testid="help">
      <h1>{text.help}</h1>
      <p>{own.helpSafety}</p>
      <p className="hint">{own.helpIntro}</p>
      <ul>
        {[own.helpDashboard, own.helpProgramme, own.helpProfiles, own.helpAlarms, own.helpNodes, own.helpMaintenance, own.helpSecurity, own.helpMute, EMISSION_TEXT[language].help, SETTINGS_TEXT[language].help_fm, SETTINGS_TEXT[language].help_dab, SETTINGS_TEXT[language].help_settings].map((entry) => <li key={entry}>{entry}</li>)}
      </ul>
      <h2>{own.about}</h2>
      <dl>
        <dt>{own.studioVersion}</dt><dd data-testid="studio-version">{studio.version}</dd>
        <dt>{own.serverVersion}</dt><dd data-testid="server-version">{server ?? "—"}</dd>
        <dt>{own.author}</dt><dd>JuanenRac (Electro Hobby 3D)</dd>
        <dt>{own.license}</dt><dd>GPL-3.0-or-later</dd>
        <dt>{own.source}</dt><dd><a href="https://github.com/JuanenRac/SYNWAVE-STUDIO" target="_blank" rel="noreferrer">github.com/JuanenRac/SYNWAVE-STUDIO</a></dd>
      </dl>
    </section>
  );
}
