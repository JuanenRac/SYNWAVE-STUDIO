// =============================================================================
// SYNWAVE - src/views/StopButton.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Stop: one press, no confirmation, never disabled. It only takes RF away. A
// server without the route gets the request to mute instead.
import { useState } from "react";
import { ApiFailure, type Client, type FailureCode } from "../api/client";
import { EMISSION_TEXT } from "../emissionText";
import { label, type Language, type Texts } from "../i18n";

export function StopButton({ language, text, client, onChanged }: { language: Language; text: Texts; client: Client; onChanged: () => void }) {
  const own = EMISSION_TEXT[language];
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<FailureCode | null>(null);

  const stop = async () => {
    setSent(false);
    setError(null);
    try {
      await client.stopTransmitter().catch((failure: unknown) => {
        if (failure instanceof ApiFailure && failure.code === "NOT_FOUND") return client.inhibit();
        throw failure;
      });
      setSent(true);
    } catch (failure) {
      setError(failure instanceof ApiFailure ? failure.code : "INTERNAL_FAULT");
    }
    onChanged();
  };

  return (
    <span data-testid="stop">
      <button type="button" data-action="stop" onClick={() => void stop()}>{own.stop}</button>
      {sent && <span role="status">{own.stopSent}</span>}
      {error && <span role="alert" className="problem">{label(text, "err", error)}</span>}
    </span>
  );
}
