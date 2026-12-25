// =============================================================================
// SYNWAVE - src/views/rds/Fields.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The pieces the editor is made of: a field with its help, a switch and a panel.
import { useId, type ReactNode } from "react";
import { SecretInput } from "../SecretInput";

export function Panel({ title, help, children, name }: { title: string; help?: string; children: ReactNode; name: string }) {
  return (
    <fieldset className="rds-panel" data-panel={name}>
      <legend>{title}</legend>
      {help && <p className="hint">{help}</p>}
      {children}
    </fieldset>
  );
}

export function Field({ name, label, help, value, max, type = "text", secret, min, step, warning, onChange }: {
  name: string; label: string; help?: string; value: string | number; max?: number; type?: string; secret?: boolean; min?: number; step?: number;
  warning?: string; onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="rds-field">
      <label>{label}
        {secret ? (
          <SecretInput name={name} maxLength={max} value={value} aria-describedby={help ? id : undefined} onChange={(event) => onChange(event.target.value)} />
        ) : (
          <input name={name} type={type} min={min} max={type === "number" ? max : undefined} step={step} maxLength={type === "number" ? undefined : max}
            value={value} spellCheck={false} aria-describedby={help ? id : undefined} onChange={(event) => onChange(event.target.value)} />
        )}
      </label>
      {help && <small id={id}>{help}</small>}
      {warning && <small className="rds-warning" role="status">{warning}</small>}
    </div>
  );
}

export function Check({ name, text, help, checked, disabled, onChange }: {
  name: string; text: string; help?: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void;
}) {
  return (
    <div className="rds-field">
      <label className="check"><input type="checkbox" name={name} checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />{text}</label>
      {help && <small>{help}</small>}
    </div>
  );
}

export function Select({ name, label, value, options, help, onChange }: {
  name: string; label: string; value: string; options: [string, string][]; help?: string; onChange: (value: string) => void;
}) {
  return (
    <div className="rds-field">
      <label>{label}
        <select name={name} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </select>
      </label>
      {help && <small>{help}</small>}
    </div>
  );
}

export function Area({ name, label, value, onChange }: { name: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="rds-field">
      <label>{label}<textarea name={name} rows={2} value={value} spellCheck={false} onChange={(event) => onChange(event.target.value)} /></label>
    </div>
  );
}

/** Lines of a box as a list; a line still being written stays. */
export const lines = (value: string): string[] => (value === "" ? [] : value.split("\n"));

/** The list with one item changed, moved or removed (null). */
export function changed<T>(list: T[], index: number, patch: Partial<T> | null): T[] {
  return patch === null ? list.filter((_, at) => at !== index) : list.map((item, at) => (at === index ? { ...item, ...patch } : item));
}

export function moved<T>(list: T[], index: number, by: number): T[] {
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(Math.max(0, Math.min(list.length - 1, index + by)), 0, item!);
  return next;
}
