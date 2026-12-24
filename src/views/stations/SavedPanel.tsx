// =============================================================================
// SYNWAVE - src/views/stations/SavedPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Save, load, duplicate, delete and empty whole multiplexes, each after a question where something is lost.
import { useState } from "react";
import type { Client } from "../../api/client";
import type { StationsReport } from "../../api/types";
import { CAPACITY } from "../../dabAudio";
import type { Texts } from "../../i18n";
import type { EditorTexts } from "../../multiplexEditorText";
import { Ask } from "./Ask";

export type Send = (order: () => Promise<unknown>) => Promise<boolean>;

/** Save, load, duplicate, delete and empty whole multiplexes. */
export function SavedPanel({ more, text, client, report, busy, send }: { more: EditorTexts; text: Texts; client: Client; report: StationsReport; busy: boolean; send: Send }) {
  const [name, setName] = useState(report.setup?.name ?? "");
  const [asking, setAsking] = useState<string | null>(null);
  const saved = report.setups ?? [];
  const exists = saved.some((item) => item.name.toLowerCase() === name.trim().toLowerCase());
  const save = () => void send(() => client.savedMultiplex({ action: "save", name: name.trim(), overwrite: exists }));
  return (
    <div className="mux-panel" data-testid="saved-multiplexes">
      <h3>{more.setups}</h3>
      <div className="setup-row">
        <label>{more.setupName} <input name="setup-name" maxLength={32} value={name} onChange={(event) => setName(event.target.value)} /></label>
        <button type="button" data-action="setup-save" disabled={busy || name.trim() === ""}
          onClick={() => (exists && name.trim() !== report.setup?.name ? setAsking("overwrite") : save())}>{more.saveAs}</button>
        <button type="button" data-action="setup-new" disabled={busy} onClick={() => setAsking("new")}>{more.newEmpty}</button>
      </div>
      {asking === "overwrite" && <Ask words={more.overwrite} action="setup-overwrite" busy={busy} text={text} onNo={() => setAsking(null)} onYes={() => { setAsking(null); save(); }} />}
      {asking === "new" && <Ask words={more.newConfirm} action="setup-new" busy={busy} text={text} onNo={() => setAsking(null)}
        onYes={() => { setAsking(null); void send(() => client.savedMultiplex({ action: "new" })); }} />}
      {saved.length === 0 ? <p className="hint">{more.noSetups}</p> : (
        <ul className="setup-list">
          {saved.map((item) => (
            <li key={item.name} data-setup={item.name}>
              <strong>{item.name}</strong>
              <span className="hint">{item.stations} {more.stations} · {item.used_cu}/{CAPACITY} CU{item.name === report.setup?.name ? ` · ${more.inUse}` : ""}</span>
              <button type="button" data-action="setup-load" disabled={busy} onClick={() => setAsking(`load ${item.name}`)}>{more.load}</button>
              <button type="button" data-action="setup-duplicate" disabled={busy}
                onClick={() => void send(() => client.savedMultiplex({ action: "duplicate", name: item.name, to: `${item.name.slice(0, 24)} ${more.copyOf}`.replace(/[^A-Za-z0-9 _.-]/g, "2") }))}>{more.duplicate}</button>
              <button type="button" data-action="setup-delete" disabled={busy} onClick={() => setAsking(`delete ${item.name}`)}>{more.delete}</button>
              {asking === `load ${item.name}` && <Ask words={more.loadConfirm} action="setup-load" busy={busy} text={text} onNo={() => setAsking(null)}
                onYes={() => { setAsking(null); setName(item.name); void send(() => client.savedMultiplex({ action: "load", name: item.name })); }} />}
              {asking === `delete ${item.name}` && <Ask words={more.deleteConfirm} action="setup-delete" busy={busy} text={text} onNo={() => setAsking(null)}
                onYes={() => { setAsking(null); void send(() => client.savedMultiplex({ action: "delete", name: item.name })); }} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

