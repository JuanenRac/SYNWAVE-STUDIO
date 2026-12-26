// =============================================================================
// SYNWAVE - src/views/Alarms.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useState } from "react";
import { ALARM_TEXT } from "../alarmText";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import { SEVERITIES, type Alarm } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { isFresh, may, openFor, sortAlarms } from "../model";
import type { Notices } from "../notices";
import type { StudioState } from "../useStudio";
import { SeverityMark } from "./Marks";
import { Intro } from "./visual/Intro";
import { VISUAL_TEXT } from "../visualText";

function time(value: string, language: string): string {
  return new Date(value).toLocaleTimeString(language);
}

/** An alarm may be days old: it is shown with its date. */
function moment(value: string, language: string): string {
  return new Date(value).toLocaleString(language);
}

export function Alarms({ text, language, client, state, now, onChanged, notices }: {
  text: Texts;
  language: Language;
  notices: Notices;
  client: Client;
  state: StudioState;
  now: number;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<FailureCode | null>(null);
  const [clearing, setClearing] = useState<string | null>(null);
  const alarms = sortAlarms(state.alarms);
  const extra = ALARM_TEXT[language];
  const fresh = isFresh(state.systemAt, now) && !state.offline;

  const order = async (id: string, send: () => Promise<unknown>) => {
    setBusy(id);
    setError(null);
    setClearing(null);
    try {
      await send();
    } catch (failure) {
      setError(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
    }
    setBusy(null);
    onChanged();
  };

  const list = (title: string, items: Alarm[]) => (
    <>
      <h2>{title}</h2>
      {items.length === 0 ? <p>{text.noAlarms}</p> : (
        <ul className="alarms">
          {items.map((alarm) => (
            <li key={alarm.alarm_id} data-severity={alarm.severity}>
              <SeverityMark severity={alarm.severity} text={label(text, "sev", alarm.severity)} />
              <code>{alarm.code}</code>
              <span>{text.since} {moment(alarm.started_at, language)}</span>
              {!alarm.active && <span data-testid="ended">{extra.closedAt} {moment(alarm.updated_at, language)} ({extra.lasted} {openFor(alarm)})</span>}
              {alarm.latched && <span className="tag">{text.latched}</span>}
              {alarm.acknowledged_by !== undefined
                ? <span>{text.acknowledgedBy} {alarm.acknowledged_by}</span>
                : may(state.me, "acknowledge") && (
                  <button type="button" data-action="acknowledge" disabled={busy !== null}
                    onClick={() => void order(alarm.alarm_id, () => client.acknowledge(alarm.alarm_id))}>{text.acknowledge}</button>
                )}
              {alarm.active && alarm.latched && may(state.me, "clear_fault") && (clearing === alarm.alarm_id ? (
                <span className="confirm" role="alertdialog" aria-label={text.clearConfirm}>
                  <span>{text.clearConfirm}</span>
                  <button type="button" data-action="clear-confirm" disabled={busy !== null || !fresh}
                    onClick={() => void order(alarm.alarm_id, () => client.clearFault(alarm.alarm_id))}>{text.confirm}</button>
                  <button type="button" data-action="clear-cancel" onClick={() => setClearing(null)}>{text.cancel}</button>
                </span>
              ) : (
                <button type="button" data-action="clear-fault" disabled={busy !== null || !fresh}
                  onClick={() => setClearing(alarm.alarm_id)}>{text.clearFault}</button>
              ))}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  return (
    <>
      <h1>{text.alarms}</h1>
      {!fresh && <p role="alert" className="problem">{text.notFresh}</p>}
      <Intro language={language}>{text.roleNote}</Intro>
      {error && <p role="alert" className="problem">{label(text, "err", error)}</p>}
      <p>
        <label>
          <input type="checkbox" name="notices" checked={notices.enabled} disabled={!notices.supported} onChange={(event) => void notices.enable(event.target.checked)} />
          {extra.notify}
        </label>
        <span className="hint">{!notices.supported ? extra.unsupported : notices.refused ? extra.refused : extra.notifyHint}</span>
      </p>
      <div className="severity-tiles">
        {SEVERITIES.map((severity) => {
          const count = alarms.filter((alarm) => alarm.active && alarm.severity === severity).length;
          return (
            <div key={severity} data-any={count > 0 && severity !== "INFO" && severity !== "WARNING"}>
              <SeverityMark severity={severity} text={label(text, "sev", severity)} />
              <strong>{count}</strong>
              <span className="hint">{VISUAL_TEXT[language].active}</span>
            </div>
          );
        })}
      </div>
      {list(text.activeAlarms, alarms.filter((alarm) => alarm.active))}
      {list(text.closedAlarms, alarms.filter((alarm) => !alarm.active))}
      <h2>{text.events}</h2>
      {!state.live && <p className="problem">{text.eventsNeedLive}</p>}
      {state.eventsGap && <p className="problem">{text.eventsGap}</p>}
      {state.events.length === 0 ? <p>{text.noEvents}</p> : (
        <ul className="events">
          {state.events.map((event) => (
            <li key={event.sequence}>
              <span>{time(event.timestamp_utc, language)}</span>
              <SeverityMark severity={event.severity} text={label(text, "sev", event.severity)} />
              <code>{event.event_type}</code>
              <span className="hint">{Object.values(event.payload ?? {}).filter((item) => typeof item === "string").join(" · ")}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
