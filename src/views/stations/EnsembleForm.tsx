// =============================================================================
// SYNWAVE - src/views/stations/EnsembleForm.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The name and the identifiers of the live multiplex; a running output is asked about first.
import { useState } from "react";
import type { Ensemble } from "../../api/types";
import type { Texts } from "../../i18n";
import type { EditorTexts } from "../../multiplexEditorText";
import type { StationEditorTexts } from "../../stationEditorText";
import { Ask } from "./Ask";

export function EnsembleForm({ more, editor, text, start, busy, output, onSave, onCancel }: {
  more: EditorTexts; editor: StationEditorTexts; text: Texts; start: Ensemble; busy: boolean; output: boolean; onSave: (ensemble: Ensemble) => void; onCancel: () => void;
}) {
  const [fields, setFields] = useState(start);
  const [asking, setAsking] = useState(false);
  const input = (key: keyof Ensemble, title: string, max: number) => (
    <label>{title}
      <input name={`ensemble-${key}`} maxLength={max} value={fields[key]} required={key !== "short_label"}
        onChange={(event) => setFields({ ...fields, [key]: event.target.value })} />
    </label>
  );
  return (
    <form className="mux-panel" data-testid="ensemble-form" onSubmit={(event) => { event.preventDefault(); if (output) setAsking(true); else onSave(fields); }}>
      <div className="form-grid">
        {input("label", more.ensembleLabel, 16)}
        {input("short_label", more.ensembleShort, 8)}
        {input("id", more.eid, 4)}
        {input("ecc", more.ecc, 2)}
      </div>
      {output && <p className="interrupt">{more.restartsMux}</p>}
      {asking && <Ask words={editor.confirmRestart} action="ensemble-restart" busy={busy} text={text} onNo={() => setAsking(false)} onYes={() => { setAsking(false); onSave(fields); }} />}
      <div className="mux-actions">
        <button type="submit" data-action="ensemble-save" disabled={busy}>{text.confirm}</button>
        <button type="button" data-action="ensemble-cancel" onClick={onCancel}>{text.cancel}</button>
      </div>
    </form>
  );
}

