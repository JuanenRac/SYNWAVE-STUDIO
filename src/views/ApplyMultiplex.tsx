// =============================================================================
// SYNWAVE - src/views/ApplyMultiplex.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Applying the draft to the DAB chain service of the server computer, and going
// back: only with the permission, only after a confirmation, and what became of
// the order as the server says it. Nothing here leads to transmission.
import { useCallback, useEffect, useState } from "react";
import { APPLY_TEXT } from "../applyText";
import { ApiFailure, type Client } from "../api/client";
import type { DabMultiplexView, Identity } from "../api/types";
import type { Language, Texts } from "../i18n";
import { may } from "../model";
import { Intro } from "./visual/Intro";

const POLL_MS = 2000;

export function ApplyMultiplex({ language, text, client, me, conf }: {
  language: Language; text: Texts; client: Client; me: Identity | null;
  /** The text of multiplex.conf of the draft, or null while it has problems. */
  conf: string | null;
}) {
  const own = APPLY_TEXT[language];
  // undefined: not asked yet; null: the server has no such route.
  const [view, setView] = useState<DabMultiplexView | null | undefined>(undefined);
  const [asked, setAsked] = useState<"apply" | "revert" | null>(null);
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);

  const read = useCallback(async () => {
    try {
      setView((await client.dabMultiplex()).data);
    } catch (failure) {
      if (failure instanceof ApiFailure && failure.code === "NOT_FOUND") setView(null);
      else setView((old) => (old ? { ...old, state: null, can_apply: false, can_revert: false } : old));
    }
  }, [client]);
  useEffect(() => {
    void read();
    const timer = setInterval(() => void read(), POLL_MS);
    return () => clearInterval(timer);
  }, [read]);

  if (view === null || view === undefined) return null;
  const allowed = may(me, "configure");

  const send = async (action: "apply" | "revert") => {
    setAsked(null);
    setBusy(true);
    setRefused(null);
    try {
      setView(action === "apply" ? await client.applyDabMultiplex(conf ?? "") : await client.revertDabMultiplex());
    } catch (failure) {
      setRefused(failure instanceof ApiFailure ? failure.message : String(failure));
      await read();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="apply-multiplex" data-testid="apply-multiplex">
      <h3>{own.title}</h3>
      <Intro language={language}>{own.intro}</Intro>
      {!view.enabled ? <p data-testid="apply-off">{own.off}</p> : (
        <>
          <p data-testid="apply-state" data-state={view.state ?? "unknown"} role="status">{own.state}: {own[`s_${view.state ?? "unknown"}`]}</p>
          {view.detail !== null && <p data-testid="apply-detail">{own.detail}: <code>{view.detail}</code></p>}
          {view.revision !== null && <p className="hint">{own.revision}: <code>{view.revision.slice(0, 12)}</code></p>}
          {!allowed ? <p className="hint">{own.noRole}</p> : (
            <>
              {!view.can_apply && view.state !== "pending" && view.state !== "applying" && <p className="hint">{own.noChain}</p>}
              {conf === null && <p className="hint">{own.fix}</p>}
              {asked === null ? (
                <div className="row">
                  <button type="button" data-action="apply-multiplex" disabled={busy || conf === null || !view.can_apply} onClick={() => setAsked("apply")}>{own.apply}</button>
                  <button type="button" data-action="revert-multiplex" disabled={busy || !view.can_revert} onClick={() => setAsked("revert")}>{own.revert}</button>
                </div>
              ) : (
                <span className="confirm" role="alertdialog" aria-label={own.title}>
                  <span>{asked === "apply" ? own.applyConfirm : own.revertConfirm}</span>
                  <button type="button" data-action="multiplex-confirm" disabled={busy || (asked === "apply" && conf === null)} onClick={() => void send(asked)}>{text.confirm}</button>
                  <button type="button" data-action="multiplex-cancel" onClick={() => setAsked(null)}>{text.cancel}</button>
                </span>
              )}
            </>
          )}
          {refused !== null && <p role="alert" className="problem">{own.failed}: {refused}</p>}
        </>
      )}
    </section>
  );
}
