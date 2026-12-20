// =============================================================================
// SYNWAVE - src/views/RfMute.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The request to mute RF, after a confirmation. It stays offered when the state
// shown is old: the server never refuses it for its state. It only takes RF
// away, and what the RF really does is what the RF condition says.
import { useState } from "react";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import { label, type Texts } from "../i18n";

export function RfMute({ text, client, onChanged }: { text: Texts; client: Client; onChanged: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<FailureCode | null>(null);

  const mute = async () => {
    setBusy(true);
    try {
      await client.inhibit();
      setSent(true);
    } catch (failure) {
      setError(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
    }
    setBusy(false);
    setConfirming(false);
    onChanged();
  };

  return (
    <span data-testid="rf-mute">
      {confirming ? (
        <span className="confirm" role="alertdialog" aria-label={text.muteConfirm}>
          <span>{text.muteConfirm}</span>
          <button type="button" data-action="mute-confirm" disabled={busy} onClick={() => void mute()}>{text.confirm}</button>
          <button type="button" data-action="mute-cancel" onClick={() => setConfirming(false)}>{text.cancel}</button>
        </span>
      ) : (
        <button type="button" data-action="mute" onClick={() => { setSent(false); setError(null); setConfirming(true); }}>{text.muteRequest}</button>
      )}
      {sent && <span role="status">{text.muteSent}</span>}
      {error && <span role="alert" className="problem">{label(text, "err", error)}</span>}
    </span>
  );
}
