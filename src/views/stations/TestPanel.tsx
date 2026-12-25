// =============================================================================
// SYNWAVE - src/views/stations/TestPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A stream listened to and measured before it is part of the multiplex.
import { useState } from "react";
import type { Client } from "../../api/client";
import type { StationLevels } from "../../api/types";
import type { EditorTexts } from "../../multiplexEditorText";
import type { StationTexts } from "../../stationsText";
import { VuMeter } from "../VuMeter";
import { overHttps } from "./StationForm";
import type { Send } from "./SavedPanel";

export function TestPanel({ tls, own, more, client, preview, busy, send, listening, listen, meters }: {
  /** The station service takes the certificate switch. */
  tls: boolean;
  own: StationTexts; more: EditorTexts; client: Client; preview: StationLevels["preview"]; busy: boolean; send: Send;
  listening: boolean;
  /** Null where listening is switched off. */
  listen: (() => void) | null;
  meters: boolean;
}) {
  const [url, setUrl] = useState("");
  const [verify, setVerify] = useState(true);
  return (
    <form className="mux-panel" data-testid="stream-test" onSubmit={(event) => { event.preventDefault(); void send(() => client.previewStream({ url: url.trim(), ...(tls && !verify ? { tls_verify: false } : {}) })); }}>
      <h3>{more.test}</h3>
      <div className="setup-row">
        <label>{more.testAddress} <input name="preview-url" type="url" maxLength={500} required value={url} onChange={(event) => setUrl(event.target.value)} /></label>
        {tls && overHttps(url) && <label className="check"><input name="preview-tls" type="checkbox" checked={verify} onChange={(event) => setVerify(event.target.checked)} /> {own.tls}</label>}
        <button type="submit" data-action="preview-start" disabled={busy}>{more.testStart}</button>
        {preview && <button type="button" data-action="preview-stop" disabled={busy} onClick={() => void send(() => client.previewStream({}))}>{more.testStop}</button>}
        {preview && listen && preview.on_air !== "silence" && <button type="button" data-action="preview-listen" aria-pressed={listening} onClick={listen}>{listening ? own.stopListen : own.listen}</button>}
      </div>
      <p className="hint">{more.testNote}</p>
      {preview && (
        <>
          <p data-testid="preview-state">{preview.on_air === "silence" ? (preview.failed ? more.testFailed : `${more.testConnecting}…`) : preview.title || preview.url}</p>
          {preview.certificate_refused && <p className="problem" role="note">{own.a_CERTIFICATE}</p>}
          {preview.tls === "address_only" && <p className="hint" role="note">{own.tlsHls}</p>}
          {preview.tls === "off" && <p className="hint" role="note">{own.tlsOff}</p>}
          {meters && <VuMeter levels={preview.levels} own={more} left={own.left} right={own.right} />}
        </>
      )}
    </form>
  );
}

