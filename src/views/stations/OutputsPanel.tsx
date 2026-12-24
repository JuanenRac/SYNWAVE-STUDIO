// =============================================================================
// SYNWAVE - src/views/stations/OutputsPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// ETI and EDI of the live multiplex: whether the multiplexer is writing them and
// where to, as far as the station service says. Nothing is filled in: what it
// does not report is said to be not reported.
import type { StationOutputs, StationsReport } from "../../api/types";
import type { StationEditorTexts } from "../../stationEditorText";
import { MISSING } from "../snapshotParts";

const ROWS: readonly (readonly [keyof StationOutputs, "etiFile" | "ediFile" | "etiTcp" | "ediTcp" | "ediUdp"])[] = [
  ["eti_file", "etiFile"], ["edi_file", "ediFile"], ["eti_tcp_listen", "etiTcp"], ["edi_tcp_listen", "ediTcp"], ["edi_udp", "ediUdp"],
];

/** Written while the output is asked to run and the chain says it runs; unknown when the chain says nothing. */
export function outputState(report: StationsReport): "writing" | "stopped" | "unknown" {
  if (report.output === false || report.chain.state === "stopped") return "stopped";
  const running = report.chain.state === "running" || report.chain.state === "degraded";
  return running && (report.chain.frames ?? 0) > 0 ? "writing" : "unknown";
}

export function OutputsPanel({ parts, report }: { parts: StationEditorTexts; report: StationsReport }) {
  const state = outputState(report);
  const outputs = report.outputs ?? null;
  return (
    <div className="mux-panel" data-testid="outputs">
      <p className="hint">{parts.outputsIntro}</p>
      <div className="scroll">
        <table>
          <thead><tr><th>{parts.output}</th><th>{parts.where}</th><th>{parts.status}</th></tr></thead>
          <tbody>
            {ROWS.map(([key, name]) => {
              const where = outputs === null ? parts.notReported : outputs[key] || parts.notSet;
              // An output with no address is not written at all.
              const known = outputs === null ? (key === "eti_file" || key === "edi_file" ? state : "unknown") : outputs[key] ? state : null;
              return (
                <tr key={key} data-output={key} data-state={known ?? "off"}>
                  <td>{parts[name]}</td><td>{where}</td><td>{known === null ? MISSING : parts[known]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hint">{parts.frames}: {report.chain.frames ?? MISSING} · {parts.alarms}: {report.chain.alarms ?? MISSING}</p>
    </div>
  );
}
