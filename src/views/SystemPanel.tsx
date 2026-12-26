// =============================================================================
// SYNWAVE - src/views/SystemPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The program of the server, for an administrator: how it is, its log, a
// diagnostics file and a restart with a confirmation.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { LogLine, SystemInfo } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { restartRefusal } from "../restart";
import { AnalyzerSwitch } from "./AnalyzerSwitch";
import { RestartState, useRestart } from "./Restart";
import { SYSTEM_TEXT, type SystemTexts } from "../systemText";
import { Intro } from "./visual/Intro";
import { VISUAL_TEXT } from "../visualText";
import { Ring } from "./visual/Ring";

function save(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

const stamp = () => new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

export function duration(seconds: number): string {
  const days = Math.floor(seconds / 86_400);
  const rest = new Date((seconds % 86_400) * 1000).toISOString().slice(11, 19);
  return days > 0 ? `${days} d ${rest}` : rest;
}

const size = (bytes: number) => (bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(1)} GiB` : `${Math.round(bytes / 1024 ** 2)} MiB`);

const line = (entry: LogLine) => `${entry.timestamp_utc} ${entry.level.toUpperCase()} ${entry.message}`;

function problem(own: SystemTexts, text: Texts, failure: unknown): string {
  if (failure instanceof ApiFailure && failure.details.reason === "analyzer_not_installed") return own.anNotInstalled;
  if (failure instanceof ApiFailure && failure.details.reason === "analyzer_unavailable") return own.anNoSwitch;
  return restartRefusal(own, text, failure);
}

export function SystemPanel({ language, text, client, onRestarted }: {
  language: Language; text: Texts; client: Client;
  /** The server answers again after a restart ordered here. */
  onRestarted?: () => void;
}) {
  const own = SYSTEM_TEXT[language];
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [log, setLog] = useState<LogLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(false);
  const restart = useRestart(client, onRestarted);

  const order = useCallback(async (run: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setAsked(false);
    try {
      await run();
    } catch (failure) {
      setError(problem(own, text, failure));
    }
    setBusy(false);
  }, [own, text]);

  const read = useCallback(() => order(async () => {
    setInfo((await client.systemInfo()).data);
  }), [client, order]);

  useEffect(() => {
    void read();
  }, [read]);

  const rows: [string, string][] = info === null ? [] : [
    [own.version, info.version],
    [own.health, label(text, "health", info.health)],
    [own.alarms, `${info.active_alarms} (${info.critical_alarms})`],
    [own.uptime, duration(info.uptime_s)],
    [own.hostUptime, duration(info.host_uptime_s)],
    [own.platform, `${info.platform} ${info.arch}`],
    [own.node, info.node],
    [own.memory, `${size(info.memory.process_bytes)} / ${size(info.memory.free_bytes)} / ${size(info.memory.total_bytes)}`],
    [own.load, info.load.map((value) => value.toFixed(2)).join(" ")],
    ...(info.data.disk === null ? [] : [[own.disk, `${size(info.data.disk.free_bytes)} / ${size(info.data.disk.total_bytes)}`] as [string, string]]),
    [own.data, !info.data.persisted ? own.dataMemory : info.data.save_failed ? own.dataFailing : own.dataKept],
    [own.mqtt, !info.mqtt.configured ? own.mqttNone : info.mqtt.connected ? own.mqttOn : own.mqttOff],
  ];

  return (
    <section data-testid="server">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
      {error && <p role="alert" className="problem">{error}</p>}
      <RestartState own={own} text={text} restart={restart} />
      {info && (
        <div className="rings">
          <Ring label={VISUAL_TEXT[language].memory} caption={`${VISUAL_TEXT[language].memory} · ${VISUAL_TEXT[language].used}`}
            share={info.memory.total_bytes > 0 ? 1 - info.memory.free_bytes / info.memory.total_bytes : null}
            figure={info.memory.total_bytes > 0 ? `${Math.round((1 - info.memory.free_bytes / info.memory.total_bytes) * 100)} %` : "—"} />
          {info.data.disk !== null && info.data.disk.total_bytes > 0 && (
            <Ring label={VISUAL_TEXT[language].disk} caption={`${VISUAL_TEXT[language].disk} · ${VISUAL_TEXT[language].used}`}
              share={1 - info.data.disk.free_bytes / info.data.disk.total_bytes} figure={`${Math.round((1 - info.data.disk.free_bytes / info.data.disk.total_bytes) * 100)} %`} />
          )}
        </div>
      )}
      <table className="checks-table">
        <tbody>
          {rows.map(([name, value]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>)}
        </tbody>
      </table>
      <p>
        <button type="button" data-action="server-refresh" disabled={busy} onClick={() => void read()}>{own.refresh}</button>
        <button type="button" data-action="server-log" disabled={busy} onClick={() => void order(async () => setLog((await client.systemLog()).data.entries))}>{own.showLog}</button>
        <button type="button" data-action="server-diagnostics" disabled={busy}
          onClick={() => void order(async () => save(`synwave-diagnostics-${stamp()}.json`, JSON.stringify((await client.diagnostics()).data, null, 2), "application/json"))}>
          {own.diagnostics}
        </button>
        {info?.restart_available && (asked ? (
          <span className="confirm" role="alertdialog" aria-label={own.restartConfirm}>
            <span>{own.restartConfirm}</span>
            <button type="button" data-action="server-restart-confirm" disabled={busy}
              onClick={() => { setAsked(false); setError(null); void restart.order(); }}>{text.confirm}</button>
            <button data-icon="x" type="button" onClick={() => setAsked(false)}>{text.cancel}</button>
          </span>
        ) : (
          <button type="button" data-action="server-restart" disabled={busy || restart.waiting} onClick={() => setAsked(true)}>{own.restart}</button>
        ))}
      </p>
      <Intro language={language}>{own.diagnosticsHint}</Intro>
      {info && !info.restart_available && <p className="hint">{own.restartOff}</p>}
      {info?.analyzer_service && <AnalyzerSwitch own={own} text={text} service={info.analyzer_service} busy={busy}
        onSwitch={(on) => void order(async () => {
          await client.setAnalyzerService(on);
          setInfo((await client.systemInfo()).data);
        })} />}
      {log && (
        <div data-testid="server-log">
          <h3>{own.logs}</h3>
          {log.length === 0 ? <p>{own.noLog}</p> : (
            <>
              <button type="button" data-action="server-log-download" onClick={() => save(`synwave-log-${stamp()}.txt`, log.map(line).join("\n") + "\n", "text/plain")}>
                {own.downloadLog}
              </button>
              <pre style={{ maxHeight: "20rem", overflow: "auto", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{log.map(line).join("\n")}</pre>
            </>
          )}
        </div>
      )}
    </section>
  );
}
