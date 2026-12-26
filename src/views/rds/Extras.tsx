// =============================================================================
// SYNWAVE - src/views/rds/Extras.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Other stations, group sequence, injection level, the switches of the features
// and what cannot be sent yet.
import type { Rds2View } from "../../api/types";
import type { Language } from "../../i18n";
import { shows, SWITCHES } from "../../rds/model";
import { changed, Check, Field, Panel, Select } from "./Fields";
import type { EditorProps, Station as Other } from "./form";
import { ptyOptions } from "./Station";

export function Switches({ form, edit, t, profile }: EditorProps) {
  const switches = form.switches!;
  const needs = (key: (typeof SWITCHES)[number]) => (["schedule", "timetable", "sources", "other_stations", "sequence"].includes(key) ? "advanced" : "intermediate");
  return (
    <Panel title={t.switches} name="switches">
      {SWITCHES.filter((key) => shows(profile, needs(key))).map((key) => (
        <Check key={key} name={`switch-${key}`} text={t[`sw_${key}`]} checked={switches[key]} onChange={(on) => edit({ switches: { ...switches, [key]: on } })} />
      ))}
    </Panel>
  );
}

export function OtherStations({ form, edit, t, own, language }: EditorProps & { language: Language }) {
  const station = (index: number, patch: Partial<Other> | null) => edit({ other_stations: changed(form.other_stations, index, patch) });
  return (
    <Panel title={own.stations} name="stations">
      {form.other_stations.map((item, index) => (
        <div className="rds-row" key={index} data-entry={index}>
          <Field name={`station-${index}-pi`} label={own.pi} value={item.pi} max={4} onChange={(pi) => station(index, { pi })} />
          <Field name={`station-${index}-ps`} label={own.ps} value={item.ps} max={8} onChange={(ps) => station(index, { ps })} />
          <Select name={`station-${index}-pty`} label={own.pty} value={String(item.pty)} options={ptyOptions(language)} onChange={(pty) => station(index, { pty: Number(pty) })} />
          <Check name={`station-${index}-tp`} text={own.tp} checked={item.tp} onChange={(tp) => station(index, { tp })} />
          <Field name={`station-${index}-af`} label={own.af} value={item.af} onChange={(af) => station(index, { af })} />
          <button type="button" data-action="remove" title={t.delete} onClick={() => station(index, null)}>{own.remove}</button>
        </div>
      ))}
      <button type="button" data-action="add-station" disabled={form.other_stations.length >= 4}
        onClick={() => edit({ other_stations: [...form.other_stations, { pi: "", ps: "", pty: 0, tp: false, af: "" }] })}>{own.addStation}</button>
    </Panel>
  );
}

export function Sequence({ form, edit, t, profile }: EditorProps) {
  return (
    <Panel title={t.extras} name="extras">
      <Field name="sequence" label={t.sequence} help={t.sequenceHelp} value={(form.sequence ?? []).join(",")}
        onChange={(value) => edit({ sequence: value === "" ? [] : value.toUpperCase().split(/[,\s]/) })} />
      {shows(profile, "complete") && (
        <Field name="rds_level" label={t.level} help={t.levelHelp} type="number" min={1} max={6} step={0.5}
          value={Math.round((form.rds_level ?? 0.03) * 1000) / 10} onChange={(value) => edit({ rds_level: Math.round(Number(value) * 10) / 1000 })} />
      )}
    </Panel>
  );
}

/** The plan of the additional carriers of RDS2: set and shown, sent nowhere. The server holds the limits. */
export function Rds2({ form, edit, t, view }: EditorProps & { view?: Rds2View }) {
  const plan = form.rds2!;
  return (
    <Panel title={t.rds2} help={t.rds2Help} name="rds2">
      <Check name="rds2-on" text={t.rds2On} checked={plan.on} onChange={(on) => edit({ rds2: { ...plan, on } })} />
      {plan.levels_khz.map((level, index) => (
        <Field key={index} name={`rds2-level-${index + 1}`} label={`${t.rds2Level} ${view?.carriers[index]?.khz ?? index + 1}${view?.carriers[index] ? " kHz" : ""}`}
          type="number" min={0} max={3.5} step={0.1} value={level}
          onChange={(value) => edit({ rds2: { ...plan, levels_khz: plan.levels_khz.map((item, at) => (at === index ? Number(value) : item)) } })} />
      ))}
      {view && <><p className="hint">{t.rds2Order} ({view.total_khz} kHz)</p><pre data-testid="rds2-order">{view.order}</pre></>}
    </Panel>
  );
}

/** Shown switched off, so that it is known they were not forgotten. */
export function Unavailable({ t, keys }: { t: EditorProps["t"]; keys: string[] }) {
  return (
    <Panel title={t.unavailable} help={t.unavailableHelp} name="unavailable">
      {keys.map((key) => (
        <div className="rds-field" key={key}>
          <label>{t[key as keyof typeof t]}<input name={key} disabled value="" readOnly /></label>
        </div>
      ))}
    </Panel>
  );
}
