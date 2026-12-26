// =============================================================================
// SYNWAVE - src/views/BroadcastArea.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The broadcast page. It holds two ways of making a DAB multiplex: the live one
// of the streaming stations, and the document of the editor. Where the server
// has stations, one is shown at a time, so that they are not taken for one.
import { useState } from "react";
import type { Client } from "../api/client";
import type { Identity } from "../api/types";
import type { Language, Texts } from "../i18n";
import { EDITOR_TEXT } from "../multiplexEditorText";
import { Multiplex } from "./Multiplex";
import { MuxControl } from "./MuxControl";
import { Stations } from "./Stations";

export function BroadcastArea({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = EDITOR_TEXT[language];
  const [live, setLive] = useState(false);
  const [tab, setTab] = useState<"live" | "file">("live");
  const choice = (id: "live" | "file", words: string) => (
    <button type="button" data-action={`tab-${id}`} aria-pressed={tab === id} onClick={() => setTab(id)}>{words}</button>
  );
  return (
    <>
      <h1>{text.broadcast}</h1>
      {live && <div className="tabs" role="group" aria-label={own.tabs}>{choice("live", own.tabLive)}{choice("file", own.tabFile)}</div>}
      {/* Both stay mounted: listening goes on and the draft is not lost. */}
      <div hidden={live && tab !== "live"}><Stations language={language} text={text} client={client} me={me} onAvailable={setLive} /></div>
      <div hidden={live && tab !== "file"}><Multiplex language={language} client={client} me={me} /></div>
      <MuxControl language={language} text={text} client={client} me={me} />
    </>
  );
}
