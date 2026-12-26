// =============================================================================
// SYNWAVE - src/views/Updates.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The programs of the machine, for the roles service and administrator: from GitHub or from a
// package uploaded here. Looking at a package installs nothing; installing or
// going back asks twice, and the server itself demands the second answer. The
// server and its update agent do every check.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { UpdateComponent, UpdateView } from "../api/types";
import { label, type Texts } from "../i18n";
import { Intro } from "./visual/Intro";
import { Simulated } from "./Simulated";

/** The reason the server gives for a refusal, or the code when it gives none. */
function problem(text: Texts, failure: unknown): string {
  if (!(failure instanceof ApiFailure)) return text.err_INTERNAL_FAULT;
  if (failure.code === "NOT_FOUND") return text.updServerTooOld;
  const reason = failure.details.reason;
  return typeof reason === "string" ? label(text, "upd", reason) : label(text, "err", failure.code);
}

export function Updates({ text, client }: { text: Texts; client: Client }) {
  const [view, setView] = useState<UpdateView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState<"install" | UpdateComponent | null>(null);
  const [older, setOlder] = useState(false);
  const [archive, setArchive] = useState<File | null>(null);
  const [signature, setSignature] = useState<File | null>(null);
  const [at, setAt] = useState("");
  const [second, setSecond] = useState<{ id: string; run: (confirmation?: string) => Promise<{ data: UpdateView }> } | null>(null);

  const read = useCallback(async () => {
    try {
      setView((await client.updates()).data);
    } catch (failure) {
      // While the server restarts after an install it does not answer; the last view stays.
      if (!(failure instanceof ApiFailure && failure.code === "NETWORK")) setError(problem(text, failure));
    }
  }, [client, text]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), 3000);
    return () => clearInterval(poll);
  }, [read]);

  const order = async (run: (confirmation?: string) => Promise<{ data: UpdateView }>, confirmation?: string) => {
    setBusy(true);
    setError(null);
    setAsked(null);
    setSecond(null);
    try {
      const data = (await run(confirmation)).data;
      setView(data);
      // The server wants the same order once more before it does anything.
      if (data.confirmation) setSecond({ id: data.confirmation.id, run });
    } catch (failure) {
      setError(problem(text, failure));
    }
    setOlder(false);
    setBusy(false);
  };

  const off = busy || (view?.busy ?? false);
  const plan = view?.plan ?? null;
  const report = view?.report ?? null;

  return (
    <section data-testid="updates">
      <h2>{text.updTitle}</h2>
      <Intro>{text.updIntro}</Intro>
      {error && <p role="alert" className="problem">{error}</p>}
      {view && (
        <>
          {view.simulated && <p><Simulated />{text.updSimulated}</p>}
          {!view.upload && !view.github && <p data-testid="updates-off">{text.updOff}</p>}
          {(view.upload || view.github) && !view.key_configured && <p className="problem">{text.upd_no_key}</p>}
          <ul>
            {view.components.map((component) => (
              <li key={component.id} data-component={component.id}>
                <strong>{label(text, "updPart", component.id)}</strong> {text.updInstalled}: <code>{component.installed ?? text.updUnknown}</code>
                {view.github && (
                  <button type="button" data-action="update-check" disabled={off} onClick={() => void order(() => client.updateFromGitHub(component.id))}>
                    {text.updCheck}
                  </button>
                )}
                {component.can_restore && (view.upload || view.github) && (asked === component.id ? (
                  <span className="confirm" role="alertdialog" aria-label={text.updRestoreConfirm}>
                    <span>{text.updRestoreConfirm}</span>
                    <button type="button" data-action="update-restore-confirm" disabled={off} onClick={() => void order((id) => client.updateRollback(component.id, id))}>{text.confirm}</button>
                    <button data-icon="x" type="button" onClick={() => setAsked(null)}>{text.cancel}</button>
                  </span>
                ) : (
                  <button type="button" data-action="update-restore" disabled={off} onClick={() => setAsked(component.id)}>{text.updRestore}</button>
                ))}
              </li>
            ))}
          </ul>
          {view.upload && (
            <form onSubmit={(event) => {
              event.preventDefault();
              if (archive && signature) void order(async () => client.updateUpload(archive, (await signature.text()).trim()));
            }}>
              <h3>{text.updFromFile}</h3>
              <label>{text.updPackage}<input type="file" name="package" accept=".tgz,.whl" onChange={(event) => setArchive(event.target.files?.[0] ?? null)} /></label>
              <label>{text.updSignature}<input type="file" name="signature" accept=".sig" onChange={(event) => setSignature(event.target.files?.[0] ?? null)} /></label>
              <button type="submit" disabled={off || !archive || !signature}>{text.updUpload}</button>
            </form>
          )}
          {plan && (
            <div className="card" data-testid="update-plan">
              <h3>{text.updReady}</h3>
              <p>{label(text, "updPart", plan.component)}: <code>{plan.installed ?? text.updUnknown}</code> → <code>{plan.version}</code> ({label(text, "updChange", plan.change)}, {label(text, "updSource", plan.source)})</p>
              <p className="hint">SHA-256 <code>{plan.sha256}</code></p>
              {plan.change === "downgrade" && (
                <label><input type="checkbox" name="older" checked={older} onChange={(event) => setOlder(event.target.checked)} />{text.updOlderConfirm}</label>
              )}
              <label>{text.updAt}<input type="datetime-local" name="at" value={at} onChange={(event) => setAt(event.target.value)} /></label>
              {asked === "install" ? (
                <span className="confirm" role="alertdialog" aria-label={text.updInstallConfirm}>
                  <span>{text.updInstallConfirm}</span>
                  <button type="button" data-action="update-install-confirm" disabled={off} onClick={() => {
                    const when = at === "" ? undefined : new Date(at).toISOString();
                    void order((id) => client.updateInstall(plan.plan_id, older, id, when));
                  }}>{text.confirm}</button>
                  <button data-icon="x" type="button" onClick={() => setAsked(null)}>{text.cancel}</button>
                </span>
              ) : (
                <button type="button" data-action="update-install" disabled={off || plan.change === "same" || (plan.change === "downgrade" && !older)}
                  onClick={() => setAsked("install")}>{text.updInstall}</button>
              )}
            </div>
          )}
          {second && (
            <div className="card" role="alertdialog" aria-label={text.updConfirmAgain} data-testid="update-again">
              <p>{text.updConfirmAgain}</p>
              <p className="hint">{text.updStaysMuted}</p>
              <button type="button" data-action="update-again" disabled={off} onClick={() => void order(second.run, second.id)}>{text.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setSecond(null)}>{text.cancel}</button>
            </div>
          )}
          {view.quiet === false && <p className="problem" data-testid="update-not-quiet">{text.upd_not_quiet}</p>}
          {view.scheduled && (
            <p role="status" data-testid="update-scheduled">
              {text.updScheduled}: {label(text, "updPart", view.scheduled.component)} <code>{view.scheduled.version}</code> — {new Date(view.scheduled.at).toLocaleString()}
              <button data-icon="x" type="button" data-action="update-cancel" disabled={off} onClick={() => void order(() => client.updateCancel())}>{text.cancel}</button>
            </p>
          )}
          {view.busy && <p role="status">{text.updWorking}</p>}
          {report && (
            <p role="status" data-testid="update-report" data-state={report.state}>
              {text.updLast}: {report.component ? label(text, "updPart", report.component) : text.updUnknown} {report.version ?? ""} — {label(text, "updState", report.state)}
              {report.error ? `: ${label(text, "upd", report.error)}` : ""}
            </p>
          )}
        </>
      )}
    </section>
  );
}
