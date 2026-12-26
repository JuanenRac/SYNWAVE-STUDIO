// =============================================================================
// SYNWAVE - src/views/EwsPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The emergency warning as the server has it, launched and ended from here as on the screen of the equipment. Launching
// needs the switch of this Studio (off as shipped), its technician code and a confirmation; the server checks the
// permission again and writes the order in its audit. With the switch off a warning can still be ended.
import { useState, type FormEvent } from "react";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { ApiFailure, type Client } from "../api/client";
import { checkCode, defineCode, loadEws, saveEws, validCode, type CodeResult, type EwsLocal } from "../ewsCode";
import { label, type Language, type Texts } from "../i18n";
import { Mark } from "./Marks";
import { SecretInput } from "./SecretInput";
import { Facts, MISSING } from "./snapshotParts";
import { usePolled } from "./usePolled";
import { Intro } from "./visual/Intro";
import { Glyph } from "./visual/Glyph";
import { Simulated } from "./Simulated";

/** What is being asked for: to switch this Studio on, to launch or to end. */
type Question = "allow" | "start" | "stop";

export function EwsPanel({ language, text, client, allowed }: { language: Language; text: Texts; client: Client; allowed: boolean }) {
  const own = EXTRA_TEXT[language];
  const [turn, setTurn] = useState(0);
  const { data, missing } = usePolled(() => client.ews(), [client, turn], 3000);
  const [local, setLocal] = useState<EwsLocal>(() => loadEws());
  const [asked, setAsked] = useState<Question | null>(null);
  const [code, setCode] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string | null>(null);
  // A server without the warning draws nothing.
  if (missing || data === null || typeof data.enabled !== "boolean") return null;

  const keep = (value: EwsLocal) => {
    saveEws(value);
    setLocal(value);
  };
  const ask = (question: Question | null) => {
    setAsked(question);
    setCode("");
    setAgain("");
    setError(null);
  };
  const order = async (start: boolean) => {
    try {
      await (start ? client.startEws() : client.endEws());
    } catch (thrown) {
      const failure = thrown instanceof ApiFailure ? thrown : null;
      const reason = failure?.details.reason;
      setError(reason === "feature_off" ? own.ewsServerOff : reason === "already_active" ? own.ewsAlready
        : label(text, "err", failure?.code ?? "INTERNAL_FAULT"));
    }
    setTurn((value) => value + 1);
  };
  const refused = (result: CodeResult) => (result === "locked" ? own.ewsCodeLocked : own.ewsCodeWrong);
  // Ending takes the code only where this Studio is switched on for the warning.
  const needsCode = asked === "allow" || asked === "start" || local.on;
  const first = asked === "allow" && local.hash === "";

  const answer = (event: FormEvent) => {
    event.preventDefault();
    const question = asked;
    if (question === null) return;
    if (first) {
      if (!validCode(code) || code !== again) return setError(own.ewsCodeBad);
      keep({ ...defineCode(local, code), on: true });
      return ask(null);
    }
    if (needsCode) {
      const checked = checkCode(local, code);
      keep(question === "allow" && checked.result === "ok" ? { ...checked.value, on: true } : checked.value);
      if (checked.result !== "ok") {
        setCode("");
        return setError(refused(checked.result));
      }
    }
    ask(null);
    if (question !== "allow") void order(question === "start");
  };

  const active = data.active === true;
  return (
    <section className="panel" data-testid="ews" data-active={active}>
      <h2 className="panel-title"><Glyph name="bell" size={22} />{own.ewsTitle}</h2>
      <Intro language={language}>{own.ewsHint}</Intro>
      <div className="ews-state" data-testid="ews-state">
        <Glyph name={active ? "flag" : "bell"} size={32} />
        {active ? <Mark shape="octagon" sign="×" tone="alarm" text={own.ewsActive} />
          : <Mark shape={data.enabled ? "circle" : "dashed"} sign={data.enabled ? "✓" : "…"} text={data.enabled ? own.ewsIdle : own.ewsDisabled} />}
      </div>
      <Simulated when={data.simulated === true} />
      {active && (
        <Facts name="ews" rows={[
          [own.ewsBy, data.actor ?? MISSING], [own.ewsUntil, typeof data.until === "string" ? new Date(data.until).toLocaleString(language) : MISSING],
          [own.radiotext, data.text ?? MISSING],
        ]} />
      )}
      {!data.enabled && <p data-testid="ews-server-off">{own.ewsServerOff}</p>}
      {!allowed && <p data-testid="ews-denied" className="problem">{own.ewsDenied}</p>}
      {allowed && (
        <>
          <label className="check">
            <input type="checkbox" data-action="ews-switch" checked={local.on} onChange={() => {
              if (local.on) {
                keep({ ...local, on: false });
                ask(null);
              } else ask("allow");
            }} />
            {own.ewsSwitch}
          </label>
          <Intro language={language}>{own.ewsSwitchHint}</Intro>
        </>
      )}
      {allowed && asked === null && active && <button type="button" data-action="ews-end" onClick={() => ask("stop")}>{own.ewsEnd}</button>}
      {allowed && asked === null && !active && local.on && data.enabled && (
        <button type="button" data-action="ews-launch" onClick={() => ask("start")}>{own.ewsLaunch}</button>
      )}
      {allowed && asked !== null && (
        <form className="confirm" role="alertdialog" aria-label={asked === "stop" ? own.ewsEndAsk : asked === "start" ? own.ewsLaunchAsk : own.ewsSwitch} onSubmit={answer}>
          {asked === "stop" && <span>{own.ewsEndAsk}</span>}
          {asked === "start" && (
            <>
              <strong>{own.ewsLaunchAsk}</strong>
              <Facts name="ews-launch" rows={[[own.radiotext, data.text ?? MISSING], [own.ewsLongest, data.max_minutes ?? MISSING]]} />
              {data.rds === false && <span className="problem">{own.ewsNoRds}</span>}
            </>
          )}
          {needsCode && (
            <label>
              {first ? own.ewsCodeNew : own.ewsCode}
              <SecretInput name="ews-code" value={code} inputMode="numeric" autoComplete="off" required onChange={(event) => setCode(event.target.value)} />
            </label>
          )}
          {first && (
            <label>
              {own.ewsCodeAgain}
              <SecretInput name="ews-code-again" value={again} inputMode="numeric" autoComplete="off" required onChange={(event) => setAgain(event.target.value)} />
            </label>
          )}
          <button type="submit" data-action={`ews-${asked}-confirm`}>{text.confirm}</button>
          <button type="button" data-action="ews-cancel" onClick={() => ask(null)}>{text.cancel}</button>
        </form>
      )}
      {error !== null && <p role="alert" className="problem">{error}</p>}
    </section>
  );
}
