// =============================================================================
// SYNWAVE - src/views/Emission.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Arm, read the summary, activate, stop. Simulation only: nothing is transmitted.
// Each order is sent once, after the person confirms it; nothing here sends one by
// itself. What became of it is what the server reads, never what was asked.
import { useEffect, useRef, useState } from "react";
import { SCREENS_TEXT } from "../screensText";
import { ChainDiagram } from "./visual/ChainDiagram";
import { Ring } from "./visual/Ring";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import { DESTINATIONS, type Destination } from "../api/types";
import { EMISSION_TEXT } from "../emissionText";
import { label, type Language, type Texts } from "../i18n";
import { isFresh, may, muteState, orderState, secondsLeft } from "../model";
import type { StudioState } from "../useStudio";
import { LevelCeilingPanel } from "./LevelCeilingPanel";
import { MuteMark, OrderMark, RfMark } from "./Marks";
import { VISUAL_TEXT } from "../visualText";
import { Steps } from "./visual/Steps";
import { Intro } from "./visual/Intro";
import { Panel } from "./visual/Panel";
import { Simulated } from "./Simulated";

/** Whether the server takes arm and activate. */
type Switch = "ON" | "OFF" | "TOO_OLD" | "UNKNOWN";

/** What the person is being asked to confirm; an activation is bound to the arming that was on screen. */
type Asked = { kind: "arm" } | { kind: "activate"; armId: string; digest: string };

export function Emission({ language, text, client, state, now, onChanged }: {
  language: Language;
  text: Texts;
  client: Client;
  state: StudioState;
  now: number;
  onChanged: () => void;
}) {
  const own = EMISSION_TEXT[language];
  const [arming, setArming] = useState<Switch>("UNKNOWN");
  const [destination, setDestination] = useState<Destination>("LOAD");
  const [asked, setAsked] = useState<Asked | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<FailureCode | null>(null);
  const [noCeiling, setNoCeiling] = useState(false);
  const seen = useRef({ id: "", most: 0 });

  useEffect(() => {
    let shown = true;
    void client.capabilities().then(
      (answer) => shown && setArming(answer.data?.arm === true ? "ON" : "OFF"),
      (failure: unknown) => shown && setArming(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "TOO_OLD" : "UNKNOWN"),
    );
    return () => {
      shown = false;
    };
  }, [client, state.bootId, state.offline]);

  const fresh = isFresh(state.systemAt, now) && !state.offline;
  const transmitter = fresh ? state.system?.transmitter : undefined;
  const arm = transmitter?.arm;
  const order = transmitter?.tx_request;
  const status = orderState(transmitter);
  const mute = muteState(transmitter);
  const canonical = transmitter?.canonical_state;
  const pending = busy || status === "REQUESTED";
  const ready = arming === "ON" && transmitter !== undefined && !pending;
  // A confirmation asked for an arming that is gone or changed is withdrawn.
  const confirming = asked !== null && ready
    && (asked.kind === "arm" ? arm === undefined : arm?.arm_id === asked.armId && arm.summary_digest === asked.digest) ? asked : null;

  useEffect(() => {
    if (asked !== null && confirming === null && !busy) setAsked(null);
  }, [asked, confirming, busy]);

  const send = async (what: Asked) => {
    setBusy(true);
    setFailed(null);
    setNoCeiling(false);
    try {
      if (what.kind === "activate") await client.requestActivate(what.armId, what.digest);
      else if (state.system && state.bootId !== null) await client.requestArm(state.system.config_generation, state.bootId, destination);
    } catch (failure) {
      setFailed(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
      setNoCeiling(failure instanceof ApiFailure && failure.details.reason === "no_level_ceiling");
    }
    setBusy(false);
    setAsked(null);
    onChanged();
  };

  const confirmation = (what: Asked, question: string) => (
    <div className="confirm" role="alertdialog" aria-label={question}>
      <p>{question}</p>
      <button type="button" data-action={`${what.kind}-confirm`} disabled={busy} onClick={() => void send(what)}>{text.confirm}</button>
      <button type="button" data-action={`${what.kind}-cancel`} onClick={() => setAsked(null)}>{text.cancel}</button>
    </div>
  );

  const left = arm ? secondsLeft(arm.expires_at, state.serverAt, state.systemAt, now) : null;
  if (arm !== undefined && left !== null && (seen.current.id !== arm.arm_id || left > seen.current.most)) seen.current = { id: arm.arm_id, most: left };
  const longest = seen.current.most;

  return (
    <section data-testid="emission">
      <h1>{own.title}</h1>
      <Intro language={language}>{own.intro}</Intro>
      {!fresh && <p role="alert" className="problem">{text.notFresh}</p>}
      {arming === "OFF" && <p role="status" data-testid="arming-off">{own.off}</p>}
      {arming === "TOO_OLD" && <p role="status">{own.tooOld}</p>}
      {arming === "UNKNOWN" && <p role="status">{own.unknownSwitch}</p>}
      <Steps label={VISUAL_TEXT[language].chainArm}
        at={transmitter === undefined ? null : transmitter.rf_condition === "ACTIVE" ? "onAir" : arm !== undefined ? "armed" : "disarmed"}
        steps={[
          { id: "disarmed", glyph: "check", name: VISUAL_TEXT[language].stepDisarmed },
          { id: "armed", glyph: "power", name: VISUAL_TEXT[language].stepArmed },
          { id: "onAir", glyph: "transmitter", name: VISUAL_TEXT[language].stepOnAir },
        ]} />
      <ChainDiagram language={language} title={SCREENS_TEXT[language].path} simulated nodes={[
        { id: "browser", glyph: "browser", name: VISUAL_TEXT[language].browser, figure: may(state.me, "arm") ? own.arm : "—", state: state.offline ? "warn" : "ok", rows: [[text.role, state.me ? label(text, "role", state.me.role) : "—"]] },
        { id: "server", glyph: "server", name: VISUAL_TEXT[language].server, figure: fresh ? VISUAL_TEXT[language].ok : "—", state: fresh ? "ok" : "none", rows: [[own.generation, fresh && state.system ? String(state.system.config_generation) : "—"]] },
        {
          id: "unit", glyph: "transmitter", name: SCREENS_TEXT[language].unitWord, figure: canonical ?? "—",
          state: transmitter === undefined ? "none" : transmitter.rf_condition === "FAULT-MUTED" ? "alarm" : transmitter.rf_condition === "ACTIVE" ? "warn" : "ok",
          rows: [[text.rfCondition, label(text, "rf", transmitter?.rf_condition ?? "UNKNOWN")]],
        },
        {
          id: "destination", glyph: "reception", name: SCREENS_TEXT[language].destination,
          figure: label(own, "dest", arm?.summary.destination ?? destination), state: arm === undefined ? "off" : "warn",
          rows: [[own.destination, label(own, "dest", arm?.summary.destination ?? destination)]],
        },
      ]} />
      <dl className="facts">
        <div><dt>{own.unit}</dt>
        <dd data-testid="unit">{canonical === undefined ? "—" : <>{label(own, "canon", canonical) !== canonical && `${label(own, "canon", canonical)} `}<code>{canonical}</code></>}</dd></div>
        <div><dt>{text.rfCondition}</dt>
        <dd><RfMark condition={transmitter?.rf_condition ?? "UNKNOWN"} text={label(text, "rf", transmitter?.rf_condition ?? "UNKNOWN")} /></dd></div>
        {mute !== "NO_REPORT" && mute !== "UNKNOWN" && (
          <>
            <div><dt>{text.muteState}</dt>
            <dd><MuteMark state={mute} text={label(text, "mute", mute)} /></dd></div>
          </>
        )}
        {status !== null && (
          <div><dt>{own.order}</dt>
            <dd data-testid="order" data-status={status}>
              {order && `${label(own, "kind", order.kind)}: `}
              <OrderMark state={status} text={label(own, "state", status)} />
              {status === "REFUSED" && order?.detail && <> <code>{order.detail}</code></>}
            </dd></div>
        )}
      </dl>
      {failed !== null && (
        <p role="alert" className="problem" data-testid="order-error">
          {failed === "NETWORK" ? `${own.state_UNCONFIRMED} (${label(text, "err", failed)})` : `${own.state_REFUSED}: ${label(text, "err", failed)}`}
        </p>
      )}

      {noCeiling && <p role="alert" className="problem" data-testid="ceiling-needed">{own.ceilingNeeded}</p>}

      <Panel name="arm" title={arm === undefined ? own.arm : own.summary} glyph="power">
      {arm === undefined ? (
        may(state.me, "arm") ? (
          <>
            <label>
              {own.destination}
              <select name="destination" value={destination} disabled={!ready} onChange={(event) => setDestination(event.target.value as Destination)}>
                {DESTINATIONS.map((id) => <option key={id} value={id}>{label(own, "dest", id)}</option>)}
              </select>
            </label>{" "}
            {confirming?.kind === "arm" ? confirmation(confirming, own.armConfirm) : (
              <button type="button" data-action="arm" disabled={!ready} onClick={() => { setFailed(null); setAsked({ kind: "arm" }); }}>{own.arm}</button>
            )}
          </>
        ) : <p>{own.noArm}</p>
      ) : (
        <>
          {left !== null && (
            // The full circle is the longest time left seen for this arming.
            <Ring share={longest > 0 ? left / longest : null} figure={String(left)} label={`${SCREENS_TEXT[language].left}: ${left}`} caption={SCREENS_TEXT[language].left} />
          )}
          <dl className="facts" data-testid="arm-summary">
            <Simulated when={arm.summary.mode === "SIMULATION"} />
            {arm.summary.mode !== "SIMULATION" && <div><dt>{own.mode}</dt><dd>{label(own, "mode", arm.summary.mode)}</dd></div>}
            <div><dt>{own.destination}</dt><dd>{label(own, "dest", arm.summary.destination)}</dd></div>
            <div><dt>{own.generation}</dt><dd>{arm.summary.config_generation}</dd></div>
            <div><dt>{own.warnings}</dt><dd>{arm.summary.warnings.length === 0 ? own.none : <code>{arm.summary.warnings.join(" ")}</code>}</dd></div>
            <div><dt>{own.expires}</dt><dd data-testid="arm-expires">{arm.expires_at}{left !== null && ` (${left} ${own.left})`}</dd></div>
            <div><dt>{own.digest}</dt><dd><code>{arm.summary_digest.slice(0, 19)}</code></dd></div>
          </dl>
          {may(state.me, "transmit") ? (
            confirming?.kind === "activate" ? confirmation(confirming, own.activateConfirm) : (
              <button type="button" data-action="activate" disabled={!ready}
                onClick={() => { setFailed(null); setAsked({ kind: "activate", armId: arm.arm_id, digest: arm.summary_digest }); }}>{own.activate}</button>
            )
          ) : <p>{own.noActivate}</p>}
        </>
      )}
      </Panel>
      <LevelCeilingPanel own={own} text={text} client={client} state={state} fresh={fresh} onChanged={onChanged} />
    </section>
  );
}
