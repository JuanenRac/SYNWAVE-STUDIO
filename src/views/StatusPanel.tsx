// =============================================================================
// SYNWAVE - src/views/StatusPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The transmitter at a glance: its state, what RF does, what blocks it, the
// active alarms (acknowledgeable) and whether the telemetry can still be
// believed. It reads, acknowledges and, without the time reference, renews the time
// left for FM after a confirmation; the request to mute RF lives in the permanent
// header, so it is within reach from every area.
import { useState } from "react";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import { label, type Texts } from "../i18n";
import { useProfile } from "../profile";
import { isFresh, may, muteState, sortAlarms, summarizeReadings } from "../model";
import type { StudioState } from "../useStudio";
import { Mark, MuteMark, RfMark, SeverityMark } from "./Marks";

/** Active alarms shown here; the rest are in the Alarms area. */
export const PANEL_ALARMS = 5;

/** Seconds as h:mm:ss. */
export function clockText(seconds: number): string {
  const whole = Math.floor(seconds);
  const two = (value: number) => String(value).padStart(2, "0");
  return `${Math.floor(whole / 3600)}:${two(Math.floor(whole / 60) % 60)}:${two(whole % 60)}`;
}

export function StatusPanel({ text, client, state, now, onChanged }: {
  text: Texts;
  client: Client;
  state: StudioState;
  now: number;
  onChanged: () => void;
}) {
  const has = useProfile();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<FailureCode | null>(null);
  const [renewing, setRenewing] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  const fresh = isFresh(state.systemAt, now) && !state.offline;
  const transmitter = fresh ? state.system?.transmitter : undefined;
  const condition = transmitter?.rf_condition ?? "UNKNOWN";
  const mute = muteState(transmitter);
  const reference = transmitter?.reference;
  const lock = transmitter?.local_only;
  const lockState = lock === undefined ? null : !lock.readable ? "UNREADABLE" : lock.locked ? "SET" : "OFF";
  const since = state.readingsAt === null ? Number.POSITIVE_INFINITY : now - state.readingsAt;
  const telemetry = summarizeReadings(state.readings, since);
  const old = telemetry.stale > 0 || (telemetry.total > 0 && telemetry.valid === 0);
  const active = sortAlarms(state.alarms).filter((alarm) => alarm.active);

  const acknowledge = async (id: string) => {
    setBusy(id);
    setError(null);
    try {
      await client.acknowledge(id);
    } catch (failure) {
      setError(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
    }
    setBusy(null);
    onChanged();
  };

  const renew = async () => {
    setRenewing(false);
    setBusy("holdover");
    setError(null);
    setRefused(null);
    try {
      await client.renewHoldover();
    } catch (failure) {
      const reason = failure instanceof ApiFailure ? failure.details.reason : undefined;
      if (reason === "dab_needs_reference") setRefused(text.holdoverDabWaits);
      else if (reason === "period_not_configured") setRefused(text.holdoverNoPeriod);
      else setError(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
    }
    setBusy(null);
    onChanged();
  };

  return (
    <section className="status-panel" aria-label={text.statusPanel} data-testid="status-panel">
      <h2>{text.statusPanel}</h2>
      <div className="status-cards">
        <div className="card" data-testid="panel-transmitter">
          <span className="hint">{text.transmitterState}</span>
          <strong>{transmitter ? label(text, "tx", transmitter.state) : "—"}</strong>
        </div>
        <div className="card" data-testid="panel-rf" data-condition={condition}>
          <span className="hint">{text.rfCondition}</span>
          <RfMark condition={condition} text={label(text, "rf", condition)} />
        </div>
        <div className="card" data-testid="panel-mute" data-mute={mute}>
          <span className="hint">{text.muteState}</span>
          <MuteMark state={mute} text={label(text, "mute", mute)} />
        </div>
        {reference && (
          <div className="card" data-testid="panel-reference" data-source={reference.source ?? "UNKNOWN"}>
            <span className="hint">{text.referenceTitle}</span>
            {reference.source === null || reference.source === "NONE"
              ? <Mark shape="dashed" sign="!" tone="attention" text={label(text, "ref", reference.source ?? "UNKNOWN")} />
              : <span>{label(text, "ref", reference.source)}</span>}
            {reference.lost_at !== null && reference.remaining_s.fm !== null && reference.remaining_s.dab !== null && (
              <span>{text.holdoverLeft}: {[
                has("fm") ? `${text.holdoverFm} ${clockText(reference.remaining_s.fm)}` : null,
                has("dab") ? `${text.holdoverDab} ${clockText(reference.remaining_s.dab)}` : null,
              ].filter(Boolean).join(" · ")}</span>
            )}
            {reference.lost_at !== null && has("fm") && may(state.me, "arm") && (renewing ? (
              <span className="confirm" role="alertdialog" aria-label={text.holdoverRenewConfirm}>
                <span>{text.holdoverRenewConfirm}</span>
                <button type="button" data-action="holdover-confirm" disabled={busy !== null} onClick={() => void renew()}>{text.confirm}</button>
                <button type="button" data-action="holdover-cancel" onClick={() => setRenewing(false)}>{text.cancel}</button>
              </span>
            ) : (
              <button type="button" data-action="holdover-renew" disabled={busy !== null} onClick={() => setRenewing(true)}>{text.holdoverRenew}</button>
            ))}
          </div>
        )}
        {lockState && (
          <div className="card" data-testid="panel-local-only" data-lock={lockState}>
            <span className="hint">{text.localOnlyTitle}</span>
            {lockState === "OFF"
              ? <span>{text.lock_OFF}</span>
              : <Mark shape="dashed" sign="!" tone="attention" text={label(text, "lock", lockState)} />}
          </div>
        )}
        <div className="card" data-testid="panel-telemetry" data-old={old || telemetry.total === 0 ? "true" : "false"}>
          <span className="hint">{text.telemetry}</span>
          {telemetry.total === 0 ? <Mark shape="dashed" sign="?" tone="attention" text={text.noTelemetry} /> : (
            <>
              <span>{text.q_VALID}: {telemetry.valid} · {text.q_STALE}: {telemetry.stale} · {text.readingsBad}: {telemetry.unusable}</span>
              {telemetry.lastSeconds !== null && <span className="hint">{text.lastTelemetry}: {telemetry.lastSeconds} s</span>}
            </>
          )}
          {old && <Mark shape="dashed" sign="…" tone="attention" text={text.telemetryOld} />}
        </div>
      </div>
      {error && <p role="alert" className="problem">{label(text, "err", error)}</p>}
      {refused && <p role="alert" className="problem">{refused}</p>}
      <h3>{text.activeAlarms}</h3>
      {active.length === 0 ? <p data-testid="panel-no-alarms">{text.noAlarms}</p> : (
        <ul className="panel-alarms">
          {active.slice(0, PANEL_ALARMS).map((alarm) => (
            <li key={alarm.alarm_id} data-severity={alarm.severity}>
              <SeverityMark severity={alarm.severity} text={label(text, "sev", alarm.severity)} />
              <code>{alarm.code}</code>
              {alarm.latched && <span className="tag">{text.latched}</span>}
              {alarm.acknowledged_by !== undefined
                ? <span>{text.acknowledgedBy} {alarm.acknowledged_by}</span>
                : may(state.me, "acknowledge") && (
                  <button type="button" data-action="panel-acknowledge" disabled={busy !== null}
                    onClick={() => void acknowledge(alarm.alarm_id)}>{text.acknowledge}</button>
                )}
            </li>
          ))}
        </ul>
      )}
      {active.length > PANEL_ALARMS && <p className="hint" data-testid="panel-more">{text.moreAlarms}: {active.length - PANEL_ALARMS}</p>}
    </section>
  );
}
