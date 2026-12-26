// =============================================================================
// SYNWAVE - src/views/EwsPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The emergency warning as the server has it: whether it is switched on and the one in force, which can be ended
// here after a confirmation. It is launched from the screen of the equipment, never from here.
import { useState } from "react";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { ApiFailure, type Client } from "../api/client";
import { label, type Language, type Texts } from "../i18n";
import { Mark } from "./Marks";
import { Facts, MISSING } from "./snapshotParts";
import { usePolled } from "./usePolled";

export function EwsPanel({ language, text, client, allowed }: { language: Language; text: Texts; client: Client; allowed: boolean }) {
  const own = EXTRA_TEXT[language];
  const [turn, setTurn] = useState(0);
  const { data, missing } = usePolled(() => client.ews(), [client, turn], 3000);
  const [asked, setAsked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A server without the warning draws nothing.
  if (missing || data === null || typeof data.enabled !== "boolean") return null;
  const end = async () => {
    setAsked(false);
    setError(null);
    try {
      await client.endEws();
    } catch (thrown) {
      setError(label(text, "err", thrown instanceof ApiFailure ? thrown.code : "INTERNAL_FAULT"));
    }
    setTurn((value) => value + 1);
  };
  return (
    <section className="panel" data-testid="ews" data-active={data.active === true}>
      <h2>{own.ewsTitle}</h2>
      <p className="hint">{own.ewsHint}</p>
      {error !== null && <p role="alert" className="problem">{error}</p>}
      <p data-testid="ews-state">
        {data.active === true ? <Mark shape="octagon" sign="×" tone="alarm" text={own.ewsActive} />
          : <Mark shape={data.enabled ? "circle" : "dashed"} sign={data.enabled ? "✓" : "…"} text={data.enabled ? own.ewsIdle : own.ewsDisabled} />}
      </p>
      {data.active === true && (
        <Facts name="ews" rows={[
          [own.ewsBy, data.actor ?? MISSING], [own.ewsUntil, typeof data.until === "string" ? new Date(data.until).toLocaleString(language) : MISSING],
          [own.radiotext, data.text ?? MISSING],
        ]} />
      )}
      {data.active === true && allowed && (asked ? (
        <span className="confirm" role="alertdialog" aria-label={own.ewsEndAsk}>
          <span>{own.ewsEndAsk}</span>
          <button type="button" data-action="ews-end-confirm" onClick={() => void end()}>{text.confirm}</button>
          <button type="button" onClick={() => setAsked(false)}>{text.cancel}</button>
        </span>
      ) : <button type="button" data-action="ews-end" onClick={() => setAsked(true)}>{own.ewsEnd}</button>)}
    </section>
  );
}
