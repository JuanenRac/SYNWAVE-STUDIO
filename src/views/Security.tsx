// =============================================================================
// SYNWAVE - src/views/Security.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The own account, the users (administrator) and the audit. The server checks
// every order; nothing typed here is kept after it is sent.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ApiFailure, type Client } from "../api/client";
import { ROLES, type Account, type AuditCheck, type AuditEntry, type Identity, type UserList } from "../api/types";
import { isLanguage, label, type Language, type Texts } from "../i18n";
import { SCREENS_TEXT } from "../screensText";
import { EQUIPMENT_TEXT } from "../equipmentText";
import { AuditChart } from "./AuditChart";
import { Mark } from "./Marks";
import { QrCode } from "./QrCode";
import { refusal } from "./refusal";
import { Roles } from "./Roles";
import { SecretInput } from "./SecretInput";
import { Glyph } from "./visual/Glyph";
import { Panel } from "./visual/Panel";
import { Tile, Tiles } from "./visual/Tile";

/** The language given, or the one the page says it is written in. */
function spoken(language: Language | undefined): Language {
  const said = language ?? globalThis.document?.documentElement.lang;
  return isLanguage(said) ? said : "en";
}

type Run = (order: () => Promise<unknown>) => Promise<boolean>;

/** The fields of a form by name; the form is emptied so that no password stays on screen. */
function taken(event: FormEvent<HTMLFormElement>): Record<string, string> {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
  event.currentTarget.reset();
  return fields;
}

function Password({ name, title }: { name: string; title: string }) {
  return (
    <label>
      {title}
      <SecretInput name={name} autoComplete={name === "current" ? "current-password" : "new-password"} required />
    </label>
  );
}

function OwnAccount({ text, client, account, run, reload }: { text: Texts; client: Client; account: Account; run: Run; reload: () => Promise<void> }) {
  const [secret, setSecret] = useState<{ secret: string; uri: string } | null>(null);
  // Shown once: they are only in the memory of the page until the person says they are saved.
  const [codes, setCodes] = useState<string[] | null>(null);
  if (account.kind === "token") return <p data-testid="account-token">{text.accTokenOnly}</p>;
  return (
    <div className="card-grid">
      <form onSubmit={(event) => {
        const fields = taken(event);
        void run(() => client.changePassword(fields.current ?? "", fields.password ?? ""));
      }}>
        <Password name="current" title={text.currentPassword} />
        <Password name="password" title={text.newPassword} />
        <p className="hint">{text.passwordRule}</p>
        <button type="submit">{text.changePassword}</button>
      </form>
      <p data-testid="two-factor">{text.twoFactor}: {account.two_factor ? text.switchedOn : text.switchedOff}</p>
      {codes !== null && (
        <div data-testid="recovery-codes">
          <h3>{text.recoveryTitle}</h3>
          <p>{text.recoveryIntro}</p>
          <ul>{codes.map((code) => <li key={code}><code>{code}</code></li>)}</ul>
          <button type="button" onClick={() => setCodes(null)}>{text.recoverySaved}</button>
        </div>
      )}
      {account.two_factor ? (
        <>
          {account.recovery_codes_left !== undefined && (
            <>
              <p data-testid="recovery-left">{text.recoveryLeft}: {account.recovery_codes_left}</p>
              <form data-testid="recovery-renew" onSubmit={(event) => {
                const fields = taken(event);
                void run(async () => setCodes((await client.renewRecoveryCodes(fields.current ?? "")).data.recovery_codes)).then(reload);
              }}>
                <Password name="current" title={text.currentPassword} />
                <p className="hint">{text.recoveryNewHint}</p>
                <button type="submit">{text.recoveryNew}</button>
              </form>
            </>
          )}
          <form onSubmit={(event) => {
            const fields = taken(event);
            void run(() => client.stopTwoFactor(fields.current ?? "")).then((done) => {
              if (done) setCodes(null);
              return reload();
            });
          }}>
            <Password name="current" title={text.currentPassword} />
            <button type="submit">{text.switchOff}</button>
          </form>
        </>
      ) : secret === null ? (
        <form onSubmit={(event) => {
          const fields = taken(event);
          void run(async () => setSecret((await client.startTwoFactor(fields.current ?? "")).data));
        }}>
          <Password name="current" title={text.currentPassword} />
          <button type="submit">{text.switchOn}</button>
        </form>
      ) : (
        <form onSubmit={(event) => {
          const fields = taken(event);
          void run(async () => setCodes((await client.confirmTwoFactor((fields.code ?? "").trim())).data.recovery_codes ?? null)).then((done) => {
            if (done) setSecret(null);
            return reload();
          });
        }}>
          <p>{text.secretIntro}</p>
          <QrCode value={secret.uri} title={text.qrTitle} />
          <p><code data-testid="secret">{secret.secret}</code></p>
          <p className="hint"><a href={secret.uri}>{secret.uri}</a></p>
          <label>{text.oneTimeCode}<input name="code" inputMode="numeric" autoComplete="one-time-code" required /></label>
          <button type="submit">{text.confirm}</button>
          <button data-icon="x" type="button" onClick={() => setSecret(null)}>{text.cancel}</button>
        </form>
      )}
    </div>
  );
}

function Users({ text, client, me, run }: { text: Texts; client: Client; me: string; run: Run }) {
  const [list, setList] = useState<UserList | null>(null);
  const [asked, setAsked] = useState<string | null>(null);
  const order = (call: () => Promise<{ data: UserList }>) => run(async () => setList((await call()).data));

  useEffect(() => {
    void run(async () => setList((await client.users()).data));
  }, [client, run]);

  if (list === null) return null;
  if (!list.available) return <p data-testid="no-users">{text.acc_no_data_folder}</p>;
  const roles = ROLES.map((role) => <option key={role} value={role}>{label(text, "role", role)}</option>);
  return (
    <>
      <Tiles name="users">
        <Tile glyph="user" name={text.usersTitle} value={list.users.length} />
        <Tile glyph="key" name={text.twoFactor} value={list.users.filter((user) => user.two_factor).length} />
      </Tiles>
      <ul className="user-cards">
        {list.users.map((user) => (
          <li key={user.name} data-user={user.name} data-disabled={user.disabled || undefined}>
            <Glyph name="user" size={28} />
            <strong>{user.name}</strong>
            <select aria-label={`${text.role}: ${user.name}`} value={user.role} disabled={user.name === me}
              onChange={(event) => void order(() => client.changeUser(user.name, { role: event.target.value }))}>
              {roles}
            </select>
            <span>{text.twoFactor}: {user.two_factor ? text.switchedOn : text.switchedOff}</span>
            {user.name !== me && (
              <>
                <button type="button" data-action="user-toggle" onClick={() => void order(() => client.changeUser(user.name, { disabled: !user.disabled }))}>
                  {user.disabled ? text.enableUser : text.disableUser}
                </button>
                {user.two_factor && (
                  <button type="button" data-action="user-reset" onClick={() => void order(() => client.changeUser(user.name, { reset_two_factor: true }))}>
                    {text.resetTwoFactor}
                  </button>
                )}
                <form onSubmit={(event) => {
                  const fields = taken(event);
                  void order(() => client.changeUser(user.name, { password: fields.password ?? "" }));
                }}>
                  <Password name="password" title={text.newPassword} />
                  <button type="submit">{text.changePassword}</button>
                </form>
                {asked === user.name ? (
                  <span className="confirm" role="alertdialog" aria-label={text.deleteConfirm}>
                    <span>{text.deleteConfirm}</span>
                    <button type="button" data-action="user-delete-confirm" onClick={() => {
                      setAsked(null);
                      void order(() => client.deleteUser(user.name));
                    }}>{text.confirm}</button>
                    <button data-icon="x" type="button" onClick={() => setAsked(null)}>{text.cancel}</button>
                  </span>
                ) : (
                  <button type="button" data-action="user-delete" onClick={() => setAsked(user.name)}>{text.deleteUser}</button>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
      <form data-testid="new-user" onSubmit={(event) => {
        const fields = taken(event);
        void order(() => client.createUser((fields.name ?? "").trim(), fields.role ?? "viewer", fields.password ?? ""));
      }}>
        <h3>{text.newUser}</h3>
        <label>{text.userName}<input name="name" autoComplete="off" required pattern="[a-z0-9][a-z0-9._\-]{0,31}" /></label>
        <label>{text.role}<select name="role">{roles}</select></label>
        <Password name="password" title={text.newPassword} />
        <p className="hint">{text.passwordRule}</p>
        <button type="submit">{text.create}</button>
      </form>
    </>
  );
}

function Audit({ text, client, run, language }: { text: Texts; client: Client; run: Run; language: Language }) {
  const [entries, setEntries] = useState<AuditEntry[] | null>(null);
  const read = useCallback(() => run(async () => {
    const list = (await client.audit()).data?.entries;
    // An answer without the list is an error to show, not an empty audit.
    if (!Array.isArray(list)) throw new ApiFailure("INTERNAL_FAULT");
    setEntries(list);
  }), [client, run]);
  useEffect(() => {
    void read();
  }, [read]);
  // null: not asked yet; "none": the server has no such check.
  const [check, setCheck] = useState<AuditCheck | "none" | null>(null);
  const verify = () => void run(async () => {
    setCheck(null);
    try {
      setCheck((await client.auditVerify()).data);
    } catch (failure) {
      if (!(failure instanceof ApiFailure) || failure.code !== "NOT_FOUND") throw failure;
      setCheck("none");
    }
  });
  return (
    <>
      <button type="button" data-action="audit-refresh" onClick={() => void read()}>{text.refresh}</button>
      <button type="button" data-action="audit-verify" onClick={verify}>{text.auditCheck}</button>
      {check === "none" && <p data-testid="audit-check">{text.auditNoCheck}</p>}
      {check !== null && check !== "none" && (
        <div data-testid="audit-check">
          {check.intact
            ? <p role="status" className="ews-state"><Glyph name="shield" size={28} />{text.auditIntact}</p>
            : <p role="alert" className="problem">{text.auditBroken}: {check.broken_at === null ? "—" : check.broken_at + 1}</p>}
          <p>{text.auditEntries}: {check.entries} · {text.auditUnsealed}: {check.unsealed}</p>
          <p className="hint">{text.auditLimit}</p>
        </div>
      )}
      {entries !== null && entries.length === 0 && <p>{text.noAudit}</p>}
      {entries !== null && entries.length > 0 && <AuditChart language={language} entries={entries.slice(-200)} />}
      {entries !== null && entries.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table data-testid="audit">
            <thead>
              <tr><th>{text.auditWhen}</th><th>{text.user}</th><th>{text.auditAction}</th><th>{text.auditTarget}</th><th>{text.auditOutcome}</th></tr>
            </thead>
            <tbody>
              {/* The newest first; the last 200 are enough on a screen. */}
              {entries.slice(-200).reverse().map((entry, index) => (
                <tr key={`${entry.timestamp_utc}-${index}`}>
                  <td>{entry.timestamp_utc}</td><td>{entry.actor}</td><td><code>{entry.action}</code></td><td>{entry.target}</td><td><code>{entry.outcome}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function Security({ text, client, me, language: asked }: { text: Texts; client: Client; me: Identity | null; language?: Language }) {
  const language = spoken(asked);
  const own_ = SCREENS_TEXT[language];
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const run = useCallback<Run>(async (order) => {
    setError(null);
    try {
      await order();
      return true;
    } catch (failure) {
      setDone(false);
      setError(refusal(text, failure));
      return false;
    }
  }, [text]);
  /** An order of the own account says that it was done: there is nothing else to see. */
  const own = useCallback<Run>(async (order) => {
    setDone(false);
    const good = await run(order);
    setDone(good);
    return good;
  }, [run]);

  const reload = useCallback(async () => {
    try {
      setAccount((await client.account()).data);
    } catch (failure) {
      setError(refusal(text, failure));
    }
  }, [client, text]);
  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <section className="security" data-testid="security">
      <h1>{text.security}</h1>
      {error && <p role="alert" className="problem">{error}</p>}
      {done && <p role="status">{text.doneNote}</p>}
      {account && (
        <Panel name="account" title={text.myAccount} glyph="user"
          badge={<Mark shape={account.two_factor ? "circle" : "dashed"} sign={account.two_factor ? "✓" : "–"} text={account.two_factor ? text.switchedOn : text.switchedOff} />}>
          <Tiles name="account">
            <Tile glyph="user" name={own_.account} value={account.actor} />
            <Tile glyph="shield" name={text.role} value={label(text, "role", account.role)} />
            <Tile glyph="key" name={own_.twoStep} value={account.two_factor ? text.switchedOn : text.switchedOff} />
          </Tiles>
          <OwnAccount text={text} client={client} account={account} run={own} reload={reload} />
        </Panel>
      )}
      {me?.role === "administrator" && (
        <>
          <Panel name="users" title={text.usersTitle} glyph="list">
            <Users text={text} client={client} me={me.actor} run={run} />
          </Panel>
          <Panel name="roles" title={EQUIPMENT_TEXT[language].rolesTitle} glyph="lock">
            <Roles language={language} text={text} client={client} />
          </Panel>
        </>
      )}
      {me?.permissions.includes("audit") && (
        <Panel name="audit" title={text.auditTitle} glyph="shield">
          {!me.permissions.includes("read") && <p className="hint">{text.auditorNote}</p>}
          <Audit text={text} client={client} run={run} language={language} />
        </Panel>
      )}
    </section>
  );
}
