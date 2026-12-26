// =============================================================================
// SYNWAVE - src/views/Configuration.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The configuration transaction: create, stage, validate, prepare, commit or
// abort. The server holds the guards; a completed transaction changes
// parameters only and never arms or transmits.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiFailure, newId, type Client, type TransactionStep } from "../api/client";
import type { RuleResult, Settings, Transaction } from "../api/types";
import { isLanguage, label, type Texts } from "../i18n";
import { isFresh, may, settingsFrom, stepsFor, type SettingRow, type SettingType } from "../model";
import { SCREENS_TEXT } from "../screensText";
import type { StudioState } from "../useStudio";
import { Mark, type Shape } from "./Marks";
import { Intro } from "./visual/Intro";
import { Panel } from "./visual/Panel";
import { Steps } from "./visual/Steps";

const NEW_ROW: SettingRow = { name: "", type: "number", value: "" };

const RESULT_MARK: Record<RuleResult, { shape: Shape; sign: string; tone: "plain" | "attention" | "alarm" }> = {
  PASS: { shape: "circle", sign: "✓", tone: "plain" },
  WARNING: { shape: "triangle", sign: "!", tone: "attention" },
  BLOCK: { shape: "octagon", sign: "×", tone: "alarm" },
  NOT_APPLICABLE: { shape: "dashed", sign: "–", tone: "plain" },
  NOT_EVALUATED: { shape: "dashed", sign: "?", tone: "attention" },
};
/** The road of a change, as the states of the server are called. */
const ROAD = ["CREATED", "STAGED", "VALIDATED", "PREPARED", "COMPLETE"] as const;

export function Configuration({ text, language, client, state, now, onChanged }: {
  text: Texts;
  language: string;
  client: Client;
  state: StudioState;
  now: number;
  onChanged: () => void;
}) {
  const [settings, setSettings] = useState<Settings>({});
  const [rows, setRows] = useState<SettingRow[]>([NEW_ROW]);
  const [invalid, setInvalid] = useState(false);
  const [txn, setTxn] = useState<Transaction | null>(null);
  const [error, setError] = useState<ApiFailure | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // Kept until the server has the transaction, so that asking again cannot create a second one.
  const txnId = useRef(`studio-${newId().slice(0, 16)}`);
  const fresh = isFresh(state.systemAt, now) && !state.offline;
  const generation = state.system?.config_generation;
  const latest = state.events[0]?.sequence;

  useEffect(() => {
    void client.configuration().then((answer) => setSettings(answer.data.settings)).catch(() => undefined);
  }, [client, generation, state.bootId]);

  // A new start of the server forgets its transactions.
  useEffect(() => {
    setTxn((old) => (old !== null && state.bootId !== null && old.boot_id !== state.bootId ? null : old));
  }, [state.bootId]);

  const reload = useCallback(async (id: string) => {
    try {
      const answer = await client.transaction(id);
      setTxn(answer.data);
    } catch {
      // Unknown to the server or unreachable: what is shown stays until it answers.
    }
  }, [client]);

  // Expiry and the loss of the subsystem end a transaction from the server's side.
  const openId = txn !== null && stepsFor(txn.state).length > 0 ? txn.txn_id : null;
  useEffect(() => {
    if (openId !== null) void reload(openId);
  }, [openId, latest, reload]);

  const run = async (order: () => Promise<Transaction>, id: string) => {
    setBusy(true);
    setError(null);
    setConfirming(false);
    try {
      setTxn(await order());
    } catch (failure) {
      setError(failure instanceof ApiFailure ? failure : new ApiFailure("INTERNAL_FAULT"));
      await reload(id);
    }
    setBusy(false);
    onChanged();
  };

  const create = () => {
    const values = settingsFrom(rows);
    setInvalid(values === null);
    if (values === null || generation === undefined) return;
    const id = txnId.current;
    void run(() => client.createTransaction(id, generation, values), id);
  };

  const step = (name: TransactionStep, id: string) => {
    if (name === "commit" && !confirming) setConfirming(true);
    else void run(() => client.step(id, name), id);
  };

  const change = (index: number, patch: Partial<SettingRow>) =>
    setRows((old) => old.map((row, at) => (at === index ? { ...row, ...patch } : row)));

  const blockers = Array.isArray(error?.details.blockers) ? (error.details.blockers as string[]) : [];
  const entries = Object.entries(settings);
  const words = SCREENS_TEXT[isLanguage(language) ? language : "en"];
  // A committed change is on its way to complete; the other ends are told in words below.
  const roadAt = txn === null ? null : txn.state === "COMMITTED" ? "COMPLETE" : (ROAD as readonly string[]).includes(txn.state) ? txn.state : null;

  return (
    <>
      <h1>{text.configTitle}</h1>
      <Intro language={language}>{text.configIntro} {text.roleNote}</Intro>
      {!fresh && <p role="alert" className="problem">{text.notFresh}</p>}
      <Steps label={words.lifecycle} at={roadAt}
        steps={ROAD.map((id) => ({ id, glyph: id === "CREATED" ? "file" : id === "STAGED" ? "download" : id === "VALIDATED" ? "shield" : id === "PREPARED" ? "clock" : "check", name: label(text, "cfg", id) }))} />
      <Panel name="current" title={text.currentSettings} glyph="sliders" badge={<span className="count">{entries.length}</span>}>
        {entries.length === 0 ? <p>{text.noSettings}</p> : (
          <dl className="facts">
            {entries.map(([name, value]) => <div key={name}><dt><code>{name}</code></dt><dd>{String(value)}</dd></div>)}
          </dl>
        )}
      </Panel>
      {error && (
        <div role="alert" className="problem">
          <p>{label(text, "err", error.code)}</p>
          {blockers.length > 0 && (
            <>
              <p>{text.blockedBy}:</p>
              <ul>{blockers.map((guard) => <li key={guard}>{label(text, "guard", guard)}</li>)}</ul>
            </>
          )}
        </div>
      )}
      {!may(state.me, "configure") ? <p data-testid="no-configure">{text.noConfigure}</p> : txn === null ? (
        <Panel name="new-transaction" title={text.newTransaction} glyph="file">
        <form onSubmit={(event) => { event.preventDefault(); create(); }}>
          {rows.map((row, index) => (
            <div className="row" key={index}>
              <label>
                {text.settingName}
                <input name="setting-name" value={row.name} onChange={(event) => change(index, { name: event.target.value })} />
              </label>
              <label>
                {text.settingType}
                <select name="setting-type" value={row.type} onChange={(event) => change(index, { type: event.target.value as SettingType, value: event.target.value === "boolean" ? "false" : "" })}>
                  <option value="number">{text.type_number}</option>
                  <option value="text">{text.type_text}</option>
                  <option value="boolean">{text.type_boolean}</option>
                </select>
              </label>
              <label>
                {text.value}
                {row.type === "boolean" ? (
                  <select name="setting-value" value={row.value} onChange={(event) => change(index, { value: event.target.value })}>
                    <option value="false">false</option>
                    <option value="true">true</option>
                  </select>
                ) : (
                  <input name="setting-value" value={row.value} inputMode={row.type === "number" ? "decimal" : "text"} onChange={(event) => change(index, { value: event.target.value })} />
                )}
              </label>
              {rows.length > 1 && <button data-icon="trash" type="button" onClick={() => setRows((old) => old.filter((_row, at) => at !== index))}>{text.removeRow}</button>}
            </div>
          ))}
          {invalid && <p role="alert" className="problem">{text.invalidSettings}</p>}
          <button data-icon="plus" type="button" onClick={() => setRows((old) => [...old, NEW_ROW])}>{text.addRow}</button>
          <button type="submit" disabled={busy || !fresh}>{text.create}</button>
        </form>
        </Panel>
      ) : (
        <Panel name="transaction" title={<>{text.transaction} <code>{txn.txn_id}</code></>} glyph="swap">
          <dl className="facts">
            <div><dt>{text.state}</dt>
            <dd data-testid="txn-state" data-state={txn.state}>{label(text, "cfg", txn.state)}</dd></div>
            <div><dt>{text.baseGeneration}</dt>
            <dd>{txn.base_generation}</dd></div>
            <div><dt>{text.targetGeneration}</dt>
            <dd>{txn.target_generation}</dd></div>
            {txn.deadline !== undefined && stepsFor(txn.state).length > 0 && (
              <>
                <div><dt>{text.deadline}</dt>
                <dd>{new Date(txn.deadline).toLocaleTimeString(language)}</dd></div>
              </>
            )}
          </dl>
          {txn.report.length > 0 && (
            <>
              <h3>{text.report}</h3>
              <ul className="chips">
                {txn.report.map((line) => (
                  <li key={line.rule}><code>{line.rule}</code>: <Mark {...(RESULT_MARK[line.result] ?? RESULT_MARK.NOT_EVALUATED)} text={label(text, "result", line.result)} /></li>
                ))}
              </ul>
            </>
          )}
          {confirming ? (
            <div className="confirm" role="alertdialog" aria-label={text.commitConfirm}>
              <p>{text.commitConfirm}</p>
              <button type="button" data-step="confirm" disabled={busy || !fresh} onClick={() => step("commit", txn.txn_id)}>{text.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setConfirming(false)}>{text.cancel}</button>
            </div>
          ) : (
            <div className="steps">
              {stepsFor(txn.state).map((name) => (
                <button key={name} type="button" data-step={name} disabled={busy || (name !== "abort" && !fresh)} onClick={() => step(name, txn.txn_id)}>
                  {label(text, "step", name)}
                </button>
              ))}
              {stepsFor(txn.state).length === 0 && (
                <button type="button" data-step="new" onClick={() => {
                  txnId.current = `studio-${newId().slice(0, 16)}`;
                  setError(null);
                  setTxn(null);
                }}>
                  {text.newTransaction}
                </button>
              )}
            </div>
          )}
        </Panel>
      )}
    </>
  );
}
