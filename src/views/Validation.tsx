// =============================================================================
// SYNWAVE - src/views/Validation.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The check before putting the unit to work, as GET /api/v1/preflight judges it.
// It only reads: arming is another order.
import type { Client } from "../api/client";
import type { Preflight } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { LINK_TEXT } from "../linkText";
import { useAsked } from "./useAsked";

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
          {data.simulated && <p className="hint">{own.simulated}</p>}
          {(["transmitter", "server"] as const).map((group) => (
            <div key={group} data-group={group}>
              <h2>{group === "transmitter" ? own.transmitterChecks : own.serverChecks}</h2>
              <table>
                <thead><tr><th scope="col">{own.check}</th><th scope="col">{own.result}</th></tr></thead>
                <tbody>
                  {data.checks.filter((check) => check.group === group).map((check) => (
                    <tr key={check.id} data-result={check.result}><th scope="row">{name(check.id)}</th><td>{label(text, "result", check.result)}</td></tr>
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
