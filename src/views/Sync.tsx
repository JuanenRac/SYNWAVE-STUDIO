// =============================================================================
// SYNWAVE - src/views/Sync.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The time reference of the unit: what it is, whether it was lost, the time left
// without it and the alarms about it. Renewing that time is asked twice.
import { useProfile } from "../profile";
import { useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import { label, type Language, type Texts } from "../i18n";
import { LINK_TEXT } from "../linkText";
import { may } from "../model";
import type { StudioState } from "../useStudio";
import { SeverityMark } from "./Marks";
import { VISUAL_TEXT } from "../visualText";
import { ChainDiagram, type ChainNode } from "./visual/ChainDiagram";
import { Simulated } from "./Simulated";

const clock = (seconds: number) => `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export function Sync({ language, text, client, state, onChanged }: { language: Language; text: Texts; client: Client; state: StudioState; onChanged: () => void }) {
  const own = LINK_TEXT[language];
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const has = useProfile();
  const reference = state.system?.transmitter.reference;
  const alarms = state.alarms.filter((alarm) => alarm.active && /REFERENCE|HOLDOVER|CLOCK|SYNC|GNSS|PPS/.test(alarm.code));
  const renew = async () => {
    setAsking(false);
    setError(null);
    try {
      await client.renewHoldover();
    } catch (failure) {
      const reason = failure instanceof ApiFailure ? failure.details.reason : undefined;
      setError(reason === "dab_needs_reference" ? text.holdoverDabWaits : reason === "period_not_configured" ? text.holdoverNoPeriod
        : label(text, "err", failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT"));
    }
    onChanged();
  };
  return (
    <section data-testid="sync">
      <h1>{text.sync}</h1>
      <Simulated when={state.system?.simulated === true} />
      <h2>{own.reference}</h2>
      {reference && (
        <ChainDiagram language={language} title={VISUAL_TEXT[language].chainTime} nodes={([
          { id: "reference", glyph: "reference", name: VISUAL_TEXT[language].reference, figure: label(text, "ref", reference.source ?? "UNKNOWN"),
            state: reference.lost_at === null ? "ok" : "alarm", rows: [[text.referenceTitle, label(text, "ref", reference.source ?? "UNKNOWN")]] },
  { id: "fm", glyph: "modulator", name: "FM", figure: reference.lost_at === null ? label(text, "ref", reference.source ?? "UNKNOWN") : reference.remaining_s.fm === null ? "—" : clock(reference.remaining_s.fm),
            state: reference.lost_at === null ? "ok" : "warn", rows: [[text.holdoverFm, reference.remaining_s.fm === null ? "—" : clock(reference.remaining_s.fm)]] },
            { id: "dab", glyph: "multiplex", name: "DAB", figure: reference.lost_at === null ? label(text, "ref", reference.source ?? "UNKNOWN") : reference.remaining_s.dab === null ? "—" : clock(reference.remaining_s.dab),
            state: reference.lost_at === null ? "ok" : "warn", rows: [[text.holdoverDab, reference.remaining_s.dab === null ? "—" : clock(reference.remaining_s.dab)]] },
        ] satisfies ChainNode[]).filter((node) => has(node.id))} />
      )}
      {!reference ? <p>{state.system ? own.noReference : own.loading}</p> : (
        <div className="status-cards">
          <div className="card" data-testid="sync-source">
            <span className="hint">{text.referenceTitle}</span>
            <strong>{label(text, "ref", reference.source ?? "UNKNOWN")}</strong>
            <span>{reference.lost_at === null ? own.present : own.lostSince.replace("{0}", new Date(reference.lost_at).toLocaleString(language))}</span>
          </div>
          {reference.lost_at !== null && (
            <div className="card">
              <span className="hint">{text.holdoverLeft}</span>
              {has("fm") && <span>{text.holdoverFm}: {reference.remaining_s.fm === null ? "—" : clock(reference.remaining_s.fm)}</span>}
              {has("dab") && <span>{text.holdoverDab}: {reference.remaining_s.dab === null ? "—" : clock(reference.remaining_s.dab)}</span>}
              {may(state.me, "arm") && (asking ? (
                <span className="confirm" role="alertdialog" aria-label={text.holdoverRenewConfirm}>
                  <span>{text.holdoverRenewConfirm}</span>
                  <button type="button" data-action="sync-renew-confirm" onClick={() => void renew()}>{text.confirm}</button>
                  <button data-icon="x" type="button" onClick={() => setAsking(false)}>{text.cancel}</button>
                </span>
              ) : <button type="button" data-action="sync-renew" onClick={() => setAsking(true)}>{text.holdoverRenew}</button>)}
            </div>
          )}
        </div>
      )}
      {error && <p role="alert" className="problem">{error}</p>}
      <h2>{own.clockAlarms}</h2>
      {alarms.length === 0 ? <p>{own.none}</p> : (
        <ul className="alarms">
          {alarms.map((alarm) => <li key={alarm.alarm_id} data-severity={alarm.severity}><SeverityMark severity={alarm.severity} text={label(text, "sev", alarm.severity)} /> <code>{alarm.code}</code> <span className="hint">{alarm.source}</span></li>)}
        </ul>
      )}
    </section>
  );
}
