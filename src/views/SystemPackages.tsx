// =============================================================================
// SYNWAVE - src/views/SystemPackages.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The Debian packages of the machine, for an administrator: look, see what would
// change and upgrade that list, which the server asks to be confirmed twice. A
// server without these routes shows nothing here.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { SystemPackagesView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { SYSTEM_PACKAGES_TEXT } from "../systemPackagesText";
import { Intro } from "./visual/Intro";

export function SystemPackages({ language, text, client }: { language: Language; text: Texts; client: Client }) {
  const own = SYSTEM_PACKAGES_TEXT[language];
  const [view, setView] = useState<SystemPackagesView | null>(null);
  const [second, setSecond] = useState<{ id: string; digest: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const read = useCallback(async () => {
    try {
      const data = (await client.systemPackages()).data;
      if (Array.isArray(data?.report?.packages) || data?.report === null) setView(data);
    } catch {
      // Not offered, or the server is restarting: what was last seen stays.
    }
  }, [client]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), 5000);
    return () => clearInterval(poll);
  }, [read]);

  const order = async (run: () => Promise<{ data: SystemPackagesView }>, digest?: string) => {
    setBusy(true);
    setError(null);
    setSecond(null);
    try {
      const data = (await run()).data;
      setView(data);
      if (data.confirmation && digest !== undefined) setSecond({ id: data.confirmation.id, digest });
    } catch (failure) {
      const reason = failure instanceof ApiFailure ? failure.details.reason : undefined;
      setError(typeof reason === "string" ? label(text, "upd", reason) : own.refused);
    }
    setBusy(false);
  };

  if (view === null) return null;
  const report = view.report;
  const off = busy || view.pending;
  return (
    <section data-testid="system-packages">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
      {!view.enabled && <p data-testid="system-off">{own.off}</p>}
      {view.enabled && !view.available && <p className="problem">{own.unavailable}</p>}
      {error && <p role="alert" className="problem">{error}</p>}
      {view.enabled && view.available && (
        <button type="button" data-action="system-check" disabled={off} onClick={() => void order(() => client.systemPackagesCheck())}>{own.check}</button>
      )}
      {view.pending && <p role="status">{own.working}</p>}
      {report?.reboot_required && <p role="status" className="problem" data-testid="system-reboot">{own.reboot}</p>}
      {report && report.state === "failed" && (
        <p role="alert" className="problem">{own.failed}{report.error ? `: ${label(text, "upd", report.error)}` : ""}</p>
      )}
      {report && report.state === "done" && report.packages.length === 0 && <p>{own.none}</p>}
      {report && report.packages.length > 0 && (
        <>
          <ul data-testid="system-list">
            {report.packages.map((item) => <li key={item.name}>{item.name}: <code>{item.from ?? "—"}</code> → <code>{item.to}</code></li>)}
          </ul>
          {report.blocked !== null && <p className="problem">{own.blocked}</p>}
          <p className="problem">{own.warning}</p>
          {view.quiet === false && <p className="problem">{text.upd_not_quiet}</p>}
          {second === null ? (
            <button type="button" data-action="system-apply" disabled={off || !view.enabled || report.state !== "done" || report.blocked !== null}
              onClick={() => void order(() => client.systemPackagesApply(report.digest), report.digest)}>{own.apply}</button>
          ) : (
            <span className="confirm" role="alertdialog" aria-label={own.again}>
              <span>{own.again}</span>
              <button type="button" data-action="system-apply-confirm" disabled={off}
                onClick={() => void order(() => client.systemPackagesApply(second.digest, second.id))}>{text.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setSecond(null)}>{text.cancel}</button>
            </span>
          )}
        </>
      )}
      {report && report.log.length > 0 && (
        <details><summary>{own.log}</summary><pre>{report.log.join("\n")}</pre></details>
      )}
    </section>
  );
}
