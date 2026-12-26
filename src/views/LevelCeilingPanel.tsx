// =============================================================================
// SYNWAVE - src/views/LevelCeilingPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The ceiling of the output level: read, and changed after a confirmation. The server
// checks every order; what is in force is what it reads, never what was asked. A change in
// either direction needs the permission "level_ceiling". Nothing here arms or transmits.
import { useEffect, useState } from "react";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import type { LevelCeiling } from "../api/types";
import type { EmissionTexts } from "../emissionText";
import { label, type Texts } from "../i18n";
import { may } from "../model";
import type { StudioState } from "../useStudio";
import { Meter, Meters } from "./visual/Meter";
import { Panel } from "./visual/Panel";

export const CEILING_MIN_DBM = -100;
export const CEILING_MAX_DBM = 40;

/** A change being confirmed: it is withdrawn when the ceiling it starts from is no longer the one read. */
interface Asked { from: number | null; to: number }

export function LevelCeilingPanel({ own, text, client, state, fresh, onChanged }: {
  own: EmissionTexts;
  text: Texts;
  client: Client;
  state: StudioState;
  fresh: boolean;
  onChanged: () => void;
}) {
  const [ceiling, setCeiling] = useState<LevelCeiling | null>(null);
  const [unread, setUnread] = useState<FailureCode | null>(null);
  const [value, setValue] = useState("");
  const [asked, setAsked] = useState<Asked | null>(null);
  const [sent, setSent] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Read again with each new state of the server: an order may take a moment to be in force.
  useEffect(() => {
    let shown = true;
    void client.levelCeiling().then(
      (answer) => {
        if (!shown) return;
        const good = typeof answer.data?.level_dbm === "number" || answer.data?.level_dbm === null;
        setCeiling(good ? answer.data : null);
        setUnread(good ? null : "INTERNAL_FAULT");
      },
      (failure: unknown) => {
        if (!shown) return;
        setCeiling(null);
        setUnread(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
      },
    );
    return () => {
      shown = false;
    };
  }, [client, state.systemAt, state.bootId]);

  const current = ceiling?.level_dbm ?? null;
  const number = Number(value);
  const valid = value.trim() !== "" && number >= CEILING_MIN_DBM && number <= CEILING_MAX_DBM;
  const to = Math.round(number * 10) / 10;
  const ready = fresh && ceiling !== null && !busy;
  const confirming = asked !== null && ready && asked.from === current ? asked : null;

  const send = async (what: Asked) => {
    setBusy(true);
    setProblem(null);
    setSent(null);
    try {
      // The confirmation goes only with a raise: if the ceiling went down meanwhile, the server refuses it.
      await client.setLevelCeiling(what.to, what.from === null || what.to > what.from);
      setSent(what.to);
    } catch (failure) {
      const code = failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT";
      setProblem(failure instanceof ApiFailure && failure.details.reason === "rf_not_off" ? own.ceilingRfOn : label(text, "err", code));
    }
    setBusy(false);
    setAsked(null);
    onChanged();
  };

  return (
    <div data-testid="level-ceiling">
      <Panel name="ceiling" title={own.ceilingTitle} glyph="gauge">
      <p className="hint">{own.ceilingIntro}</p>
      {unread !== null && <p role="status">{unread === "NOT_FOUND" ? own.ceilingTooOld : label(text, "err", unread)}</p>}
      <Meters><Meter name={own.ceilingTitle} value={current} min={CEILING_MIN_DBM} max={CEILING_MAX_DBM} unit="dBm" /></Meters>
      <dl className="facts">
        <div><dt>{own.ceilingNow}</dt>
        <dd data-testid="ceiling-now">{current === null ? own.ceilingNone : `${current} dBm`}</dd></div>
        {current !== null && ceiling?.set_by && (
          <>
            <div><dt>{own.ceilingBy}</dt>
            <dd>{ceiling.set_by} {ceiling.set_at}</dd></div>
          </>
        )}
      </dl>
      {may(state.me, "level_ceiling") ? (
        <>
          <label>
            {own.ceilingNew}
            <input name="ceiling" type="number" min={CEILING_MIN_DBM} max={CEILING_MAX_DBM} step="0.1" value={value} disabled={!ready}
              onChange={(event) => { setValue(event.target.value); setAsked(null); setSent(null); setProblem(null); }} />
          </label>{" "}
          {confirming !== null ? (
            <div className="confirm" role="alertdialog" aria-label={own.ceilingConfirm}>
              <p>{own.ceilingConfirm} {confirming.from === null ? own.ceilingNone : `${confirming.from} dBm`} → {confirming.to} dBm</p>
              <button type="button" data-action="ceiling-confirm" disabled={busy} onClick={() => void send(confirming)}>{text.confirm}</button>
              <button type="button" data-action="ceiling-cancel" onClick={() => setAsked(null)}>{text.cancel}</button>
            </div>
          ) : (
            <button type="button" data-action="ceiling-change" disabled={!ready || !valid || to === current}
              onClick={() => { setProblem(null); setAsked({ from: current, to }); }}>{own.ceilingChange}</button>
          )}
        </>
      ) : <p>{own.ceilingNoChange}</p>}
      {sent !== null && <p role="status" data-testid="ceiling-sent">{sent === current ? own.ceilingDone : own.ceilingPending}</p>}
      {problem !== null && <p role="alert" className="problem" data-testid="ceiling-error">{problem}</p>}
      </Panel>
    </div>
  );
}
