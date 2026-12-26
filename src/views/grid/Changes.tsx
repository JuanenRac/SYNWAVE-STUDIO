// =============================================================================
// SYNWAVE - src/views/grid/Changes.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What a slot, an event or the defaults set: the chips that show it and the
// fields that change it, by programme, RDS and level.
import { ANNOUNCEMENTS, PROGRAMME_FIELDS, type GridChanges } from "../../api/types";
import type { GridTexts } from "../../gridText";
import type { Language } from "../../i18n";
import { useProfile } from "../../profile";
import { PROGRAMME_TEXT } from "../../programmeText";
import { Glyph, type GlyphName } from "../visual/Glyph";
import { shows, withField } from "./model";

export const FIELD_ORDER = [...PROGRAMME_FIELDS, "rds_preset", "rds_ps", "rds_radiotext", "level_db"] as const;

const GLYPHS: Record<keyof GridChanges, GlyphName> = {
  service_label: "stations", short_label: "stations", radiotext: "rds", dls: "rds", audio_source: "source", announcements: "bell",
  rds_preset: "sliders", rds_ps: "rds", rds_radiotext: "rds", level_db: "power",
};

export const fieldName = (own: GridTexts, language: Language, field: keyof GridChanges): string =>
  (PROGRAMME_TEXT[language] as Record<string, string>)[field] ?? (own as Record<string, string>)[field] ?? field;

export const valueText = (language: Language, field: keyof GridChanges, value: unknown): string =>
  Array.isArray(value) ? value.map((kind) => (PROGRAMME_TEXT[language] as Record<string, string>)[`an_${kind}`] ?? kind).join(", ")
    : field === "level_db" ? `${value} dB` : String(value);

export function Chips({ own, language, changes, source }: { own: GridTexts; language: Language; changes: GridChanges; source?: (field: keyof GridChanges) => string }) {
  const has = useProfile();
  return (
    <ul className="grid-chips">
      {FIELD_ORDER.filter((field) => changes[field] !== undefined && shows(has, field)).map((field) => (
        <li key={field} data-field={field} title={fieldName(own, language, field)}>
          <Glyph name={GLYPHS[field]} size={18} />
          <span className="grid-chip-name">{fieldName(own, language, field)}</span>
          <strong>{valueText(language, field, changes[field]) || "—"}</strong>
          {source && <small>{source(field)}</small>}
        </li>
      ))}
    </ul>
  );
}

export function ChangesFields({ own, language, prefix, value, presets, onChange }: {
  own: GridTexts;
  language: Language;
  prefix: string;
  value: GridChanges;
  /** The names of the saved presets of RDS. */
  presets: string[];
  onChange: (value: GridChanges) => void;
}) {
  const has = useProfile();
  const programme = PROGRAMME_TEXT[language];
  const text = (field: "service_label" | "short_label" | "audio_source" | "dls" | "radiotext" | "rds_ps" | "rds_radiotext", size: number) =>
    shows(has, field) && (
      <label key={field}>{fieldName(own, language, field)}
        <input name={`${prefix}-${field}`} maxLength={size} value={value[field] ?? ""} placeholder={own.noChange}
          onChange={(event) => onChange(withField(value, field, event.target.value))} />
      </label>
    );
  const hidden = FIELD_ORDER.some((field) => value[field] !== undefined && !shows(has, field));
  const names = value.rds_preset === undefined || presets.includes(value.rds_preset) ? presets : [...presets, value.rds_preset];
  return (
    <div className="grid-groups">
      <fieldset data-kind="programme">
        <legend><Glyph name="source" size={18} /> {own.audio}</legend>
        {text("service_label", 16)}
        {text("short_label", 8)}
        {text("audio_source", 32)}
        {text("radiotext", 64)}
        {text("dls", 128)}
        <div className="toggle-chips" role="group" aria-label={programme.announcements}>
          {ANNOUNCEMENTS.map((kind) => {
            const on = value.announcements?.includes(kind) ?? false;
            return (
              <button type="button" key={kind} data-announcement={kind} aria-pressed={on}
                onClick={() => onChange(withField(value, "announcements", ANNOUNCEMENTS.filter((item) => (item === kind ? !on : value.announcements?.includes(item)))))}>
                {programme[`an_${kind}`]}
              </button>
            );
          })}
        </div>
      </fieldset>
      {has("rds") && (
        <fieldset data-kind="rds">
          <legend><Glyph name="rds" size={18} /> {own.rds}</legend>
          <label>{own.rds_preset}
            <select name={`${prefix}-rds_preset`} value={value.rds_preset ?? ""} onChange={(event) => onChange(withField(value, "rds_preset", event.target.value))}>
              <option value="">{own.noChange}</option>
              {names.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          {text("rds_ps", 64)}
          {text("rds_radiotext", 64)}
        </fieldset>
      )}
      <fieldset data-kind="level">
        <legend><Glyph name="power" size={18} /> {own.level}</legend>
        <label>{own.level_db}
          <input name={`${prefix}-level_db`} type="number" min={-60} max={0} step={0.1} value={value.level_db ?? ""} placeholder={own.noChange}
            onChange={(event) => onChange(withField(value, "level_db", event.target.value === "" ? undefined : Number(event.target.value)))} />
        </label>
        <input type="range" aria-label={own.level_db} min={-60} max={0} step={0.1} value={value.level_db ?? -60} data-unset={value.level_db === undefined || undefined}
          onChange={(event) => onChange(withField(value, "level_db", Number(event.target.value)))} />
      </fieldset>
      {hidden && <p className="hint" data-testid="other-band">{own.otherBand}</p>}
    </div>
  );
}
