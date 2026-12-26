// =============================================================================
// SYNWAVE - src/views/Help.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Help built into Studio, and what is running: it needs no network but the server.
import { useEffect, useState } from "react";
import studio from "../../package.json";
import type { Client } from "../api/client";
import { AREAS, type Area, type Language, type Texts } from "../i18n";
import { HELP_TEXT, helpTitle, searchHelp, type HelpTopic } from "../helpText";
import { SYSTEM_TEXT } from "../systemText";
import { areaFeature, useProfile } from "../profile";
import { Intro } from "./visual/Intro";
import { AreaIcon } from "./AreaIcon";

function Topic({ language, topic, open }: { language: Language; topic: HelpTopic; open?: boolean }) {
  return (
    <article data-topic={topic}>
      <details className="help-topic" open={open}>
        <summary><AreaIcon area={(AREAS as readonly string[]).includes(topic) ? topic as Area : "help"} /><h2>{helpTitle(language, topic)}</h2></summary>
        <div>{HELP_TEXT[language].topics[topic].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </details>
    </article>
  );
}

/** The help of the screen on view, opened only when asked for. */
export function ScreenHelp({ language, topic }: { language: Language; topic: HelpTopic }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="screen-help">
      <button type="button" data-action="screen-help" aria-expanded={open} onClick={() => setOpen((old) => !old)}>{HELP_TEXT[language].forScreen}</button>
      {open && <Topic language={language} topic={topic} open />}
    </div>
  );
}

export function Help({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = SYSTEM_TEXT[language];
  const [search, setSearch] = useState("");
  const has = useProfile();
  // The help of a page the profile hides is not listed either.
  const found = searchHelp(language, search).filter((topic) => has(areaFeature(topic)));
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
      <Intro language={language}>{own.helpIntro}</Intro>
      <label>{HELP_TEXT[language].search}<input type="search" name="help-search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      {found.length === 0 && <p role="status">{HELP_TEXT[language].noMatch}</p>}
      <div className="help-grid">{found.map((topic) => <Topic key={topic} language={language} topic={topic} open={search !== ""} />)}</div>
      <h2>{own.about}</h2>
      <dl className="facts">
        <div><dt>{own.studioVersion}</dt><dd data-testid="studio-version">{studio.version}</dd></div>
        <div><dt>{own.serverVersion}</dt><dd data-testid="server-version">{server ?? "—"}</dd></div>
        <div><dt>{own.author}</dt><dd>JuanenRac (Electro Hobby 3D)</dd></div>
        <div><dt>{own.license}</dt><dd>GPL-3.0-or-later</dd></div>
        <div><dt>{own.source}</dt><dd><a href="https://github.com/JuanenRac/SYNWAVE-STUDIO" target="_blank" rel="noreferrer">github.com/JuanenRac/SYNWAVE-STUDIO</a></dd></div>
      </dl>
    </section>
  );
}
