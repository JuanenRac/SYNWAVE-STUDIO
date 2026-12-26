// =============================================================================
// SYNWAVE - src/views/ClockPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The clock the screens of the equipment show: its time zone, the internet time
// and the time server. A server without it shows nothing here. The clock of the
// computer is never set.
import { useEffect, useState, type FormEvent } from "react";
import { ApiFailure, type Client, type ClockView } from "../api/client";
import { CLOCK_TEXT } from "../clockText";
import { label, type Language, type Texts } from "../i18n";

export function ClockPanel({ language, text, client, may }: { language: Language; text: Texts; client: Client; may: boolean }) {
  const own = CLOCK_TEXT[language];
  const [view, setView] = useState<ClockView | null>(null);
  const [zones, setZones] = useState<string[]>([]);
  const [server, setServer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let gone = false;
    void (async () => {
      try {
        const found = (await client.clock()).data;
        const list = (await client.clockZones()).data.zones;
        if (gone) return;
        setView(found);
        setZones(list);
        setServer(found.ntp_server);
      } catch {
        // An older server has no clock: the panel stays away.
      }
    })();
    return () => { gone = true; };
  }, [client]);

  if (view === null) return null;

  const change = async (parameters: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const next = await client.setClock(parameters);
      setView(next);
      setServer(next.ntp_server);
    } catch (failure) {
      setError(label(text, "err", failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT"));
    }
    setBusy(false);
  };
  const keep = (event: FormEvent) => {
    event.preventDefault();
    if (server.trim() !== "") void change({ ntp_server: server.trim() });
  };
  const read = view.utc_ms === null ? null : new Intl.DateTimeFormat(language, { timeZone: view.zone, dateStyle: "medium", timeStyle: "short" }).format(view.utc_ms);
  // a time of the computer that is not synchronised is shown, and said to be so
  const now = read === null ? own.unsynced : view.synced ? read : `${read} (${own.unsynced})`;

  return (
    <section data-testid="clock">
      <h2>{own.title}</h2>
      {error && <p role="alert" className="problem">{error}</p>}
      <p data-testid="clock-now">{now} · {view.zone}</p>
      <p>
        <label>{own.zone}{" "}
          <select value={view.zone_chosen} disabled={!may || busy} onChange={(event) => void change({ zone: event.target.value })}>
            <option value="">{own.computer}: {view.machine_zone}</option>
            {zones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
          </select>
        </label>
      </p>
      <p>
        <label>{own.source}{" "}
          <select name="source" value={view.internet ? "internet" : "computer"} disabled={!may || busy} onChange={(event) => void change({ internet: event.target.value === "internet" })}>
            <option value="internet">{own.internet}</option>
            <option value="computer">{own.computerTime}</option>
          </select>
        </label>
      </p>
      {view.internet && (
        <form onSubmit={keep}>
          <label>{own.server}{" "}<input value={server} maxLength={253} disabled={!may || busy} onChange={(event) => setServer(event.target.value)} /></label>
          <button type="submit" disabled={!may || busy}>{own.save}</button>
        </form>
      )}
    </section>
  );
}
