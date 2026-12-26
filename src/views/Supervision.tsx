// =============================================================================
// SYNWAVE - src/views/Supervision.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The supervision of the primary and the backup input, from the report that
// SYNWAVE-BROADCAST writes and the server reads. It only reads.
import type { Client } from "../api/client";
import type { SupervisionStatus } from "../api/types";
import type { Language } from "../i18n";
import { SUPERVISION_TEXT, type SupervisionKey } from "../supervisionText";
import { Mark } from "./Marks";
import { usePolled } from "./usePolled";
import { Glyph } from "./visual/Glyph";
import { Panel } from "./visual/Panel";
import { Tile, Tiles } from "./visual/Tile";

const ON_AIR: Record<string, SupervisionKey> = { Primary: "primary", Backup: "backup", Silence: "silence" };
const HEALTH = {
  Healthy: { key: "healthy", shape: "circle", sign: "✓", tone: "plain" },
  Faulty: { key: "faulty", shape: "octagon", sign: "×", tone: "alarm" },
  Unknown: { key: "unknown", shape: "dashed", sign: "?", tone: "plain" },
} as const;
const COUNTERS = ["good", "damaged", "blank", "lost", "duplicated", "reordered", "restarts", "refused"] as const;

const figure = (value: unknown) => (typeof value === "number" ? value : "—");

export function Supervision({ language, client }: { language: Language; client: Client }) {
  const own = SUPERVISION_TEXT[language];
  const { data } = usePolled(() => client.broadcast(), [client], 2000);
  const status: SupervisionStatus | undefined = data?.supervision;
  if (!status || !Array.isArray(status.inputs)) return null;
  const good = status.enabled && status.link === "ok";
  const badge = status.enabled && (
    <Mark shape={good ? "circle" : "triangle"} sign={good ? "✓" : "!"} tone={good ? "plain" : "attention"}
      text={good ? own.linkOk : status.link === "stale" ? own.stale : own.unreadable} />
  );
  const state = status.state;
  const onAir = typeof state?.on_air === "string" ? state.on_air : null;
  return (
    <Panel name="supervision" title={own.title} glyph="swap" badge={badge || undefined}>
      {!status.enabled && <p className="hint">{own.off}</p>}
      {status.enabled && status.link === "unreadable" && <p className="problem">{own.unreadable}</p>}
      {state && (
        <Tiles name="supervision">
          <Tile glyph="source" name={own.onAir} value={onAir === null ? "—" : ON_AIR[onAir] ? own[ON_AIR[onAir]] : onAir}
            tone={onAir === "Silence" ? "alarm" : onAir === "Backup" ? "warn" : undefined} />
          <Tile glyph="bell" name={own.alarms} value={figure(state.alarms)} tone={typeof state.alarms === "number" && state.alarms > 0 ? "warn" : undefined} />
          <Tile glyph="swap" name={own.changes} value={figure(state.changes)} />
          <Tile glyph="chart" name={own.sent} value={figure(state.packets_sent)} />
          <Tile glyph="flag" name={own.outputErrors} value={figure(state.output_errors)} />
          <Tile glyph="network" name={own.clients} value={figure(state.tcp_clients)} />
          <Tile glyph="lock" name={own.refusedClients} value={figure(state.tcp_refused)} />
        </Tiles>
      )}
      {status.inputs.length > 0 && (
        <ul className="user-cards">
          {status.inputs.map((input, index) => {
            const health = HEALTH[input.health as keyof typeof HEALTH] ?? HEALTH.Unknown;
            const primary = String(input.input ?? (index === 0 ? "primary" : "backup")).toLowerCase() !== "backup";
            return (
              <li key={index} data-input={primary ? "primary" : "backup"}>
                <Glyph name="source" size={28} />
                <strong>{primary ? own.primary : own.backup}</strong>
                <Mark shape={health.shape} sign={health.sign} tone={health.tone} text={own[health.key]} />
                {!input.open && <Mark shape="triangle" sign="!" tone="attention" text={own.closed} />}
                {input.connected !== null && <span>{input.connected ? own.connected : own.disconnected}</span>}
                <dl className="facts">
                  {COUNTERS.map((key) => <div key={key}><dt>{own[key]}</dt><dd>{figure(input[key])}</dd></div>)}
                  <div><dt>{own.quiet}</dt><dd>{typeof input.silent_ms === "number" ? `${(input.silent_ms / 1000).toFixed(1)} s` : "—"}</dd></div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
