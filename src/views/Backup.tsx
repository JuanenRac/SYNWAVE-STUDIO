// =============================================================================
// SYNWAVE - src/views/Backup.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The backup of the server, for an administrator: the file comes encrypted and
// is only saved here; restoring asks for its passphrase and a confirmation.
import { useState, type FormEvent } from "react";
import type { Client } from "../api/client";
import type { BackupDocument } from "../api/types";
import type { Texts } from "../i18n";
import { refusal } from "./refusal";

function save(document_: BackupDocument): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(document_)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `synwave-backup-${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z.swbk`;
  link.click();
  URL.revokeObjectURL(url);
}

export function Backup({ text, client }: { text: Texts; client: Client }) {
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
    try {
      await run();
      setDone(true);
      setPassphrase("");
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
      <p className="hint">{text.bakIntro}</p>
      {error && <p role="alert" className="problem">{error}</p>}
      {done && <p role="status">{text.doneNote}</p>}
      <form onSubmit={make}>
        <label>{text.passphrase}<input name="passphrase" type="password" autoComplete="off" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} /></label>
        <button type="submit" data-action="backup-create" disabled={busy || passphrase.length < 12}>{text.bakCreate}</button>
        <label>{text.bakFile}<input type="file" name="backup" accept=".swbk" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
        {asked ? (
          <span className="confirm" role="alertdialog" aria-label={text.bakConfirm}>
            <span>{text.bakConfirm}</span>
            <button type="button" data-action="backup-restore-confirm" disabled={busy}
              onClick={() => file && void order(async () => client.restoreBackup(passphrase, JSON.parse(await file.text()) as unknown))}>{text.confirm}</button>
            <button type="button" onClick={() => setAsked(false)}>{text.cancel}</button>
          </span>
        ) : (
          <button type="button" data-action="backup-restore" disabled={busy || !file || passphrase.length < 12} onClick={() => setAsked(true)}>{text.bakRestore}</button>
        )}
      </form>
    </section>
  );
}
