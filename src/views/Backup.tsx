// =============================================================================
// SYNWAVE - src/views/Backup.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The backup of the server, for an administrator: the file comes encrypted and
// is only saved here; restoring asks for its passphrase and a confirmation.
import { useState, type FormEvent } from "react";
import type { Client } from "../api/client";
import type { BackupCheck, BackupDocument, BackupRestored } from "../api/types";
import { BACKUP_TEXT } from "../backupText";
import type { Language, Texts } from "../i18n";
import { refusal } from "./refusal";
import { SecretInput } from "./SecretInput";
import { Intro } from "./visual/Intro";

function save(document_: BackupDocument): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(document_)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `synwave-backup-${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z.swbk`;
  link.click();
  URL.revokeObjectURL(url);
}

/** What a restore left to be known: settings that wait for a restart and settings this computer could not take. */
export function RestoredNotice({ language, restored }: { language: Language; restored: BackupRestored }) {
  const own = BACKUP_TEXT[language];
  const left = restored.settings_left_out ?? [];
  return (
    <div role="status" data-testid="restored">
      <p>{own.restored}</p>
      {restored.restart_pending === true && <p>{own.restartPending}</p>}
      {left.length > 0 && <p>{own.leftOut.replace("{0}", left.join(", "))}</p>}
    </div>
  );
}

export function Backup({ language, text, client, onRestored }: { language: Language; text: Texts; client: Client; onRestored?: (restored: BackupRestored) => void }) {
  const own = BACKUP_TEXT[language];
  const [checked, setChecked] = useState<BackupCheck | null>(null);
  const [restored, setRestored] = useState<BackupRestored | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [passphrase, setPassphrase] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [asked, setAsked] = useState(false);

  const order = async (run: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    setDone(false);
    setAsked(false);
    setChecked(null);
    setRestored(null);
    try {
      const keepPassphrase = await run();
      if (keepPassphrase !== true) {
        setDone(true);
        setPassphrase("");
      }
    } catch (failure) {
      setError(failure instanceof SyntaxError ? text.acc_bad_backup : refusal(text, failure));
    }
    setBusy(false);
  };

  const make = (event: FormEvent) => {
    event.preventDefault();
    void order(async () => save((await client.createBackup(passphrase)).data));
  };

  return (
    <section data-testid="backup">
      <h2>{text.bakTitle}</h2>
      <Intro language={language}>{text.bakIntro}</Intro>
      {error && <p role="alert" className="problem">{error}</p>}
      {done && restored === null && <p role="status">{text.doneNote}</p>}
      {checked && <p role="status" data-testid="backup-checked">{own.checked.replace("{0}", String(checked.users)).replace("{1}", String(checked.audit_entries)).replace("{2}", String(checked.server_settings ?? 0))}</p>}
      {restored && <RestoredNotice language={language} restored={restored} />}
      <form onSubmit={make}>
        <label>{text.passphrase}<SecretInput name="passphrase" autoComplete="off" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} /></label>
        <button type="submit" data-action="backup-create" disabled={busy || passphrase.length < 12}>{text.bakCreate}</button>
        <label>{text.bakFile}<input type="file" name="backup" accept=".swbk" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setChecked(null); }} /></label>
        <button type="button" data-action="backup-verify" disabled={busy || !file || passphrase.length < 12}
          onClick={() => file && void order(async () => {
            setChecked((await client.verifyBackup(passphrase, JSON.parse(await file.text()) as unknown)).data);
            // The passphrase stays, to restore the file that was just checked.
            return true;
          })}>{own.check}</button>
        {asked ? (
          <span className="confirm" role="alertdialog" aria-label={text.bakConfirm}>
            <span>{text.bakConfirm}</span>
            <button type="button" data-action="backup-restore-confirm" disabled={busy}
              onClick={() => file && void order(async () => {
                const said = (await client.restoreBackup(passphrase, JSON.parse(await file.text()) as unknown)).data;
                setRestored(said);
                onRestored?.(said);
              })}>{text.confirm}</button>
            <button data-icon="x" type="button" onClick={() => setAsked(false)}>{text.cancel}</button>
          </span>
        ) : (
          <button type="button" data-action="backup-restore" disabled={busy || !file || passphrase.length < 12} onClick={() => setAsked(true)}>{text.bakRestore}</button>
        )}
      </form>
    </section>
  );
}
