// =============================================================================
// SYNWAVE - src/views/rds/Timetable.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What changes with time: timed texts, saved presets and the grid that takes them.
import { useState } from "react";
import type { RdsSlot, RdsTimetable } from "../../api/types";
import type { Language } from "../../i18n";
import { activeAt, conflicts, DAYS, dayName, dayParts, EMPTY_TIMETABLE, nextChange, presetOf, weekDates, type When } from "../../rds/model";
import { changed, Check, Field, Panel, Select } from "./Fields";
import { fromForm, toForm, type EditorProps } from "./form";

export function Days({ name, days, language, onChange }: { name: string; days: number[]; language: Language; onChange: (days: number[]) => void }) {
  return (
    <span className="rds-days">
      {DAYS.map((day) => (
        <label key={day}>
          <input type="checkbox" name={`${name}-${day}`} checked={days.includes(day)}
            onChange={(event) => onChange(event.target.checked ? [...days, day].sort() : days.filter((other) => other !== day))} />
          {dayName(language, day)}
        </label>
      ))}
    </span>
  );
}

export function Timed({ form, edit, t, own, language }: EditorProps & { language: Language }) {
  const list = form.schedule ?? [];
  const patch = (index: number, change: Partial<(typeof list)[number]> | null) => edit({ schedule: changed(list, index, change) });
  return (
    <Panel title={t.timed} help={t.timedHelp} name="timed">
      {list.map((item, index) => (
        <div className="rds-row" key={index}>
          <Check name={`timed-${index}-on`} text={t.on} checked={item.enabled !== false} onChange={(enabled) => patch(index, { enabled })} />
          <Select name={`timed-${index}-target`} label={t.target} value={item.target} options={[["ps", own.ps], ["radiotext", own.radiotext]]} onChange={(target) => patch(index, { target: target as "ps" })} />
          <Field name={`timed-${index}-text`} label={t.text} value={item.text} max={64} onChange={(text) => patch(index, { text })} />
          <Days name={`timed-${index}-day`} days={item.days} language={language} onChange={(days) => patch(index, { days })} />
          <Field name={`timed-${index}-from`} label={t.from} type="time" value={item.from} onChange={(from) => patch(index, { from })} />
          <Field name={`timed-${index}-to`} label={t.to} type="time" value={item.to} onChange={(to) => patch(index, { to })} />
          <Field name={`timed-${index}-priority`} label={t.priority} type="number" min={0} max={9} value={item.priority} onChange={(value) => patch(index, { priority: Number(value) })} />
          <button data-icon="trash" type="button" onClick={() => patch(index, null)}>{t.delete}</button>
        </div>
      ))}
      <button type="button" data-action="add-timed" disabled={list.length >= 32}
        onClick={() => edit({ schedule: [...list, { enabled: true, target: "ps", text: "", days: [...DAYS], from: "07:00", to: "09:00", priority: 0 }] })}>{t.addTimed}</button>
    </Panel>
  );
}

export function Presets({ form, edit, t }: EditorProps) {
  const [name, setName] = useState("");
  const list = form.presets ?? [];
  const free = name.trim() !== "" && list.length < 8 && !list.some((item) => item.name === name.trim());
  return (
    <Panel title={t.presets} help={t.presetsHelp} name="presets">
      <ul>
        {list.map((item, index) => (
          <li key={item.name} data-preset={item.name}>
            <strong>{item.name}</strong>
            <button type="button" data-action="apply" onClick={() => edit(toForm({ ...fromForm(form), ...item.settings }))}>{t.apply}</button>
            <button data-icon="trash" type="button" data-action="delete" onClick={() => edit({ presets: changed(list, index, null) })}>{t.delete}</button>
          </li>
        ))}
      </ul>
      <Field name="preset-name" label={t.presetName} value={name} max={32} onChange={setName} />
      <button type="button" data-action="save-preset" disabled={!free}
        onClick={() => {
          edit({ presets: [...list, { name: name.trim(), settings: presetOf(fromForm(form)) }] });
          setName("");
        }}>{t.savePreset}</button>
    </Panel>
  );
}

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function Timetable({ form, edit, t, language, when }: EditorProps & { language: Language; when: When }) {
  const table = form.timetable ?? EMPTY_TIMETABLE;
  const names: [string, string][] = (form.presets ?? []).map((item) => [item.name, item.name]);
  const optional: [string, string][] = [["", t.current], ...names];
  const set = (patch: Partial<RdsTimetable>) => edit({ timetable: { ...table, ...patch } });
  const active = activeAt(table, when.local);
  const next = nextChange(table, when.local);
  const clashes = conflicts(table);
  const shown = (preset: string) => preset || t.current;

  const slot = (layer: "week" | "dates", item: RdsSlot, index: number) => {
    const list = table[layer] as RdsSlot[];
    const patch = (change: Record<string, unknown> | null) => set({ [layer]: changed(list, index, change as Partial<RdsSlot> | null) });
    const id = `${layer}-${index}`;
    return (
      <div className="rds-row" key={id} data-slot={id}>
        <Check name={`${id}-on`} text={t.on} checked={item.enabled !== false} onChange={(enabled) => patch({ enabled })} />
        <Select name={`${id}-preset`} label={t.preset} value={item.preset} options={names} onChange={(preset) => patch({ preset })} />
        {"days" in item
          ? <Days name={`${id}-day`} days={item.days as number[]} language={language} onChange={(days) => patch({ days })} />
          : <Field name={`${id}-date`} label={t.date} type="date" value={(item as RdsTimetable["dates"][number]).date} onChange={(date) => patch({ date })} />}
        <Field name={`${id}-from`} label={t.from} type="time" value={item.from} onChange={(from) => patch({ from })} />
        <Field name={`${id}-to`} label={t.to} type="time" value={item.to} onChange={(to) => patch({ to })} />
        <Field name={`${id}-priority`} label={t.priority} type="number" min={0} max={9} value={item.priority} onChange={(value) => patch({ priority: Number(value) })} />
        <button data-icon="trash" type="button" onClick={() => patch(null)}>{t.delete}</button>
      </div>
    );
  };

  const fresh = { enabled: true, preset: names[0]?.[0] ?? "", from: "07:00", to: "09:00", priority: 0 };
  return (
    <Panel title={t.timetable} help={t.timetableHelp} name="timetable">
      <p data-testid="timetable-now">{t.now}: <strong>{shown(active.preset)}</strong>{next && <> · {t.next}: {next.at.replace("T", " ")} {shown(next.preset)}</>}</p>
      {table.week.map((item, index) => slot("week", item, index))}
      {table.dates.map((item, index) => slot("dates", item, index))}
      {clashes.length > 0 && (
        <p className="problem" role="alert">{t.conflict} {clashes.map((found) => `${shown(table[found.layer][found.first]!.preset)} / ${shown(table[found.layer][found.second]!.preset)}`).join(", ")}</p>
      )}
      <p>
        <button type="button" data-action="add-slot" disabled={names.length === 0 || table.week.length >= 32} onClick={() => set({ week: [...table.week, { ...fresh, days: [...DAYS] }] })}>{t.addSlot}</button>
        <button type="button" data-action="add-date" disabled={names.length === 0 || table.dates.length >= 32} onClick={() => set({ dates: [...table.dates, { ...fresh, date: when.local.slice(0, 10) }] })}>{t.addDate}</button>
      </p>
      <Select name="default_preset" label={t.defaultPreset} value={table.default_preset} options={optional} onChange={(default_preset) => set({ default_preset })} />
      <Select name="override_preset" label={t.override} value={table.override_preset} options={[["", "—"], ...names]} onChange={(override_preset) => set({ override_preset })} />
      <Field name="override_until" label={t.until} type="datetime-local" value={table.override_until} onChange={(override_until) => set({ override_until })} />
      <Check name="change_pi" text={t.changePi} checked={table.change_pi} onChange={(change_pi) => set({ change_pi })} />
      <h4>{t.weekView}</h4>
      <table data-testid="week">
        <tbody>
          {weekDates(when.local).map((date, index) => (
            <tr key={date}>
              <th>{dayName(language, index + 1)} {date.slice(8)}</th>
              <td>{dayParts(table, date).map((part) => <span className="rds-part" key={part.from}>{clock(part.from)}–{clock(part.to)} {shown(part.preset)}</span>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
