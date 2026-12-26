// =============================================================================
// SYNWAVE - src/views/Validation.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The check before putting the unit to work, as GET /api/v1/preflight judges it.
// It only reads: arming is another order.
import type { Client } from "../api/client";
import type { Preflight, RuleResult } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { LINK_TEXT } from "../linkText";
import { Mark, type Shape } from "./Marks";
import { useAsked } from "./useAsked";
import { Ring } from "./visual/Ring";
import { Simulated } from "./Simulated";

const RESULT: Record<RuleResult, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  PASS: { shape: "circle", sign: "✓", tone: "plain" },
  WARNING: { shape: "triangle", sign: "!", tone: "attention" },
  BLOCK: { shape: "octagon", sign: "×", tone: "alarm" },
  NOT_APPLICABLE: { shape: "dashed", sign: "–", tone: "plain" },
  NOT_EVALUATED: { shape: "dashed", sign: "?", tone: "plain" },
};
const SUMMARY: RuleResult[] = ["BLOCK", "WARNING", "PASS"];

export function Validation({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = LINK_TEXT[language];
  const { data, problem, read } = useAsked<Preflight>(() => client.preflight(), (found) => Array.isArray(found.checks));
  const name = (id: string) => {
    const known = (own as Record<string, string>)[`c_${id}`];
    return known ?? label(text, "cond", id);
  };
  return (
    <section data-testid="validation">
      <h1>{text.validation}</h1>
      <p><button type="button" data-action="preflight" onClick={() => void read()}>{own.refresh}</button></p>
      {problem && <p role="alert" className="problem">{problem === "tooOld" ? own.tooOld : own.failed}</p>}
      {!data && !problem && <p>{own.loading}</p>}
      {data && (
        <>
          <p role="status"><strong>{data.ready ? own.ready : own.notReady}</strong>{data.can_arm ? ` · ${own.canArm}` : ""}</p>
          <Simulated when={data.simulated === true} />
          <div className="rings">
            <Ring label={label(text, "result", "PASS")} caption={label(text, "result", "PASS")} tone={data.checks.some((check) => check.result === "BLOCK") ? "alarm" : "accent"}
              share={data.checks.length === 0 ? null : data.checks.filter((check) => check.result === "PASS").length / data.checks.length}
              figure={`${data.checks.filter((check) => check.result === "PASS").length}/${data.checks.length}`} />
          </div>
          <div className="status-cards" data-testid="validation-summary">
            {SUMMARY.map((result) => (
              <div className="card" key={result} data-summary={result}>
                <span className="hint">{label(text, "result", result)}</span>
                <strong>{data.checks.filter((check) => check.result === result).length}</strong>
              </div>
            ))}
          </div>
          {(["transmitter", "server"] as const).map((group) => (
            <div key={group} data-group={group}>
              <h2>{group === "transmitter" ? own.transmitterChecks : own.serverChecks}</h2>
              <table className="checks-table">
                <thead><tr><th scope="col">{own.check}</th><th scope="col">{own.result}</th></tr></thead>
                <tbody>
                  {data.checks.filter((check) => check.group === group).map((check) => (
                    <tr key={check.id} data-result={check.result}><th scope="row">{name(check.id)}</th><td><Mark {...(RESULT[check.result] ?? RESULT.NOT_EVALUATED)} text={label(text, "result", check.result)} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
