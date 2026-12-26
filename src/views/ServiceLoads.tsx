// =============================================================================
// SYNWAVE - src/views/ServiceLoads.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The service loads, the fan test and the notices of the supervisor. It only reads.
// A server without a supervisor sends none of it and nothing is shown.
import { useEffect, useState } from "react";
import type { Client } from "../api/client";
import type { SupervisorService } from "../api/types";
import type { Language, Texts } from "../i18n";
import { SERVICE_TEXT } from "../serviceText";
import { Mark } from "./Marks";
import { Intro } from "./visual/Intro";

const POLL_MS = 2000;
const UNKNOWN: SupervisorService = { origin: null, service_usb: null, front_leds: null, fan_test: null, fans_saved: null, alarms: null };

export function ServiceLoads({ language, text, client, offline }: { language: Language; text: Texts; client: Client; offline: boolean }) {
  const own = SERVICE_TEXT[language];
  const [service, setService] = useState<SupervisorService | null>(null);
  useEffect(() => {
    let gone = false;
    const read = () => client.telemetry().then(
      ({ data }) => { if (!gone) setService(data.supervisor ?? null); },
      // Without an answer what was shown is no longer known.
      () => { if (!gone) setService((old) => (old === null ? null : UNKNOWN)); },
    );
    void read();
    const timer = setInterval(() => void read(), POLL_MS);
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, [client]);
  if (service === null) return null;
  const shown = offline ? UNKNOWN : service;
  const words = own as Record<string, string>;
  const flag = (value: boolean | null, yes: string, no: string) => (value === null ? own.unknown : value ? yes : no);
  const rows: [string, string, string][] = [
    ["usb", own.usb, flag(shown.service_usb, own.on, own.off)],
    ["leds", own.leds, flag(shown.front_leds, own.on, own.off)],
    ["test", own.test, shown.fan_test === null ? own.unknown : words[shown.fan_test] ?? shown.fan_test],
    ["saved", own.saved, flag(shown.fans_saved, own.yes, own.no)],
    ["notices", own.notices, shown.alarms === null ? own.unknown : shown.alarms.map((code) => words[code] ?? code).join(" · ") || own.noNotices],
  ];
  return (
    <div data-testid="service-loads">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
      {shown.origin === "SIMULATED" && <p><Mark shape="triangle" sign="!" tone="attention" text={text.simulatedReading} /></p>}
      <div className="status-cards">
        {rows.map(([key, name, value]) => (
          <div className="card" key={key} data-key={key}>
            <span>{name}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
