// =============================================================================
// SYNWAVE - src/views/grid/Editor.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One slot of the week or one dated event, opened: when it runs and what it sets.
import { useState } from "react";
import type { GridEvent, GridSlot } from "../../api/types";
import type { GridTexts } from "../../gridText";
import type { Language, Texts } from "../../i18n";
import { Panel } from "../visual/Panel";
import { Ask } from "./Ask";
import { ChangesFields } from "./Changes";
import { COLUMNS } from "./model";
import { dayName } from "./WeekBoard";

type Entry = GridSlot | GridEvent;

export function Editor({ own, text, language, entry, presets, onChange, onRemove, onClose }: {
  own: GridTexts;
  text: Texts;
  language: Language;
  entry: Entry;
  presets: string[];
  onChange: (entry: Entry) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  const weekly = "days" in entry;
  const patch = (change: Partial<GridSlot>) => onChange({ ...entry, ...change } as Entry);
  return (
    <Panel name="editor" title={`${weekly ? own.slot : own.event}: ${entry.name}`} glyph="sliders">
      <div className="grid-editor" data-entry={entry.id}>
        <div className="grid-when">
          <label>{own.name}<input name="entry-name" maxLength={64} value={entry.name} onChange={(event) => patch({ name: event.target.value })} /></label>
          <label>{own.start}
            <input name="entry-start" type={weekly ? "time" : "datetime-local"} value={entry.start} onChange={(event) => patch({ start: event.target.value })} />
          </label>
          <label>{own.end}
            {weekly
              ? <input name="entry-end" pattern="([01][0-9]|2[0-3]):[0-5][0-9]|24:00" value={entry.end} onChange={(event) => patch({ end: event.target.value })} />
              : <input name="entry-end" type="datetime-local" value={entry.end} onChange={(event) => patch({ end: event.target.value })} />}
          </label>
          <label>{own.priority}
            <select name="entry-priority" value={entry.priority} onChange={(event) => patch({ priority: Number(event.target.value) })}>
              {Array.from({ length: 10 }, (_item, value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="check"><input type="checkbox" name="entry-enabled" checked={entry.enabled} onChange={(event) => patch({ enabled: event.target.checked })} />{own.active}</label>
        </div>
        {weekly && (
          <>
            <div className="toggle-chips" role="group" aria-label={own.days}>
              {COLUMNS.map((column) => {
                const on = entry.days.includes(column);
                return (
                  <button type="button" key={column} data-day={column} aria-pressed={on}
                    onClick={() => patch({ days: COLUMNS.filter((item) => (item === column ? !on : entry.days.includes(item))) })}>{dayName(language, own, column)}</button>
                );
              })}
            </div>
            <p className="hint">{own.endHint}</p>
          </>
        )}
        <ChangesFields own={own} language={language} prefix="entry" value={entry.changes} presets={presets} onChange={(changes) => patch({ changes })} />
        {Object.keys(entry.changes).length === 0 && <p className="problem" data-testid="set-one">{own.setOne}</p>}
        <p>
          <button type="button" data-action="close-entry" onClick={onClose}>{own.close}</button>
          {removing
            ? <Ask text={text} question={own.askDelete.replace("{0}", entry.name)} onYes={() => { setRemoving(false); onRemove(); }} onNo={() => setRemoving(false)} />
            : <button type="button" data-action="remove-entry" onClick={() => setRemoving(true)}>{own.remove}</button>}
        </p>
      </div>
    </Panel>
  );
}
