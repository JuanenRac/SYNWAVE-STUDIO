// =============================================================================
// SYNWAVE - src/views/InputModules.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The network input modules: which ones are seen, which are authorized and
// which stopped answering. Authorizing names the fingerprint on screen, after a
// confirmation; the server checks the permission and the fingerprint again. No
// order here reaches the transmitter.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, InputModuleList, InputModuleStatus, InputModuleView } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { MODULE_TEXT, type ModuleTexts } from "../moduleText";
import { Mark } from "./Marks";
import { Intro } from "./visual/Intro";

export const MODULES_POLL_MS = 3000;

const fill = (template: string, ...values: (string | number)[]) =>
  values.reduce<string>((done, value, index) => done.replace(`{${index}}`, String(value)), template);

const word = (own: ModuleTexts, prefix: string, code: string) => (own as Record<string, string>)[`${prefix}_${code}`] ?? code;

function StatusMark({ own, status }: { own: ModuleTexts; status: InputModuleStatus }) {
  const shown = word(own, "status", status);
  if (status === "authorized") return <Mark shape="circle" sign="✓" text={shown} />;
  if (status === "new") return <Mark shape="dashed" sign="…" text={shown} />;
  return <Mark shape="triangle" sign="!" tone="attention" text={shown} />;
}

/** What was asked about, with the fingerprint seen at that moment: that is what is sent. */
interface Asked {
  order: "authorize" | "revoke";
  id: string;
  fingerprint: string;
}

export function InputModules({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = MODULE_TEXT[language];
  const [list, setList] = useState<InputModuleList | null>(null);
  const [old, setOld] = useState(false);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [busy, setBusy] = useState(false);
  const allowed = may(me, "administer");

  const read = useCallback(async () => {
    try {
      setList((await client.inputModules()).data);
      setOld(false);
      setMissing(false);
    } catch (failure) {
      if (failure instanceof ApiFailure && failure.code === "NOT_FOUND") setMissing(true);
      // What was read before stays, marked as old.
      else setOld(true);
    }
  }, [client]);

  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), MODULES_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  const send = async ({ order, id, fingerprint }: Asked) => {
    setBusy(true);
    setError(null);
    setAsked(null);
    try {
      setList(await (order === "authorize" ? client.authorizeInputModule(id, fingerprint) : client.revokeInputModule(id)));
    } catch (failure) {
      setError(`${own.refused} ${label(text, "err", failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT")}`);
      await read();
    }
    setBusy(false);
  };

  const modules = list?.modules ?? [];
  const ask = (order: Asked["order"], module: InputModuleView) => setAsked({ order, id: module.id, fingerprint: module.fingerprint });
  const count = (status: InputModuleStatus) => modules.filter((module) => module.status === status).length;

  return (
    <section data-testid="input-modules">
      <h2>{own.title}</h2>
      <Intro language={language}>{own.intro}</Intro>
      {missing && <p role="alert" className="problem">{own.tooOld}</p>}
      {old && <p role="status">{text.notFresh}</p>}
      {error && <p role="alert" className="problem">{error}</p>}
      {list && <p data-testid="modules-summary">{fill(own.summary, count("authorized"), count("new"), count("missing"))}</p>}
      {list && !allowed && <p className="hint">{own.adminOnly}</p>}
      {asked && (
        <p className="confirm" role="alertdialog">
          <span>{asked.order === "authorize" ? fill(own.authorizeConfirm, asked.id, asked.fingerprint) : fill(own.revokeConfirm, asked.id)}</span>
          <button type="button" data-action="module-confirm" disabled={busy} onClick={() => void send(asked)}>{text.confirm}</button>
          <button type="button" data-action="module-cancel" onClick={() => setAsked(null)}>{text.cancel}</button>
        </p>
      )}
      {list && modules.length === 0 && <p>{own.none}</p>}
      {modules.length > 0 && (
        <table>
          <thead>
            <tr><th>{own.module}</th><th>{own.type}</th><th>{own.status}</th><th>{own.serial}</th><th>{own.fingerprint}</th><th /></tr>
          </thead>
          <tbody>
            {modules.map((module) => (
              <tr key={module.id} data-module={module.id} data-status={module.status}>
                <th scope="row">{module.id}</th>
                <td>{word(own, "type", module.type)}</td>
                <td><StatusMark own={own} status={module.status} /></td>
                <td>{module.serial}</td>
                <td><code>{module.fingerprint}</code></td>
                <td>
                  {allowed && (module.status === "new"
                    ? <button type="button" data-action="module-authorize" disabled={busy || old} onClick={() => ask("authorize", module)}>{own.authorize}</button>
                    : <button type="button" data-action="module-revoke" disabled={busy || old} onClick={() => ask("revoke", module)}>{own.revoke}</button>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
