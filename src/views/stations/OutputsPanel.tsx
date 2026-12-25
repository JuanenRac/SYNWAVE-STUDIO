// =============================================================================
// SYNWAVE - src/views/stations/OutputsPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// ETI and EDI of the live multiplex: whether the multiplexer is writing them and
// where to, as far as the station service says. Nothing is filled in: what it
// does not report is said to be not reported.
import { useState } from "react";
import type { StationOutputs, StationsReport } from "../../api/types";
import type { Language, Texts } from "../../i18n";
import { LEVELLING_TEXT } from "../../levellingText";
import type { StationEditorTexts } from "../../stationEditorText";
import { MISSING } from "../snapshotParts";
import { Ask } from "./Ask";

const ROWS: readonly (readonly [keyof StationOutputs, "etiFile" | "ediFile" | "etiTcp" | "ediTcp" | "ediUdp"])[] = [
  ["eti_file", "etiFile"], ["edi_file", "ediFile"], ["eti_tcp_listen", "etiTcp"], ["edi_tcp_listen", "ediTcp"], ["edi_udp", "ediUdp"],
];

/** Written while the output is asked to run and the chain says it runs; unknown when the chain says nothing. */
export function outputState(report: StationsReport): "writing" | "stopped" | "unknown" {
  if (report.output === false || report.chain.state === "stopped") return "stopped";
  const running = report.chain.state === "running" || report.chain.state === "degraded";
  return running && (report.chain.frames ?? 0) > 0 ? "writing" : "unknown";
}

export function OutputsPanel({ language, text, parts, report, restartWords, allowed, switchedOn, busy, onFiles }: {
  language: Language; text: Texts; parts: StationEditorTexts; report: StationsReport;
  /** Asked before the change while the output runs. */
  restartWords: string; allowed: boolean; switchedOn: boolean; busy: boolean; onFiles: (files: { eti?: boolean; edi?: boolean }) => void;
}) {
  const own = LEVELLING_TEXT[language];
  const [asking, setAsking] = useState<{ eti?: boolean; edi?: boolean } | null>(null);
  const change = (files: { eti?: boolean; edi?: boolean }) => (report.output === false ? onFiles(files) : setAsking(files));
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
      {report.files && (
        <fieldset data-testid="station-files">
          <legend>{own.files}</legend>
          {(["eti", "edi"] as const).map((name) => (
            <label key={name} className="check">
              <input type="checkbox" name={`${name}-file`} checked={report.files![name]}
                // Turning a file off is never refused.
                disabled={!allowed || busy || asking !== null || (!switchedOn && !report.files![name])}
                onChange={(event) => change({ [name]: event.target.checked })} /> {own[`${name}File`]}
            </label>
          ))}
          <p className="hint">{own.filesHint}</p>
          {asking && <Ask words={restartWords} action="station-files" busy={busy} text={text} onNo={() => setAsking(null)} onYes={() => { const files = asking; setAsking(null); onFiles(files); }} />}
        </fieldset>
      )}
      <p className="hint">{parts.frames}: {report.chain.frames ?? MISSING} · {parts.alarms}: {report.chain.alarms ?? MISSING}</p>
    </div>
  );
}
