// =============================================================================
// SYNWAVE - src/views/About.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What runs here and whose it is. Each part is asked apart: what a server or a
// role does not give is left out.
import { useEffect, useState } from "react";
import studio from "../../package.json";
import { ABOUT_TEXT } from "../aboutText";
import type { Client } from "../api/client";
import type { Capabilities, UpdateView } from "../api/types";
import type { Language, Texts } from "../i18n";
import { Simulated } from "./Simulated";

const REPOSITORIES = ["SYNWAVE-STUDIO", "SYNWAVE-SERVER", "SYNWAVE-CORE", "SYNWAVE-DOCS"];

interface Unit {
  unit: string;
  state: string;
}

export function About({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = ABOUT_TEXT[language];
  const [server, setServer] = useState<string | null>(null);
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [components, setComponents] = useState<UpdateView["components"]>([]);

  useEffect(() => {
    let shown = true;
    const quiet = () => undefined;
    void client.serverInfo().then((info) => shown && typeof info?.version === "string" && setServer(info.version), quiet);
    void client.capabilities().then(({ data }) => shown && Array.isArray(data?.services) && setCapabilities(data), quiet);
    void client.muxServices().then(({ data }) => shown && Array.isArray(data?.services) && setUnits(data.services), quiet);
    if (client.identity?.role === "administrator" || client.identity?.role === "service") {
      void client.updates().then(({ data }) => shown && Array.isArray(data?.components) && setComponents(data.components), quiet);
    }
    return () => {
      shown = false;
    };
  }, [client]);

  const state = (value: string) => (value === "running" ? own.running : value === "not_running" ? own.stopped : own.unknown);
  return (
    <section data-testid="about">
      <h1>{text.about}</h1>
      <p>{own.intro}</p>
      <Simulated when={capabilities?.simulated === true} />
      <h2>{own.versions}</h2>
      <dl className="facts">
        <div><dt>Studio</dt><dd data-testid="about-studio">{studio.version}</dd></div>
        <div><dt>{own.server}</dt><dd data-testid="about-server">{server ?? "—"}</dd></div>
        {components.filter((component) => component.installed !== null).map((component) => (
          <div key={component.id}><dt>{component.id}</dt><dd>{own.installed.replace("{0}", component.installed!)}</dd></div>
        ))}
      </dl>
      {capabilities?.services && (
        <>
          <h2>{own.services}</h2>
          {capabilities.services.length === 0 ? <p>{own.none}</p> : <ul className="chips">{capabilities.services.map((service) => <li key={service}>{service}</li>)}</ul>}
          <h3>{own.functions}</h3>
          <dl className="facts">
            <div><dt>{own.analyzer}</dt><dd>{capabilities.analyzer ? own.yes : own.no}</dd></div>
            <div><dt>{own.pa}</dt><dd>{capabilities.pa ? own.yes : own.no}</dd></div>
          </dl>
        </>
      )}
      {units.length > 0 && (
        <>
          <h2>{own.computer}</h2>
          <dl className="facts">
            {units.map((item) => <div key={item.unit}><dt>{item.unit}</dt><dd>{state(item.state)}</dd></div>)}
          </dl>
        </>
      )}
      <h2>{own.authorship}</h2>
      <dl className="facts">
        <div><dt>{own.author}</dt><dd>JuanenRac (Electro Hobby 3D)</dd></div>
        <div><dt>{own.license}</dt><dd>GPL-3.0-or-later</dd></div>
          <div><dt>RDS</dt><dd>RDS symbol © EBU and BBC</dd></div>
        <div className="wide"><dt>{own.code}</dt>
        <dd>
          <ul className="codes">
            {REPOSITORIES.map((name) => <li key={name}><a href={`https://github.com/JuanenRac/${name}`} target="_blank" rel="noreferrer">{name}</a></li>)}
          </ul>
        </dd></div>
      </dl>
    </section>
  );
}
