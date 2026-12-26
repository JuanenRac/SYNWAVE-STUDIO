// =============================================================================
// SYNWAVE - src/views/AnalyzerLimits.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The limits that raise alarms, each with its switch, the parts of the report of
// the analyzer and the SIMULATED faults of its synthetic signal. Asked of the
// server only while the card is open. Nothing here reaches the transmitter.
import { useCallback, useEffect, useState } from "react";
import type { AnalyzerLimitsTexts } from "../analyzerLimitsText";
import type { Client } from "../api/client";
import type { AnalyzerCheck, AnalyzerDocument } from "../api/types";
import { useProfile } from "../profile";
import { Mark } from "./Marks";
import { Intro } from "./visual/Intro";

const POLL_MS = 2000;
/** The band a check is about; the ones of no band hold for both. */
const CHECK_BAND: Partial<Record<string, string>> = { deviation: "fm", fm_mask: "fm", pilot: "fm", dab_mask: "dab", echo: "dab", mer: "dab", tii: "dab" };
const partBand = (part: string) => /^(fm|dab)_/.exec(part)?.[1];
const object = (value: unknown): AnalyzerDocument => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as AnalyzerDocument) : {});
type Words = Record<string, string>;

function State({ own, state }: { own: AnalyzerLimitsTexts; state: AnalyzerCheck["state"] }) {
  if (state === "exceeded") return <Mark shape="octagon" sign="×" tone="alarm" text={own.exceeded} />;
  if (state === "ok") return <Mark shape="circle" sign="✓" text={own.within} />;
  return <Mark shape="dashed" sign={state === "off" ? "–" : "?"} text={state === "off" ? own.off : own.undecided} />;
}

/** One check: its switch is sent at once, its limits when they are applied. */
function Check({ own, check, allowed, send }: { own: AnalyzerLimitsTexts; check: AnalyzerCheck; allowed: boolean; send: (changes: Record<string, unknown>) => void }) {
  const [typed, setTyped] = useState<Record<string, string>>({});
  const limits = Object.entries(check.settings).filter(([name]) => name !== "enabled");
  const words = own as unknown as Words;
  const apply = () => {
    const changes: Record<string, unknown> = {};
    for (const [name, text] of Object.entries(typed)) {
      if (name === "expected") changes[name] = text.split(/[\s,]+/).filter(Boolean);
      else if (name === "mask") changes[name] = text;
      else if (text.trim() !== "" && Number.isFinite(Number(text))) changes[name] = Number(text);
    }
    if (Object.keys(changes).length > 0) send(changes);
    setTyped({});
  };
  const name = words[`check_${check.id}`] ?? check.code;
  return (
    <tr data-check={check.id} data-state={check.state}>
      <td>
        <label>
          <input type="checkbox" checked={check.settings.enabled === true} disabled={!allowed} onChange={(event) => send({ enabled: event.target.checked })} /> {name}
        </label>
      </td>
      <td><State own={own} state={check.state} /></td>
      <td>{typeof check.value === "number" ? `${Math.round(check.value * 100) / 100} ${check.unit ?? ""}` : Array.isArray(check.value) ? check.value.join(" ") || "—" : "—"}</td>
      <td>
        {limits.map(([limit, value]) => (
          <label key={limit} className="limit-field">
            <span>{words[`set_${limit}`] ?? limit}</span>
            {limit === "mask" ? (
              <select name={`${check.id}-${limit}`} value={typed[limit] ?? String(value)} disabled={!allowed} onChange={(event) => setTyped({ ...typed, [limit]: event.target.value })}>
                <option value="other_cases">{own.otherCases}</option>
                <option value="critical_area">{own.criticalArea}</option>
              </select>
            ) : (
              <input name={`${check.id}-${limit}`} inputMode={limit === "expected" ? "text" : "decimal"} size={limit === "expected" ? 16 : 7}
                value={typed[limit] ?? (Array.isArray(value) ? value.join(" ") : String(value))} disabled={!allowed}
                onChange={(event) => setTyped({ ...typed, [limit]: event.target.value })} />
            )}
          </label>
        ))}
        {Object.keys(typed).length > 0 && <button type="button" data-action="apply-limit" onClick={apply}>{own.apply}</button>}
      </td>
    </tr>
  );
}

export function AnalyzerLimits({ own, client, options, allowed }: { own: AnalyzerLimitsTexts; client: Client; options: unknown; allowed: boolean }) {
  const [open, setOpen] = useState(false);
  const [checks, setChecks] = useState<AnalyzerCheck[] | null>(null);
  const [problem, setProblem] = useState(false);
  const words = own as unknown as Words;
  const has = useProfile();
  const load = useCallback(async () => {
    try {
      const answer = (await client.analyzerAlarms()).data;
      if (!Array.isArray(answer.checks)) throw new Error("not the limits");
      setChecks(answer.checks);
      setProblem(false);
    } catch {
      setProblem(true);
    }
  }, [client]);
  useEffect(() => {
    if (!open) return;
    void load();
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [open, load]);
  const order = async (run: () => Promise<unknown>) => {
    try {
      await run();
      setProblem(false);
    } catch {
      setProblem(true);
    }
    await load();
  };
  const features = object(object(options).features);
  const simulation = object(object(options).simulation);
  const faults = Array.isArray(simulation.faults) ? simulation.faults.filter((fault): fault is string => typeof fault === "string") : [];
  return (
    <section className="analyzer-limits" data-testid="analyzer-limits">
      <h2>{own.title}</h2>
      {faults.length > 0 && (
        <label className="simulation-fault">
          <Mark shape="triangle" sign="!" tone="attention" text={own.simulationFault} />
          <select name="simulation-fault" value={String(simulation.fault ?? "none")} disabled={!allowed}
            onChange={(event) => void order(() => client.analyzerOptions({ simulation_fault: event.target.value }))}>
            {faults.map((fault) => <option key={fault} value={fault}>{words[`fault_${fault}`] ?? fault}</option>)}
          </select>
        </label>
      )}
      <button type="button" data-action="show-limits" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? own.hide : own.show}</button>
      {!allowed && open && <p className="hint">{own.notAllowed}</p>}
      {problem && <p role="alert" className="problem">{own.failed}</p>}
      {open && checks !== null && (
        <>
          <Intro>{own.intro}</Intro>
          <div className="scroll">
            <table>
              <thead><tr><th>{own.check}</th><th>{own.state}</th><th>{own.value}</th><th>{own.limits}</th></tr></thead>
              <tbody>
                {checks.filter((check) => has(CHECK_BAND[check.id])).map((check) => (
                  <Check key={check.id} own={own} check={check} allowed={allowed}
                    send={(changes) => void order(() => client.setAnalyzerAlarms({ [check.id]: changes }))} />
                ))}
              </tbody>
            </table>
          </div>
          {Object.keys(features).length > 0 && (
            <fieldset>
              <legend>{own.parts}</legend>
              {Object.entries(features).filter(([feature]) => has(partBand(feature))).map(([feature, on]) => (
                <label key={feature}>
                  <input type="checkbox" name={feature} checked={on === true} disabled={!allowed}
                    onChange={(event) => void order(() => client.analyzerOptions({ features: { [feature]: event.target.checked } }))} /> {words[`part_${feature}`] ?? feature}
                </label>
              ))}
            </fieldset>
          )}
        </>
      )}
    </section>
  );
}
