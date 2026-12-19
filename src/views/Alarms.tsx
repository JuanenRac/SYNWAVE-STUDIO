// =============================================================================
// SYNWAVE - src/views/Alarms.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useState } from "react";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import type { Alarm } from "../api/types";
import { label, type Texts } from "../i18n";
import { isFresh, sortAlarms } from "../model";
import type { StudioState } from "../useStudio";
import { SeverityMark } from "./Marks";

function time(value: string, language: string): string {
  return new Date(value).toLocaleTimeString(language);
}

export function Alarms({ text, language, client, state, now, onChanged }: {
  text: Texts;
  language: string;
  client: Client;
  state: StudioState;
  now: number;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<FailureCode | null>(null);
  const alarms = sortAlarms(state.alarms);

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

  const list = (title: string, items: Alarm[]) => (
    <>
      <h2>{title}</h2>
      {items.length === 0 ? <p>{text.noAlarms}</p> : (
        <ul className="alarms">
          {items.map((alarm) => (
            <li key={alarm.alarm_id} data-severity={alarm.severity}>
              <SeverityMark severity={alarm.severity} text={label(text, "sev", alarm.severity)} />
              <code>{alarm.code}</code>
              <span>{text.since} {time(alarm.started_at, language)}</span>
              {alarm.latched && <span className="tag">{text.latched}</span>}
              {alarm.acknowledged_by !== undefined
                ? <span>{text.acknowledgedBy} {alarm.acknowledged_by}</span>
                : alarm.active && (
                  <button type="button" disabled={busy !== null} onClick={() => void acknowledge(alarm.alarm_id)}>{text.acknowledge}</button>
                )}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  return (
    <>
      <h1>{text.alarms}</h1>
      {(!isFresh(state.systemAt, now) || state.offline) && <p role="alert" className="problem">{text.notFresh}</p>}
      <p className="hint">{text.roleNote}</p>
      {error && <p role="alert" className="problem">{label(text, "err", error)}</p>}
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
